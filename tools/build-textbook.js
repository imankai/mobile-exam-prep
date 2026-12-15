// Собирает data/textbook.js из docs/theory.md (русский, источник), docs/theory.en.md (перевод),
// docs/code-comments.en.json (комментарии в коде) и docs/chapters.json (вопросы к главам).
// Запуск: node tools/build-textbook.js
// В учебник попадают главы, у которых есть перевод. Код всегда берётся из русского файла.
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");

// docs/chapters.json: номер главы n, постоянный id (по нему хранится «Прочитано», не менять)
// и id вопросов для кнопок в конце главы. Один вопрос может быть в нескольких главах.
const CHAPTERS = new Map(JSON.parse(fs.readFileSync(path.join(root, "docs/chapters.json"), "utf8")).map((c) => [String(c.n), c]));
// Перевод комментариев внутри кода: русский текст -> английский
const COMMENTS = JSON.parse(fs.readFileSync(path.join(root, "docs/code-comments.en.json"), "utf8"));
const SKIP = ["Как пользоваться"];

const die = (m) => { console.error("Ошибка:", m); process.exit(1); };
const read = (f) => fs.readFileSync(path.join(root, f), "utf8").replace(/\r\n/g, "\n").replace(/<!--[\s\S]*?-->/g, "");
const cells = (l) => l.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());

// Markdown -> [{title, line, blocks}]
function parse(file) {
  const L = read(file).split("\n"), out = [];
  let ch = null;
  for (let i = 0; i < L.length; i++) {
    const l = L[i], at = `${file}:${i + 1}`;
    if (!l.trim() || /^# /.test(l)) continue;
    let m;
    if ((m = l.match(/^## (.+)/))) { ch = { title: m[1].trim(), blocks: [] }; out.push(ch); continue; }
    if (!ch) die(`${at}: текст до первой главы`);
    const add = (t, x) => ch.blocks.push({ t, at, ...x });
    if ((m = l.match(/^### (.+)/))) add("h", { x: m[1].trim() });
    else if (l.trim() === "{{code}}") add("code", {});
    else if ((m = l.match(/^```(\w*)$/))) {
      const c = [];
      while (++i < L.length && L[i] !== "```") c.push(L[i]);
      if (i >= L.length) die(`${at}: блок кода не закрыт`);
      add("code", { lang: m[1], x: c.join("\n") });
    } else if (/^\|/.test(l)) {
      const rows = [cells(l)];
      if (!/^\|[\s:|-]+\|$/.test(L[i + 1] || "")) die(`${at}: у таблицы нет строки-разделителя`);
      i++;
      while (/^\|/.test(L[i + 1] || "")) rows.push(cells(L[++i]));
      if (rows.some((r) => r.length !== rows[0].length)) die(`${at}: в строках таблицы разное число ячеек`);
      add("table", { x: rows });
    } else if (/^(- |\d+\. )/.test(l)) {
      const ol = /^\d/.test(l), re = ol ? /^\d+\. (.+)/ : /^- (.+)/, items = [l.match(re)[1]];
      while (re.test(L[i + 1] || "")) items.push(L[++i].match(re)[1]);
      add(ol ? "ol" : "ul", { x: items });
    } else if (/^(\s|#|>|\*\s|!\[)/.test(l)) die(`${at}: такая разметка не поддерживается: ${l.slice(0, 60)}`);
    else {
      const p = [l.trim()];
      while (L[i + 1] && L[i + 1].trim() && !/^(#|\||- |\d+\. |```|\{\{)/.test(L[i + 1])) p.push(L[++i].trim());
      add("p", { x: p.join(" ") });
    }
  }
  return out;
}

const numOf = (t) => (t.match(/^(\d+)\./) || [])[1];
const shape = (b) => b.t === "table" ? `table ${b.x.length}x${b.x[0].length}` : b.t === "ul" || b.t === "ol" ? `${b.t} ${b.x.length}` : b.t;
// Фрагменты `кода` в тексте: в переводе они должны быть теми же
const inline = (b) => b.t === "code" ? "" : (JSON.stringify(b.x).match(/`[^`]+`/g) || []).sort().join(" ");

// Меняет только текст комментария в конце строки, сам код остаётся как в оригинале
const used = new Set();
function enCode(b) {
  const re = b.lang === "sql" ? /(-- )(.*[а-яё].*)$/i : /(\/\/ )(.*[а-яё].*)$/i;
  return b.x.split("\n").map((l) => {
    const out = l.replace(re, (m, mark, text) => {
      if (!COMMENTS[text]) die(`${b.at}: нет перевода комментария «${text}» в docs/code-comments.en.json`);
      used.add(text);
      return mark + COMMENTS[text];
    });
    if (/[а-яё]/i.test(out)) console.warn(`Внимание, в коде остался русский текст: ${b.at}: ${out.trim()}`);
    return out;
  }).join("\n");
}

const ru = parse("docs/theory.md").filter((c) => !SKIP.includes(c.title));
const en = new Map(parse("docs/theory.en.md").map((c) => [numOf(c.title), c]));
const chapters = [], waiting = [];
for (const c of ru) {
  const n = numOf(c.title), e = en.get(n), meta = CHAPTERS.get(n);
  if (!e) { waiting.push(c.title); continue; }
  if (!meta) die(`глава ${n}: добавьте её в docs/chapters.json`);
  if (c.blocks.length !== e.blocks.length) console.error(`Глава ${n}: блоков ${c.blocks.length} в оригинале и ${e.blocks.length} в переводе`);
  const blocks = c.blocks.map((b, i) => {
    const t = e.blocks[i];
    if (!t || shape(b) !== shape(t)) die(`структура разошлась: ${b.at} (${shape(b)}) и ${t ? `${t.at} (${shape(t)})` : "конец перевода"}`);
    if (b.t === "code") {
      const x = enCode(b);
      return { t: "code", lang: b.lang, x: b.x, ...(x !== b.x && { en: x }) };
    }
    if (inline(b) !== inline(t)) console.warn(`Внимание, код в тексте отличается: ${b.at} и ${t.at}\n  RU ${inline(b)}\n  EN ${inline(t)}`);
    return { t: b.t, ru: b.x, en: t.x };
  });
  if (e.blocks.length > blocks.length) die(`глава ${n}: в переводе лишние блоки`);
  chapters.push({ id: meta.id, n: +n, qs: meta.questions, ru: c.title, en: e.title, blocks });
}

const body = chapters.map((c) => {
  const { blocks, ...head } = c;
  return `  {${JSON.stringify(head).slice(1, -1)},"blocks":[\n${blocks.map((b) => "    " + JSON.stringify(b)).join(",\n")}\n  ]}`;
}).join(",\n");
fs.writeFileSync(path.join(root, "data/textbook.js"),
  `// Файл собран из docs/theory.md и docs/theory.en.md. Не правьте вручную: node tools/build-textbook.js\nwindow.TEXTBOOK = {"chapters":[\n${body}\n]};\n`);
for (const k of Object.keys(COMMENTS)) if (!used.has(k)) console.warn(`Лишний перевод комментария: «${k}»`);
console.log(`Глав в учебнике: ${chapters.length}`);
if (waiting.length) console.log(`Ждут перевода (${waiting.length}): ${waiting.join("; ")}`);
