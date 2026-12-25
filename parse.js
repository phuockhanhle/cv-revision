// Đọc file câu hỏi dạng text. Dùng chung cho app và tools/check.mjs.
//
//   # Tên mục (áp dụng cho mọi câu bên dưới)
//   ## id | tag
//   Nội dung câu hỏi (nhiều dòng, có thể có khối ``` code)
//   + đáp án đúng :: vì sao đúng
//   - đáp án sai :: vì sao sai
//   > ghi nhớ (không bắt buộc)
//   @ https://nguon (không bắt buộc)
export function parseQuestions(text, topic = '') {
  const questions = [];
  const errors = [];
  let cur = null;
  let inCode = false;
  let section = '';

  text.split(/\r?\n/).forEach((raw, n) => {
    const where = `${topic}:${n + 1}`;
    const line = raw.trimEnd();

    if (!inCode && line.startsWith('# ')) { section = line.slice(2).trim(); cur = null; return; }
    if (!inCode && line.startsWith('## ')) {
      const [id, tag = ''] = line.slice(3).split('|').map((s) => s.trim());
      cur = { id, tag, section, topic, q: '', options: [], note: '', src: '', line: n + 1 };
      questions.push(cur);
      return;
    }
    if (!cur) return;

    if (line.startsWith('```')) inCode = !inCode;
    else if (!inCode) {
      if (line.startsWith('+ ') || line.startsWith('- ')) {
        const cut = line.indexOf(' :: ');
        if (cut < 0) errors.push(`${where} thiếu " :: lý do"`);
        cur.options.push({
          ok: line[0] === '+',
          text: line.slice(2, cut < 0 ? undefined : cut).trim(),
          why: cut < 0 ? '' : line.slice(cut + 4).trim(),
        });
        return;
      }
      if (line.startsWith('> ')) { cur.note += (cur.note ? ' ' : '') + line.slice(2); return; }
      if (line.startsWith('@ ')) { cur.src = line.slice(2).trim(); return; }
      if (cur.options.length) {
        if (line) errors.push(`${where} dòng không hiểu được: ${line.slice(0, 50)}`);
        return;
      }
    }
    cur.q += (cur.q ? '\n' : '') + line;
  });

  questions.forEach((q) => { q.q = q.q.trim(); });
  return { questions, errors };
}
