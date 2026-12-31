/* ELECTROFIX — Lazy Thumbnail Strip Controller (WebP + PDF.js Canvas)
   Uses IntersectionObserver so thumbnails load strictly on demand. */

export function createThumbnailStrip({
  container,
  doc,
  pdfDoc = null,
  currentPage = 1,
  lang = 'ar',
  onSelectPage
}) {
  const ar = lang === 'ar';
  const total = doc.type === 'pdf' ? (pdfDoc?.numPages || doc.pageCount || 1) : (doc.pages?.length || 1);
  const renderedSet = new Set();
  const renderingQueue = new Set();

  container.innerHTML = `<div class="thumb-grid" role="list" aria-label="${ar ? 'الصور المصغرة للصفحات' : 'Page thumbnails'}">
    ${Array.from({ length: total }, (_, idx) => {
      const pNum = idx + 1;
      const isWebp = doc.type === 'webp';
      const src = isWebp ? `./assets/library/p${doc.pages[idx]}.webp` : '';
      return `
        <button type="button" class="thumb-card ${pNum === currentPage ? 'is-active' : ''}" data-thumb-page="${pNum}" role="listitem" aria-label="${ar ? `الصفحة ${pNum}` : `Page ${pNum}`}">
          <div class="thumb-media">
            ${isWebp
              ? `<img data-src="${src}" alt="${ar ? `صفحة ${pNum}` : `Page ${pNum}`}" loading="lazy" decoding="async" />`
              : `<canvas data-pdf-thumb="${pNum}" width="120" height="160"></canvas>`}
          </div>
          <span class="thumb-num mono">${pNum}</span>
        </button>`;
    }).join('')}
  </div>`;

  const renderPdfThumb = async (pageNum, canvas) => {
    if (!pdfDoc || renderedSet.has(pageNum) || renderingQueue.has(pageNum)) return;
    renderingQueue.add(pageNum);
    try {
      const page = await pdfDoc.getPage(pageNum);
      const vp = page.getViewport({ scale: 0.24 });
      canvas.width = Math.max(1, Math.round(vp.width));
      canvas.height = Math.max(1, Math.round(vp.height));
      const ctx = canvas.getContext('2d');
      if (ctx) {
        await page.render({ canvasContext: ctx, viewport: vp }).promise;
        renderedSet.add(pageNum);
      }
    } catch {
      // Ignore canceled or broken thumbnail
    } finally {
      renderingQueue.delete(pageNum);
    }
  };

  let observer = null;
  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const btn = entry.target;
        const pNum = Number(btn.getAttribute('data-thumb-page'));
        if (doc.type === 'webp') {
          const img = btn.querySelector('img[data-src]');
          if (img && !img.getAttribute('src')) {
            img.src = img.getAttribute('data-src');
          }
        } else {
          const canvas = btn.querySelector('canvas[data-pdf-thumb]');
          if (canvas) renderPdfThumb(pNum, canvas);
        }
        observer.unobserve(btn);
      }
    }, { root: container, rootMargin: '220px 0px' });

    container.querySelectorAll('.thumb-card').forEach((card) => observer.observe(card));
  } else {
    container.querySelectorAll('img[data-src]').forEach((img) => {
      img.src = img.getAttribute('data-src');
    });
  }

  container.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-thumb-page]');
    if (!btn) return;
    const p = Number(btn.getAttribute('data-thumb-page'));
    if (typeof onSelectPage === 'function') onSelectPage(p);
  });

  return {
    setActive(pageNum) {
      container.querySelectorAll('.thumb-card').forEach((btn) => {
        const active = Number(btn.getAttribute('data-thumb-page')) === pageNum;
        btn.classList.toggle('is-active', active);
        if (active) {
          btn.scrollIntoView({ block: 'nearest', behavior: 'auto' });
        }
      });
    },
    destroy() {
      if (observer) observer.disconnect();
    }
  };
}
