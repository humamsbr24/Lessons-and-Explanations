/* Library sections: page reader + per-section search */
import { SECTIONS } from '../data/library-sections.js';
import { escapeHtml, t } from './utils.js';

const norm = (s) => s.normalize('NFKC').toLowerCase()
  .replace(/[\u064B-\u065F\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
const key = (id) => `library-last-${id}`;
const getLast = (id) => { try { return Number(localStorage.getItem(key(id))) || 0; } catch { return 0; } };
const setLast = (id, p) => { try { localStorage.setItem(key(id), String(p)); } catch { /* storage blocked */ } };

export async function renderLibrary(root, { lang, param }) {
  const ar = lang === 'ar';
  const sec = SECTIONS.find((s) => s.id === param);
  if (!sec) {
    root.innerHTML = `<div class="page-header"><h1>${ar ? 'أقسام المكتبة' : 'Library sections'}</h1></div>
      <div class="grid-3">${SECTIONS.map((s) => {
        const at = s.pages.indexOf(getLast(s.id)) + 1;
        return `<a class="card card-interactive" href="#library/${s.id}">
          <h2 class="card-title">${escapeHtml(t(s.title, lang))}</h2>
          <p class="card-desc">${s.pages.length} ${ar ? 'صفحة' : 'pages'}${at ? (ar ? `، وصلت إلى ${at}` : `, you reached ${at}`) : ''}</p></a>`;
      }).join('')}</div>`;
    return;
  }
  const last = sec.pages.indexOf(getLast(sec.id));
  let index = Math.max(last, 0);
  root.innerHTML = `<div class="page-header"><h1>${escapeHtml(t(sec.title, lang))}</h1>
      <a class="btn btn-ghost btn-sm" href="#library">${ar ? 'كل الأقسام' : 'All sections'}</a></div>
    <input class="input" id="lib-q" type="search" placeholder="${ar ? 'ابحث في هذا القسم' : 'Search this section'}">
    <div id="lib-hits" style="display:flex;flex-wrap:wrap;gap:6px;margin:8px 0" aria-live="polite"></div>
    <div style="display:flex;gap:8px;align-items:center;justify-content:center;margin:8px 0">
      <button class="btn btn-secondary btn-sm" id="lib-prev">${ar ? 'السابقة' : 'Previous'}</button>
      <input class="input" id="lib-n" type="number" min="1" max="${sec.pages.length}" style="width:5.5rem">
      <span>/ ${sec.pages.length}</span>
      <button class="btn btn-secondary btn-sm" id="lib-next">${ar ? 'التالية' : 'Next'}</button></div>
    <a id="lib-full" target="_blank" rel="noopener"><img id="lib-img" alt="" style="display:block;width:100%;max-width:900px;margin:auto;background:#fff"></a>`;
  const $ = (id) => root.querySelector(`#${id}`);
  const show = (i) => {
    index = Math.min(Math.max(i, 0), sec.pages.length - 1);
    const p = sec.pages[index];
    const src = `./assets/library/p${p}.webp`;
    $('lib-img').src = src;
    $('lib-img').alt = `${t(sec.title, lang)} ${index + 1}`;
    $('lib-full').href = src;
    $('lib-n').value = index + 1;
    $('lib-prev').disabled = index === 0;
    $('lib-next').disabled = index === sec.pages.length - 1;
    setLast(sec.id, p);
  };
  $('lib-prev').onclick = () => show(index - 1);
  $('lib-next').onclick = () => show(index + 1);
  $('lib-n').onchange = (e) => show(Number(e.target.value) - 1);
  show(index);

  let docs = null;
  $('lib-q').oninput = async (e) => {
    const input = e.target;
    try {
      docs ||= (await (await fetch(`./data/library/${sec.id}.json`)).json()).map((d) => ({ p: d.p, t: norm(d.t) }));
    } catch {
      $('lib-hits').textContent = ar ? 'تعذر تحميل فهرس البحث. تحقق من الاتصال.' : 'Search index failed to load.';
      return;
    }
    const q = norm(input.value.trim());
    if (q.length < 2) { $('lib-hits').textContent = ''; return; }
    const hits = docs.filter((d) => d.t.includes(q)).slice(0, 40);
    $('lib-hits').innerHTML = hits.length
      ? hits.map((d) => `<button class="btn btn-ghost btn-sm" data-i="${sec.pages.indexOf(d.p)}">${ar ? 'ص' : 'p.'} ${sec.pages.indexOf(d.p) + 1}</button>`).join('')
      : (ar ? 'لا توجد نتائج.' : 'No results.');
  };
  $('lib-hits').onclick = (e) => { const b = e.target.closest('[data-i]'); if (b) show(Number(b.dataset.i)); };
}
