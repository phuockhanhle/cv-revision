import { parseQuestions } from './parse.js';

/* ---------- Dữ liệu ---------- */
const KEY = 'cv-revision.v1';
const MAX_WRONG = 3; // một câu sai được ghi tối đa 3 lượt, để tab Câu sai luôn làm hết được

let topics = [];
const bank = new Map(); // id -> câu hỏi

let state = { stats: {}, wrong: {}, session: null, prefs: { size: 'l', theme: 'auto' } };
try { state = { ...state, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* dữ liệu hỏng: bắt đầu lại */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* hết chỗ hoặc bị chặn */ } };

// window.Android do MainActivity.java cung cấp, chỉ có trong app Android
const native = window.Android;
const REMOTE = 'https://raw.githubusercontent.com/phuockhanhle/cv-revision/main/questions/';
const saved = async () => (native && window.caches ? caches.open(`questions-${native.version()}`) : null);

// Tải câu hỏi mới từ GitHub, dùng từ lần mở app sau. Có lỗi ở bất kỳ file nào thì bỏ cả đợt.
async function updateQuestions() {
  const box = await saved(); if (!box) return;
  const get = async (f) => { const r = await fetch(REMOTE + f, { cache: 'no-cache' }); if (!r.ok) throw new Error(f); return r.text(); };
  const index = await get('topics.json'); const list = JSON.parse(index);
  const texts = await Promise.all(list.map((t) => get(`${t.id}.md`)));
  if (!list.length || !list.every((t, i) => { const p = parseQuestions(texts[i], t.id); return p.questions.length && !p.errors.length && p.questions.every((q) => q.section && q.options.length === 4); })) return;
  await Promise.all(list.map((t, i) => box.put(`questions/${t.id}.md`, new Response(texts[i]))));
  await box.put('questions/topics.json', new Response(index));
}

async function load() {
  const box = await saved().catch(() => null);
  const inline = window.__QUESTIONS__; // có khi chạy bản một file (tools/bundle.mjs)
  const get = async (f) => { const r = await box?.match(`questions/${f}`) || await fetch(`questions/${f}`); if (!r.ok) throw new Error(f); return r; };
  topics = inline ? inline.topics : await (await get('topics.json')).json();
  const texts = await Promise.all(topics.map((t) => (inline ? inline.files[t.id] : get(`${t.id}.md`).then((r) => r.text()))));
  topics.forEach((t, i) => {
    t.questions = parseQuestions(texts[i], t.id).questions;
    t.questions.forEach((q) => bank.set(q.id, q));
  });
}

const topicOf = (q) => topics.find((t) => t.id === q.topic);
const stat = (id) => state.stats[id]; // [số lần đúng, số lần sai, lần gần nhất đúng? 1 : 0]
const wrongIds = () => Object.keys(state.wrong).filter((id) => bank.has(id));
const wrongTotal = () => wrongIds().reduce((s, id) => s + state.wrong[id], 0);

function shuffle(a) {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
}

function record(q, right, mode) {
  const s = state.stats[q.id] || [0, 0, 0];
  s[right ? 0 : 1]++; s[2] = right ? 1 : 0;
  state.stats[q.id] = s;
  const n = state.wrong[q.id] || 0;
  if (!right) state.wrong[q.id] = Math.min(MAX_WRONG, n + 1);
  else if (mode === 'wrong' && n) { if (n > 1) state.wrong[q.id] = n - 1; else delete state.wrong[q.id]; }
}

/* ---------- Tiện ích giao diện ---------- */
const $ = (s, el = document) => el.querySelector(s);
const view = $('#view'); const bar = $('#bar');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const inline = (s) => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
const rich = (s) => s.split(/```\w*\n?/).map((p, i) => (i % 2
  ? `<pre><code>${esc(p.trimEnd())}</code></pre>`
  : p.trim().split('\n').filter(Boolean).map((l) => `<p>${inline(l)}</p>`).join(''))).join('');
const chips = (name, items, on) => `<div class="chips" data-name="${name}">${items.map(([v, l]) =>
  `<button type="button" data-v="${v}" aria-pressed="${on(v)}">${l}</button>`).join('')}</div>`;
const plain = (s) => s.replace(/```[\s\S]*?```/g, '').replace(/[`*]/g, '').trim();

