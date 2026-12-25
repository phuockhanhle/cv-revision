// node tools/bundle.mjs out.html: gộp cả app và câu hỏi thành một file HTML duy nhất.
import { readFileSync, writeFileSync } from 'node:fs';

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const topics = JSON.parse(read('questions/topics.json'));
const files = Object.fromEntries(topics.map((t) => [t.id, read(`questions/${t.id}.md`)]));
const data = JSON.stringify({ topics, files }).replace(/</g, '\\u003c');
const js = read('parse.js').replace('export function', 'function') + read('app.js').replace(/^import .*\n/, '');

const html = read('index.html')
  .replace(/<link rel="(manifest|icon|apple-touch-icon)".*\n/g, '')
  .replace('<meta name="description"', '<meta name="claude:search" content="App trắc nghiệm ôn kiến thức phỏng vấn Machine Learning Engineer: 16 chủ đề, thi thử, tab câu sai. Machine learning interview quiz in Vietnamese."><meta name="description"')
  .replace('<link rel="stylesheet" href="style.css">', () => `<style>\n${read('style.css')}</style>`)
  .replace('<script type="module" src="app.js"></script>', () => `<script>window.__QUESTIONS__ = ${data}</script>\n<script type="module">\n${js.replace(/<\/script/g, '<\\/script')}</script>`);
writeFileSync(process.argv[2] || 'cv-revision.html', html);
