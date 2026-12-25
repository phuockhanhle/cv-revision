// node tools/check.mjs: kiểm tra toàn bộ bộ câu hỏi. Lỗi thì exit 1.
import { readFileSync, readdirSync } from 'node:fs';
import { parseQuestions } from '../parse.js';

const dir = new URL('../questions/', import.meta.url);
const topics = JSON.parse(readFileSync(new URL('topics.json', dir), 'utf8'));
const errors = [];
const seen = new Map();
const rows = [];
let total = 0, longest = 0;

const files = readdirSync(dir).filter((f) => f.endsWith('.md')).map((f) => f.slice(0, -3));
for (const f of files) if (!topics.some((t) => t.id === f)) errors.push(`${f}.md chưa được khai báo trong topics.json`);

for (const t of topics) {
  for (const k of ['id', 'group', 'title', 'desc']) if (!t[k]) errors.push(`topics.json: ${t.id} thiếu ${k}`);
  if (!files.includes(t.id)) { errors.push(`topics.json: không có file ${t.id}.md`); continue; }
  const { questions, errors: e } = parseQuestions(readFileSync(new URL(`${t.id}.md`, dir), 'utf8'), t.id);
  errors.push(...e);
  const lv = [0, 0, 0, 0];
  let prev = 0, long = 0;
  for (const q of questions) {
    const bad = (m) => errors.push(`${t.id}.md:${q.line} ${q.id}: ${m}`);
    if (!/^[a-z0-9]+-\d{3,}$/.test(q.id)) bad('id phải có dạng abc-001');
    if (seen.has(q.id)) bad(`trùng id với ${seen.get(q.id)}`);
    seen.set(q.id, t.id);
    if (![1, 2, 3].includes(q.level)) bad('level phải là 1, 2 hoặc 3');
    if (q.level < prev) bad('câu phải xếp theo level tăng dần');
    prev = q.level;
    if (!q.q) bad('thiếu nội dung câu hỏi');
    if (q.options.length !== 4) bad(`cần 4 lựa chọn, đang có ${q.options.length}`);
    if (q.options.filter((o) => o.ok).length !== 1) bad('cần đúng 1 đáp án đúng');
    if (new Set(q.options.map((o) => o.text)).size !== q.options.length) bad('có lựa chọn trùng nhau');
    if (q.options.some((o) => !o.text || !o.why)) bad('mỗi lựa chọn cần nội dung và lý do');
    if (q.src && !q.src.startsWith('https://')) bad('nguồn phải là link https');
    const right = q.options.find((o) => o.ok);
    if (right && q.options.every((o) => o === right || o.text.length < right.text.length)) long++;
    lv[q.level]++;
  }
  total += questions.length; longest += long;
  rows.push({ topic: t.id, 'cơ bản': lv[1], 'trung bình': lv[2], 'nâng cao': lv[3], tổng: questions.length, 'đáp án đúng dài nhất': `${Math.round((100 * long) / questions.length)}%` });
}

console.table(rows);
console.log(`Tổng: ${total} câu. Đáp án đúng là lựa chọn dài nhất ở ${Math.round((100 * longest) / total)}% số câu (ngẫu nhiên là 25%, nên giữ dưới 40%).`);
if (errors.length) { console.error('\nLỖI:\n' + errors.join('\n')); process.exit(1); }
console.log('Không có lỗi.');
