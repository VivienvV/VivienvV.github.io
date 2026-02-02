document.addEventListener('DOMContentLoaded', function () {
  const container = document.getElementById('featured_top');
  // If the site-level featured grid shortcode is being used, we don't need to add overlays because
  // the entire <article> is wrapped by the <a> in the shortcode markup. So no overlay is necessary.
  if (!container) return;

  // Accessibility note: insert an overlay link that is keyboard-focusable and supports Enter/Space
  container.querySelectorAll('.card').forEach(card => {
    if (card.querySelector('a.stretched-link')) return; // already added
    const titleLink = card.querySelector('.section-subheading a, .article-title a, a.summary-link, a.publication-title');
    if (!titleLink) return;
    const href = titleLink.href;
    if (!href) return;

    const a = document.createElement('a');
    a.className = 'stretched-link';
    a.href = href;
    a.setAttribute('role', 'link');
    a.tabIndex = 0;

    // keyboard support
    a.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        window.location.href = href;
      }
    });

    // ensure card is positioned to allow absolute overlay
    if (getComputedStyle(card).position === 'static') card.style.position = 'relative';
    card.appendChild(a);
  });
});

// Ensure all featured titles reserve the same vertical space by measuring the
// tallest title and applying that height as `min-height` to all title elements.
// This preserves full title text (no truncation) while keeping excerpts aligned.
function equalizeFeaturedTitleHeights() {
  const titleSel = '.featured-item h2.text-lg.font-semibold, .featured-item h2.article-title';
  const titles = Array.from(document.querySelectorAll(titleSel));
  if (!titles.length) return;
  // reset first to measure natural heights
  titles.forEach(t => { t.style.minHeight = null; });
  const heights = titles.map(t => Math.ceil(t.getBoundingClientRect().height));
  const max = Math.max(...heights);
  titles.forEach(t => { t.style.minHeight = max + 'px'; });
}

let _fc_resize_timer = null;
document.addEventListener('DOMContentLoaded', () => {
  equalizeFeaturedTitleHeights();
  window.addEventListener('resize', () => {
    clearTimeout(_fc_resize_timer);
    _fc_resize_timer = setTimeout(equalizeFeaturedTitleHeights, 150);
  });
});
