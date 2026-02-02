document.addEventListener('DOMContentLoaded', function() {
    // Wait a bit for dynamic content to load
    setTimeout(function() {
        processCitations();
    }, 100);
    
    // Also process after any dynamic loads
    const observer = new MutationObserver(function(mutations) {
        processCitations();
    });
    
    observer.observe(document.body, {
        childList: true,
        subtree: true
    });
});

function processCitations() {
    // Find all citation items - try multiple selectors
    const selectors = [
        '.pub-list-item',
        '.card-simple',
        '.card',
        '[class*="citation"]',
        '.stream-item',
        'article.publication'
    ];
    
    let citationItems = [];
    selectors.forEach(function(selector) {
        const items = document.querySelectorAll(selector);
        items.forEach(function(item) {
            // Check if this item contains a publication link and avoid duplicates
            if (item.querySelector('a[href*="/publication/"]') && !item.classList.contains('processed-citation')) {
                if (citationItems.indexOf(item) === -1) {
                    citationItems.push(item);
                }
            }
        });
    });
    
    citationItems.forEach(function(item) {
        item.classList.add('processed-citation');
        
        // Find the publication link (usually the title link)
        const titleLink = item.querySelector('a[href*="/publication/"]');
        if (!titleLink) return;
        
        const publicationUrl = titleLink.getAttribute('href');
        if (!publicationUrl) return;
        
        // Wrap the item if not already wrapped
        let wrapper = item.closest('.publication-citation-wrapper');
        if (!wrapper && item.parentNode) {
            wrapper = document.createElement('div');
            wrapper.className = 'publication-citation-wrapper';
            item.parentNode.insertBefore(wrapper, item);
            wrapper.appendChild(item);
        } else if (!wrapper) {
            wrapper = item;
            wrapper.classList.add('publication-citation-wrapper');
        }
        
        // Mark content area
        const content = item.querySelector('.card-body, .pub-list-item-content, .stream-item-content, [class*="content"]') || item;
        content.classList.add('publication-citation-content');
        
        // Style title link to be black
        const title = item.querySelector('a[href*="/publication/"]');
        if (title) {
            title.classList.add('publication-title');
            // Remove any existing color classes that might make it purple
            title.style.color = '';
        }
        
        // Find and style all text elements to be black
        const textElements = item.querySelectorAll('p, span, div:not(.btn-group):not(.btn):not(button)');
        textElements.forEach(function(el) {
            if (!el.closest('.btn-group, .btn, button, a.btn')) {
                el.classList.add('publication-text');
            }
        });
        
        // Add click handler to the wrapper
        wrapper.addEventListener('click', function(e) {
            // Don't navigate if clicking on buttons, links with href, or inputs
            if (e.target.closest('a.btn, button, .publication-buttons, .btn-group, input, textarea, select') ||
                e.target.tagName === 'A' && e.target.getAttribute('href') && !e.target.getAttribute('href').includes('/publication/')) {
                return;
            }
            // Navigate to publication page
            window.location.href = publicationUrl;
        });
        
        // Ensure buttons stop propagation
        const buttons = item.querySelectorAll('.btn, a.btn, button, .btn-group a');
        buttons.forEach(function(button) {
            button.classList.add('publication-buttons');
            button.addEventListener('click', function(e) {
                e.stopPropagation();
            });
        });
        
        // Add Details button if it doesn't exist. Prefer `.btn-links` container; if that
        // doesn't exist place the button before the first existing page link (a.btn-page-header)
        // so it appears where other page links are (even when those links are inside a <p>).
        let btnLinks = item.querySelector('.btn-links');
        let firstPageLink = item.querySelector('a.btn-page-header');
        let buttonGroup = btnLinks || (firstPageLink && firstPageLink.parentElement) || item.querySelector('.btn-group, .pub-links, .stream-meta, [class*="button-group"]');

        if (!buttonGroup) {
            // Create button group if it doesn't exist. Prefer to create it inside an existing
            // `.btn-links` wrapper if it's present on a parent wrapper.
            const btnLinksWrapper = item.querySelector('.btn-links') || (item.closest('.publication-citation-wrapper') && item.closest('.publication-citation-wrapper').querySelector('.btn-links'));
            if (btnLinksWrapper) {
                buttonGroup = document.createElement('div');
                buttonGroup.className = 'btn-group btn-group-sm';
                btnLinksWrapper.appendChild(buttonGroup);
            } else {
                buttonGroup = document.createElement('div');
                buttonGroup.className = 'btn-group btn-group-sm';
                // Try to find where to insert it near existing meta; fall back to item itself.
                const meta = item.querySelector('.article-metadata, .pub-meta, .stream-meta');
                if (meta) {
                    meta.appendChild(buttonGroup);
                } else {
                    item.appendChild(buttonGroup);
                }
            }
        }

        // Do not add Details if there's already one anywhere in this item
        if (buttonGroup && !item.querySelector('.btn-details')) {
            const detailsBtn = document.createElement('a');
            detailsBtn.href = publicationUrl;
            detailsBtn.className = 'btn btn-sm btn-outline-primary btn-details publication-buttons';
            detailsBtn.textContent = 'Details';
            detailsBtn.addEventListener('click', function(e) {
                e.stopPropagation();
            });

            // Prefer to insert into an existing `.btn-links` container, otherwise into the
            // first paragraph in the content area (where page links typically are),
            // then before the first page link, or fallback to prepending to the buttonGroup.
            const contentParagraph = item.querySelector('.publication-citation-content p, .card-body p, .pub-list-item-content p, .stream-item-content p, p');
            if (btnLinks) {
                // Insert at the beginning of .btn-links
                if (btnLinks.firstChild) btnLinks.insertBefore(detailsBtn, btnLinks.firstChild);
                else btnLinks.appendChild(detailsBtn);
            } else if (contentParagraph) {
                // Buttons are often inside a <p>; insert at start of that paragraph
                contentParagraph.insertBefore(detailsBtn, contentParagraph.firstChild);
            } else if (firstPageLink && firstPageLink.parentElement === buttonGroup) {
                buttonGroup.insertBefore(detailsBtn, firstPageLink);
            } else if (buttonGroup.firstChild) {
                buttonGroup.insertBefore(detailsBtn, buttonGroup.firstChild);
            } else {
                buttonGroup.appendChild(detailsBtn);
            }
        }
    });
}