// Hộp thoại trong app. ok = null thì chỉ có nút đóng.
function ask(text, ok) {
  return new Promise((done) => {
    const d = document.createElement('dialog');
    d.innerHTML = `<p>${esc(text)}</p><form method="dialog">${ok ? `<button value="">Huỷ</button><button class="primary" value="ok">${ok}</button>` : '<button class="primary" value="">Đóng</button>'}</form>`;
    d.onclose = () => { d.remove(); done(d.returnValue === 'ok'); };
    document.body.append(d); d.showModal();
  });
}

function go(hash) { if (location.hash === hash) render(); else location.hash = hash; }

/* ---------- Phiên làm bài ---------- */
function start(mode, title, ids, instant = true) {
  if (!ids.length) return;
  state.session = {
    mode, title, instant, i: 0, picks: {}, done: false, started: Date.now(),
    ids: [...ids], order: ids.map((id) => shuffle(bank.get(id).options.map((_, k) => k))),
  };
  save(); go('#/play');
}

// Câu đã lưu trong phiên có thể đã bị xoá hoặc sửa sau khi cập nhật bộ câu hỏi
function validSession() {
  const s = state.session;
  if (s && !s.ids.every((id, k) => bank.has(id) && bank.get(id).options.length === s.order[k].length)) state.session = null;
  return state.session;
}

function answer(k) {
  const s = state.session; const q = bank.get(s.ids[s.i]);
  if (s.instant) {
    if (s.i in s.picks) return;
    s.picks[s.i] = k;
    const right = k >= 0 && q.options[k].ok;
    record(q, right, s.mode);
    // Trong tab Câu sai: còn lượt thì đưa câu xuống cuối hàng, hỏi lại sau
    if (s.mode === 'wrong' && state.wrong[q.id]) { s.ids.push(q.id); s.order.push(shuffle(q.options.map((_, j) => j))); }
  } else s.picks[s.i] = k;
  save(); renderPlay(true);
}

function finish() {
  const s = state.session;
  if (!s.instant) s.ids.forEach((id, i) => { const q = bank.get(id); const k = s.picks[i] ?? -1; s.picks[i] = k; record(q, k >= 0 && q.options[k].ok, s.mode); });
  s.done = true; s.took = Date.now() - s.started;
  save(); renderPlay();
}

async function next() {
  const s = state.session;
  if (s.i + 1 >= s.ids.length) {
    if (!s.instant) {
      const left = s.ids.length - Object.keys(s.picks).length;
      if (left && !await ask(`Còn ${left} câu chưa trả lời. Nộp bài luôn?`, 'Nộp bài')) return;
    }
    finish();
  } else { s.i++; save(); renderPlay(); }
}

function optionsHtml(q, order, pick, reveal) {
  return order.map((k) => {
    const o = q.options[k];
    if (!reveal) return `<button class="opt${pick === k ? ' sel' : ''}" data-k="${k}" aria-pressed="${pick === k}"><span class="mark">${pick === k ? '●' : '○'}</span><span>${inline(o.text)}</span></button>`;
    const cls = o.ok ? 'ok' : pick === k ? 'bad' : '';
    const label = o.ok ? 'Đáp án đúng' : pick === k ? 'Bạn chọn, sai' : '';
    return `<div class="opt ${cls}"><span class="mark" ${label ? `role="img" aria-label="${label}"` : ''}>${o.ok ? '✓' : pick === k ? '✕' : ''}</span><span>${inline(o.text)}</span><span class="why muted">${inline(o.why)}</span></div>`;
  }).join('');
}
const noteHtml = (q) => `${q.note ? `<div class="note"><b>Ghi nhớ</b>${inline(q.note)}</div>` : ''}${q.src ? `<p class="small"><a href="${esc(q.src)}" target="_blank" rel="noopener">Đọc thêm từ nguồn gốc</a></p>` : ''}`;

