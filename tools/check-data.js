// Проверка data/data.js и data/textbook.js перед коммитом: node tools/check-data.js
const fs = require("fs");
const vm = require("vm");
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(__dirname + "/../data/data.js", "utf8"), ctx);
vm.runInNewContext(fs.readFileSync(__dirname + "/../data/textbook.js", "utf8"), ctx);
const { qs, cards, traps } = ctx.window.DATA;
const { chapters } = ctx.window.TEXTBOOK;
let bad = 0;
const fail = (m) => { console.error("Ошибка:", m); bad++; };
const ids = new Set();
const noExplain = [];
for (const q of qs) {
  if (ids.has(q.id)) fail(`повторяется id ${q.id}`);
  ids.add(q.id);
  if (!q.q || !q.sec || !q.why) fail(`${q.id}: нет текста, темы или пояснения`);
  if (!q.explain) noExplain.push(q.id);
  else if (!Array.isArray(q.explain) || q.explain.length !== q.opts.length) fail(`${q.id}: в explain должно быть ${q.opts.length} пояснений, по одному на вариант`);
  else if (q.explain.some((x) => typeof x !== "string" || !x.trim())) fail(`${q.id}: пустое пояснение в explain`);
  if (q.opts.length < 2 || q.opts.length > 6) fail(`${q.id}: должно быть от 2 до 6 вариантов`);
  if (!q.ans) fail(`${q.id}: нет правильных ответов`);
  if (q.type !== undefined && q.type !== "single") fail(`${q.id}: неизвестный type «${q.type}»`);
  if (q.extra !== undefined && q.extra !== true) fail(`${q.id}: поле extra может быть только true`);
  if (q.type === "single") {
    if (q.opts.length !== 5) fail(`${q.id}: в тесте с одним ответом должно быть ровно 5 вариантов`);
    if (q.ans.length !== 1) fail(`${q.id}: в тесте с одним ответом должна быть ровно одна буква в ans`);
  }
  for (const c of q.ans) if ("ABCDEF".indexOf(c) < 0 || "ABCDEF".indexOf(c) >= q.opts.length) fail(`${q.id}: буква ${c} вне вариантов`);
}
if (noExplain.length) console.warn(`Внимание: нет explain (${noExplain.length}): ${noExplain.join(", ")}`);
for (const t of traps) if (t.length !== 3 || (t[1] !== 0 && t[1] !== 1)) fail(`ловушка «${t[0]}»: нужен формат [текст, 0 или 1, пояснение]`);
for (const c of cards) if (!c.q || !c.a) fail(`карточка ${c.n}: пустой вопрос или ответ`);
const inBook = new Set();
const chIds = new Set();
for (const c of chapters) {
  if (chIds.has(c.id)) fail(`учебник: повторяется id главы ${c.id}`);
  chIds.add(c.id);
  if (!c.ru || !c.en || !c.blocks.length) fail(`учебник, глава ${c.id}: нет названия или текста`);
  if (new Set(c.qs).size !== c.qs.length) fail(`учебник, глава ${c.id}: вопрос указан дважды`);
  for (const id of c.qs) ids.has(id) ? inBook.add(id) : fail(`учебник, глава ${c.id}: нет вопроса ${id}`);
  for (const b of c.blocks) if (b.t === "code" ? !b.x : !b.ru || !b.en) fail(`учебник, глава ${c.id}: пустой блок или нет перевода`);
}
const loose = qs.filter((q) => !inBook.has(q.id)).map((q) => q.id);
if (loose.length) console.warn(`Внимание: вопросы не привязаны к главам (docs/chapters.json): ${loose.join(", ")}`);
const single = qs.filter((q) => q.type === "single").length;
console.log(`Вопросов: ${qs.length} (MSQ: ${qs.length - single}, один ответ: ${single}, вне лекций: ${qs.filter((q) => q.extra).length}), карточек: ${cards.length}, ловушек: ${traps.length}, глав учебника: ${chapters.length}`);
if (bad) { console.error(`Найдено проблем: ${bad}`); process.exit(1); }
console.log("Данные в порядке.");
