// Проверка data/data.js перед коммитом: node tools/check-data.js
const fs = require("fs");
const vm = require("vm");
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(__dirname + "/../data/data.js", "utf8"), ctx);
const { qs, cards, traps } = ctx.window.DATA;
let bad = 0;
const fail = (m) => { console.error("Ошибка:", m); bad++; };
const ids = new Set();
for (const q of qs) {
  if (ids.has(q.id)) fail(`повторяется id ${q.id}`);
  ids.add(q.id);
  if (!q.q || !q.sec || !q.why) fail(`${q.id}: нет текста, темы или пояснения`);
  if (q.opts.length < 2 || q.opts.length > 6) fail(`${q.id}: должно быть от 2 до 6 вариантов`);
  if (!q.ans) fail(`${q.id}: нет правильных ответов`);
  for (const c of q.ans) if ("ABCDEF".indexOf(c) < 0 || "ABCDEF".indexOf(c) >= q.opts.length) fail(`${q.id}: буква ${c} вне вариантов`);
}
for (const t of traps) if (t.length !== 3 || (t[1] !== 0 && t[1] !== 1)) fail(`ловушка «${t[0]}»: нужен формат [текст, 0 или 1, пояснение]`);
for (const c of cards) if (!c.q || !c.a) fail(`карточка ${c.n}: пустой вопрос или ответ`);
console.log(`Вопросов: ${qs.length}, карточек: ${cards.length}, ловушек: ${traps.length}`);
if (bad) { console.error(`Найдено проблем: ${bad}`); process.exit(1); }
console.log("Данные в порядке.");