function renderPlay(keepScroll = false) {
  const s = validSession();
  if (!s) return go('#/');
  document.body.classList.add('playing');
  if (s.done) return renderResult(s);

  const q = bank.get(s.ids[s.i]); const answered = s.i in s.picks; const reveal = s.instant && answered;
  const count = s.mode === 'wrong' ? `Còn ${[...new Set(s.ids)].reduce((n, id) => n + (state.wrong[id] || 0), 0)} lượt` : `Câu ${s.i + 1}/${s.ids.length}`;
  view.innerHTML = `
    <div class="head"><button class="link" data-a="leave">Thoát</button><span class="muted small">${count}</span></div>
    <p class="muted small">${esc(topicOf(q).title)} · ${esc(q.section)}</p>
    <div class="question">${rich(q.q)}</div>
    <div>${optionsHtml(q, s.order[s.i], s.picks[s.i], reveal)}</div>
    ${reveal ? noteHtml(q) : ''}`;

  const last = s.i + 1 >= s.ids.length;
  if (s.instant && !answered) bar.innerHTML = '<div class="in"><button data-a="skip">Không biết, xem đáp án</button></div>';
  else if (s.instant) {
    const right = s.picks[s.i] >= 0 && q.options[s.picks[s.i]].ok; const n = state.wrong[q.id] || 0;
    const sub = !right ? 'Đã ghi vào Câu sai' : s.mode === 'wrong' ? (n ? `Cần đúng thêm ${n} lần` : 'Đã xoá khỏi Câu sai') : '';
    bar.innerHTML = `<div class="in"><div class="verdict ${right ? 'ok' : 'bad'}" role="status">${right ? '✓ Đúng' : '✕ Chưa đúng'}${sub ? `<small>${sub}</small>` : ''}</div><button class="primary" data-a="next">${last ? 'Xem kết quả' : 'Câu tiếp'}</button></div>`;
  } else bar.innerHTML = `<div class="in"><button class="back" data-a="prev" ${s.i ? '' : 'disabled'}>Câu trước</button><button class="primary" data-a="next">${last ? 'Nộp bài' : answered ? 'Câu tiếp' : 'Bỏ qua'}</button></div>`;
  if (!keepScroll) scrollTo(0, 0);
}

function renderResult(s) {
  const right = s.ids.filter((id, i) => s.picks[i] >= 0 && bank.get(id).options[s.picks[i]].ok).length;
  const missed = s.ids.map((id, i) => i).filter((i) => !(s.picks[i] >= 0 && bank.get(s.ids[i]).options[s.picks[i]].ok));
  const min = Math.max(1, Math.round((s.took || 0) / 60000));
  const byTopic = {};
  s.ids.forEach((id, i) => { const t = bank.get(id).topic; (byTopic[t] ||= [0, 0])[1]++; if (!missed.includes(i)) byTopic[t][0]++; });
  const cleared = s.mode === 'wrong' && !wrongIds().length;

  view.innerHTML = `
    <h1>${cleared ? 'Hết câu sai' : 'Kết quả'}</h1>
    <p class="muted">${esc(s.title)}</p>
    <div class="score">${right}/${s.ids.length}</div>
    <p class="muted">Đúng ${Math.round((100 * right) / s.ids.length)}%${s.mode === 'exam' ? `, làm trong ${min} phút` : ''}</p>
    ${Object.keys(byTopic).length > 1 ? `<h2>Theo chủ đề</h2><ul class="list">${Object.entries(byTopic).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]).map(([t, [a, b]]) => `<li><div class="row"><div class="top"><span>${esc(topics.find((x) => x.id === t).title)}</span><span class="num">${a}/${b}</span></div></div></li>`).join('')}</ul>` : ''}
    ${missed.length ? `<h2>Câu làm sai (${missed.length})</h2>${missed.map((i) => { const q = bank.get(s.ids[i]); return `<div class="question">${rich(q.q)}</div>${s.picks[i] < 0 ? '<p class="muted small">Bạn chưa trả lời câu này.</p>' : ''}${optionsHtml(q, s.order[i], s.picks[i], true)}${noteHtml(q)}<hr style="border:0;border-top:1px solid var(--line);margin:24px 0">`; }).join('')}` : ''}`;
  bar.innerHTML = `<div class="in"><button data-a="close">Xong</button>${wrongIds().length ? '<button class="primary" data-a="wrong">Làm lại câu sai</button>' : ''}</div>`;
  scrollTo(0, 0);
}

/* ---------- Các trang ---------- */
const meter = (list) => {
  const ok = list.filter((q) => stat(q.id)?.[2]).length; const bad = list.filter((q) => stat(q.id) && !stat(q.id)[2]).length;
  return { ok, bad, html: `<div class="meter" aria-hidden="true"><i style="width:${(100 * ok) / list.length}%"></i><i class="w" style="width:${(100 * bad) / list.length}%"></i></div>` };
};

function renderHome() {
  const all = [...bank.values()]; const m = meter(all); const s = validSession();
  const groups = [...new Set(topics.map((t) => t.group))];
  view.innerHTML = `
    <h1>Ôn tập</h1>
    <p class="muted">Đã nắm ${m.ok}/${all.length} câu${m.bad ? `, ${m.bad} câu đang sai` : ''}.</p>
    ${m.html}
    ${s && !s.done ? `<div class="resume"><p>Đang làm dở: <b>${esc(s.title)}</b>, câu ${s.i + 1}/${s.ids.length}</p><button class="primary" data-a="resume">Làm tiếp</button></div>` : ''}
    ${groups.map((g) => `<h2>${esc(g)}</h2><ul class="list">${topics.filter((t) => t.group === g).map((t) => { const x = meter(t.questions); return `<li><a class="row" href="#/topic/${t.id}"><div class="top"><b>${esc(t.title)}</b><span class="num">${x.ok}/${t.questions.length}</span></div><div class="muted small">${esc(t.desc)}</div>${x.html}</a></li>`; }).join('')}</ul>`).join('')}`;
}

const sections = (t) => [...new Set(t.questions.map((q) => q.section))];

function renderTopic(id) {
  const t = topics.find((x) => x.id === id);
  if (!t) return go('#/');
  const m = meter(t.questions); const todo = t.questions.filter((q) => !stat(q.id)?.[2]);
  view.innerHTML = `
    <div class="head"><button class="link" data-a="home">‹ Tất cả chủ đề</button></div>
    <h1>${esc(t.title)}</h1><p class="muted">${esc(t.desc)}</p>
    ${m.html}<p class="muted small" style="margin-top:8px">Đã nắm ${m.ok}/${t.questions.length} câu${m.bad ? `, ${m.bad} câu đang sai` : ''}</p>
    ${todo.length ? `<button class="primary wide" data-a="todo">${todo.length === t.questions.length ? 'Bắt đầu' : 'Học tiếp'}: ${todo.length} câu</button>` : '<p>Bạn đã trả lời đúng hết chủ đề này.</p>'}
    <h2>Các mục</h2>
    <ul class="list">${sections(t).map((s, i) => { const qs = t.questions.filter((q) => q.section === s); const x = meter(qs); return `<li><button class="row" data-a="section" data-v="${i}"><div class="top"><span>${esc(s)}</span><span class="num">${x.ok}/${qs.length}</span></div>${x.html}</button></li>`; }).join('')}</ul>
    <h2>Ôn lại</h2><button class="wide" data-a="all">Làm lại cả ${t.questions.length} câu, thứ tự ngẫu nhiên</button>`;
  view.dataset.topic = id;
}

const exam = { topics: new Set(), n: '20', instant: '0' };
const examPool = () => [...bank.values()].filter((q) => !exam.topics.size || exam.topics.has(q.topic));
function renderExam() {
  const pool = examPool().length; const n = Math.min(Number(exam.n), pool);
  view.innerHTML = `
    <h1>Thi thử</h1><p class="muted">Câu hỏi được lấy ngẫu nhiên từ các chủ đề bạn chọn.</p>
    <h2>Số câu</h2>${chips('n', [['10', '10'], ['20', '20'], ['40', '40'], ['60', '60']], (v) => v === exam.n)}
    <h2>Xem đáp án</h2>${chips('instant', [['0', 'Sau khi nộp bài'], ['1', 'Ngay từng câu']], (v) => v === exam.instant)}
    <h2>Chủ đề</h2>${chips('topics', [['*', 'Tất cả'], ...topics.map((t) => [t.id, esc(t.title)])], (v) => (v === '*' ? !exam.topics.size : exam.topics.has(v)))}
    <p style="margin-top:20px"><button class="primary wide" data-a="exam" ${n ? '' : 'disabled'}>Bắt đầu ${n} câu</button></p>
    ${n < Number(exam.n) ? `<p class="muted small">Lựa chọn này chỉ có ${pool} câu.</p>` : ''}`;
}

function renderWrong() {
  const ids = wrongIds(); const total = wrongTotal();
  view.innerHTML = ids.length ? `
    <h1>Câu sai</h1>
    <p class="muted">Mỗi lần sai là một lượt (tối đa ${MAX_WRONG}). Mỗi lần trả lời đúng ở đây xoá một lượt. Làm tới khi danh sách trống.</p>
    <button class="primary wide" data-a="wrongAll">Làm hết ${ids.length} câu (${total} lượt)</button>
    ${topics.filter((t) => ids.some((id) => bank.get(id).topic === t.id)).map((t) => `<h2>${esc(t.title)}</h2><ul class="list">${ids.filter((id) => bank.get(id).topic === t.id).map((id) => `<li><button class="row" data-a="wrongOne" data-v="${id}"><div class="top"><span>${esc(plain(bank.get(id).q))}</span>${state.wrong[id] > 1 ? `<span class="times">×${state.wrong[id]}</span>` : ''}</div></button></li>`).join('')}</ul>`).join('')}`
    : `<h1>Câu sai</h1><p>Chưa có câu nào sai.</p><p class="muted">Câu bạn trả lời sai khi ôn tập hoặc thi thử sẽ tự hiện ở đây.</p>`;
}

function renderSettings() {
  const p = state.prefs;
  view.innerHTML = `
    <h1>Cài đặt</h1>
    <h2>Cỡ chữ</h2>${chips('size', [['m', 'Vừa'], ['l', 'Lớn'], ['xl', 'Rất lớn']], (v) => v === p.size)}
    <h2>Giao diện</h2>${chips('theme', [['auto', 'Theo máy'], ['light', 'Sáng'], ['dark', 'Tối']], (v) => v === p.theme)}
    ${window.__QUESTIONS__ ? '<p class="muted" style="margin-top:28px">Đây là bản dùng thử. Tiến độ ở đây không chuyển sang app cài trên máy.</p>' : `<h2>Sao lưu tiến độ</h2>
    <p class="muted">Tiến độ chỉ lưu trong app trên máy này. Lưu ra file trước khi đổi điện thoại hoặc gỡ app.</p>
    <button class="wide" data-a="export">Lưu ra file</button>
    <button class="wide" data-a="import">Khôi phục từ file</button>
    <input type="file" id="file" accept="application/json,.json" hidden>`}
    <h2>Xoá</h2><button class="wide danger" data-a="reset">Xoá toàn bộ tiến độ</button>
    <p class="muted small" style="margin-top:20px">${bank.size} câu, ${topics.length} chủ đề. ${window.__QUESTIONS__ ? '' : ' Khi có mạng, app tự tải câu hỏi mới và dùng từ lần mở sau.'}</p>`;
  if ($('#file')) $('#file').onchange = async (e) => {
    try {
      const d = JSON.parse(await e.target.files[0].text());
      if (d.app !== 'cv-revision' || typeof d.stats !== 'object' || typeof d.wrong !== 'object') throw new Error();
      if (!await ask('Thay tiến độ hiện tại bằng tiến độ trong file?', 'Thay')) return;
      state = { ...state, stats: d.stats, wrong: d.wrong, session: null }; save(); render(); ask('Đã khôi phục tiến độ.');
    } catch { ask('File này không phải file sao lưu của CV Revision.'); }
  };
}

function applyPrefs() {
  const r = document.documentElement;
  r.dataset.size = state.prefs.size;
  if (state.prefs.theme === 'auto') delete r.dataset.theme; else r.dataset.theme = state.prefs.theme;
  const bg = getComputedStyle(r).getPropertyValue('--bg').trim();
  native?.bars(bg, bg === '#ffffff');
}

function render() {
  const [, page = '', arg] = location.hash.split('/');
  document.body.classList.remove('playing'); bar.innerHTML = '';
  if (page === 'play') renderPlay();
  else {
    ({ '': renderHome, topic: () => renderTopic(arg), exam: renderExam, wrong: renderWrong, settings: renderSettings }[page] || renderHome)();
    scrollTo(0, 0);
  }
  document.querySelectorAll('#tabs a').forEach((a) => {
    const on = a.getAttribute('href') === `#/${page === 'topic' ? '' : page}`;
    if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  const n = wrongIds().length; const c = $('#wrongCount'); c.hidden = !n; c.textContent = n;
}

/* ---------- Bấm nút ---------- */
const actions = {
  leave: () => go('#/'), home: () => go('#/'), resume: () => go('#/play'),
  skip: () => answer(-1), next,
  prev: () => { state.session.i--; save(); renderPlay(); },
  close: () => { const m = state.session.mode; state.session = null; save(); go(m === 'wrong' ? '#/wrong' : m === 'exam' ? '#/exam' : '#/'); },
  wrong: () => startWrong(wrongIds()),
  wrongAll: () => startWrong(wrongIds()),
  wrongOne: (v) => startWrong([v]),
  todo: () => { const t = curTopic(); start('topic', t.title, t.questions.filter((q) => !stat(q.id)?.[2]).map((q) => q.id)); },
  section: (v) => { const t = curTopic(); const s = sections(t)[v]; start('topic', s, t.questions.filter((q) => q.section === s).map((q) => q.id)); },
  all: () => { const t = curTopic(); start('topic', t.title, shuffle(t.questions.map((q) => q.id))); },
  exam: () => start('exam', 'Thi thử', shuffle(examPool().map((q) => q.id)).slice(0, Number(exam.n)), exam.instant === '1'),
  import: () => $('#file').click(),
  export: () => {
    const name = 'cv-revision-tien-do.json'; const text = JSON.stringify({ app: 'cv-revision', stats: state.stats, wrong: state.wrong });
    if (native) { native.save(name, text); return; }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  },
  reset: async () => { if (await ask('Xoá toàn bộ tiến độ và danh sách câu sai? Không khôi phục lại được.', 'Xoá')) { state = { ...state, stats: {}, wrong: {}, session: null }; save(); render(); } },
};
const curTopic = () => topics.find((t) => t.id === view.dataset.topic);
const startWrong = (ids) => start('wrong', 'Câu sai', shuffle(ids));

function pickChip(name, v) {
  if (name === 'size' || name === 'theme') { state.prefs = { ...state.prefs, [name]: v }; save(); applyPrefs(); renderSettings(); return; }
  if (name === 'topics') { if (v === '*') exam.topics.clear(); else if (!exam.topics.delete(v)) exam.topics.add(v); }
  else exam[name] = v;
  const y = scrollY; renderExam(); scrollTo(0, y);
}

document.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.k !== undefined) answer(Number(b.dataset.k));
  else if (b.closest('.chips')) pickChip(b.closest('.chips').dataset.name, b.dataset.v);
  else if (b.dataset.a) actions[b.dataset.a](b.dataset.v);
});
addEventListener('hashchange', render);
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyPrefs);

/* ---------- Khởi động ---------- */
applyPrefs();
try {
  await load();
  render();
} catch {
  view.innerHTML = '<h1>Không tải được câu hỏi</h1><p>Kiểm tra mạng rồi mở lại app.</p><button class="primary" onclick="location.reload()">Thử lại</button>';
}
updateQuestions().catch(() => {}); // không có mạng: lần sau thử lại
