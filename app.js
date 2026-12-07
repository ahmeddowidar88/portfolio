/* Portfolio renderer: reads content.json and draws the page. No build step. */
(function () {
    'use strict';

    function assetPath(p) {
        return String(p || '').replace(/^\/+/, '');
    }

    function add(node, kid) {
        if (kid === null || kid === undefined || kid === false) return;
        if (Array.isArray(kid)) { kid.forEach(function (k) { add(node, k); }); return; }
        node.appendChild(kid.nodeType ? kid : document.createTextNode(String(kid)));
    }

    function el(tag, attrs) {
        var node = document.createElement(tag);
        if (attrs) {
            Object.keys(attrs).forEach(function (k) {
                var v = attrs[k];
                if (k === 'alt') { node.setAttribute('alt', v === null || v === undefined ? '' : String(v)); return; }
                if (v === null || v === undefined || v === false || v === '') return;
                if (k === 'class') node.className = v;
                else if (k === 'style') node.setAttribute('style', v);
                else if (k === 'text') node.textContent = v;
                else node.setAttribute(k, v === true ? '' : String(v));
            });
        }
        for (var i = 2; i < arguments.length; i++) add(node, arguments[i]);
        return node;
    }

    function sectionHead(s) {
        return el('div', { class: 'pf-sh' },
            el('span', { class: 'pf-sh-n', text: s.index }),
            el('h2', { text: s.title }),
            el('span', { class: 'pf-eyebrow', text: s.eyebrow })
        );
    }

    function header(d) {
        return el('header', { class: 'pf-head' },
            el('div', { class: 'pf-wrap pf-head-in' },
                el('a', { class: 'pf-logo', href: '#top' },
                    d.logo.first + ' ',
                    el('b', { text: d.logo.second })
                ),
                el('nav', { class: 'pf-nav', 'aria-label': d.navLabel },
                    d.nav.map(function (n) { return el('a', { href: n.href, text: n.label }); })
                ),
                el('a', { class: 'pf-head-cta', href: d.cta.href, text: d.cta.label })
            )
        );
    }

    function hero(d) {
        return el('section', { class: 'pf-hero' },
            el('div', { class: 'pf-wrap pf-hero-in' },
                el('div', { class: 'pf-hero-copy' },
                    el('span', { class: 'pf-eyebrow', text: d.eyebrow }),
                    el('h1', {},
                        d.title.line1,
                        el('br'),
                        el('em', { text: d.title.accent }),
                        ' ' + d.title.rest
                    ),
                    el('p', { class: 'pf-hero-lead', text: d.lead }),
                    el('div', { class: 'pf-actions' },
                        d.buttons.map(function (b, i) {
                            return el('a', { class: i === 0 ? 'pf-btn pf-btn--solid' : 'pf-btn', href: b.href, text: b.label });
                        })
                    )
                ),
                el('div', { class: 'pf-collage', 'aria-hidden': 'true' },
                    d.collage.map(function (c, i) {
                        return el('img', { class: 'pf-collage-' + 'abcd'.charAt(i), src: assetPath(c.image), alt: c.alt });
                    })
                )
            ),
            el('div', { class: 'pf-wrap' },
                el('div', { class: 'pf-stats' },
                    d.stats.map(function (s) {
                        return el('div', {}, el('b', { text: s.value }), el('span', { text: s.label }));
                    })
                )
            )
        );
    }

    function about(d) {
        var p = d.portrait;
        var slot = el('div', { class: 'pf-portrait' },
            p.photo
                ? el('img', { src: assetPath(p.photo), alt: p.alt })
                : el('div', { class: 'pf-portrait-panel', 'aria-label': p.panelLabel },
                    el('span', { class: 'pf-monogram', text: p.monogram }),
                    el('span', { class: 'pf-portrait-rule' }),
                    el('span', { class: 'pf-portrait-cap', text: p.caption })
                ),
            el('span', { class: 'pf-portrait-frame', 'aria-hidden': 'true' })
        );

        return el('section', { id: 'about', class: 'pf-section pf-about' },
            el('div', { class: 'pf-wrap pf-about-in' },
                el('div', { class: 'pf-about-text' },
                    sectionHead(d),
                    el('p', { class: 'pf-lead', text: d.lead }),
                    d.paragraphs.map(function (t) { return el('p', { text: t }); }),
                    el('dl', { class: 'pf-facts' },
                        d.details.map(function (f) {
                            return el('div', {}, el('dt', { text: f.label }), el('dd', { text: f.value }));
                        })
                    )
                ),
                slot
            )
        );
    }

    function services(d) {
        return el('section', { id: 'services', class: 'pf-section pf-services' },
            el('div', { class: 'pf-wrap' },
                sectionHead(d),
                el('div', { class: 'pf-srv' },
                    d.items.map(function (it, i) {
                        return el('article', { class: 'pf-srv-card' + (i === 0 ? ' pf-srv-card--first' : '') },
                            el('span', { class: 'pf-srv-n', text: it.number }),
                            el('h3', { text: it.title }),
                            el('p', { text: it.body })
                        );
                    })
                )
            )
        );
    }

    function pieceCard(p) {
        var w = p.width || 1;
        var h = p.height || 1;
        return el('figure', { class: 'pf-card' + (p.feature ? ' pf-card--feature' : '') },
            el('img', { src: assetPath(p.image), alt: p.alt, style: 'aspect-ratio: ' + w + ' / ' + h, loading: 'lazy' }),
            el('figcaption', { class: 'pf-cap' },
                el('b', { text: p.title }),
                el('s', { text: p.tag })
            )
        );
    }

    function groupNode(g, isLast, w) {
        var count = g.countText ? g.countText : (g.pieces.length + ' ' + w.countSuffix);
        var grid = el('div', { class: 'pf-grid pf-grid--' + g.columns },
            g.pieces.map(pieceCard)
        );
        if (g.moreLink) {
            add(grid, el('a', { class: 'pf-behance', href: g.moreLink.href, target: '_blank', rel: 'noreferrer' },
                el('span', { class: 'pf-eyebrow', text: g.moreLink.eyebrow }),
                el('b', { text: g.moreLink.title }),
                el('span', { class: 'pf-behance-url', dir: 'ltr', text: g.moreLink.url })
            ));
        }
        return el('div', { class: 'pf-group' + (isLast ? ' pf-group--last' : '') },
            el('div', { class: 'pf-gh' },
                el('h3', { text: g.label }),
                el('span', { class: 'pf-gh-c', text: count }),
                el('span', { class: 'pf-eyebrow', text: g.eyebrow })
            ),
            grid
        );
    }

    function work(d) {
        var wrap = el('div', { class: 'pf-wrap' });
        add(wrap, sectionHead(d));

        var filters = el('div', { class: 'pf-filters', role: 'group', 'aria-label': d.filtersLabel });
        var chips = [{ id: 'all', label: d.allLabel }].concat(
            d.groups.map(function (g) { return { id: g.id, label: g.label }; })
        );
        var buttons = chips.map(function (c) {
            return el('button', { type: 'button', class: 'pf-chip', 'aria-pressed': 'false', 'data-id': c.id, text: c.label });
        });
        buttons.forEach(function (b) { add(filters, b); });
        add(wrap, filters);

        var groups = d.groups.map(function (g, i) { return groupNode(g, i === d.groups.length - 1, d); });

        function paint(active) {
            groups.forEach(function (n) { if (n.parentNode) n.parentNode.removeChild(n); });
            d.groups.forEach(function (g, i) {
                if (active === 'all' || active === g.id) add(wrap, groups[i]);
            });
            buttons.forEach(function (b) {
                var on = b.getAttribute('data-id') === active;
                b.className = 'pf-chip' + (on ? ' is-on' : '');
                b.setAttribute('aria-pressed', on ? 'true' : 'false');
            });
        }

        buttons.forEach(function (b) {
            b.addEventListener('click', function () { paint(b.getAttribute('data-id')); });
        });
        paint('all');

        return el('section', { id: 'work', class: 'pf-section pf-work' }, wrap);
    }

    function contact(d) {
        return el('section', { id: 'contact', class: 'pf-section pf-contact' },
            el('div', { class: 'pf-wrap pf-contact-in' },
                el('span', { class: 'pf-eyebrow', text: d.eyebrow }),
                el('h2', {},
                    d.title.line1,
                    el('br'),
                    d.title.line2Start + ' ',
                    el('em', { text: d.title.accent })
                ),
                el('p', { text: d.line }),
                el('div', { class: 'pf-contact-links' },
                    d.links.map(function (l) {
                        var attrs = {
                            class: 'pf-clink' + (/wa\.me/i.test(l.href) ? ' pf-clink--wa' : ''),
                            href: l.href
                        };
                        if (/^https?:/i.test(l.href)) { attrs.target = '_blank'; attrs.rel = 'noreferrer'; }
                        return el('a', attrs,
                            el('small', { text: l.label }),
                            el('b', { dir: 'ltr', text: l.value })
                        );
                    })
                )
            )
        );
    }

    var THEME_VARS = {
        bg: '--pf-bg', bg2: '--pf-bg-2', surface: '--pf-surface',
        burg: '--pf-burg', burg2: '--pf-burg-2', burg3: '--pf-burg-3',
        panel2: '--pf-panel-2', panel3: '--pf-panel-3', glow: '--pf-glow',
        gold: '--pf-gold', ink: '--pf-ink', soft: '--pf-soft',
        muted: '--pf-muted', line: '--pf-line'
    };
    var THEME_RGB = { bg: 1, burg: 1, gold: 1, ink: 1, glow: 1 };

    function hexToRgb(hex) {
        var h = String(hex || '').trim().replace(/^#/, '');
        if (h.length === 3) h = h.charAt(0) + h.charAt(0) + h.charAt(1) + h.charAt(1) + h.charAt(2) + h.charAt(2);
        if (!/^[0-9a-fA-F]{6}$/.test(h)) return null;
        return parseInt(h.slice(0, 2), 16) + ', ' + parseInt(h.slice(2, 4), 16) + ', ' + parseInt(h.slice(4, 6), 16);
    }

    function applyTheme(t) {
        if (!t) return;
        var root = document.documentElement;
        Object.keys(THEME_VARS).forEach(function (k) {
            var v = t[k];
            if (!v) return;
            root.style.setProperty(THEME_VARS[k], v);
            if (THEME_RGB[k]) {
                var rgb = hexToRgb(v);
                if (rgb) root.style.setProperty(THEME_VARS[k] + '-rgb', rgb);
            }
        });
    }

    function render(d) {
        applyTheme(d.theme);
        var page = el('div', { class: 'pf-page', dir: 'rtl', lang: 'ar' },
            header(d.header),
            el('main', { id: 'top' },
                hero(d.hero),
                about(d.about),
                services(d.services),
                work(d.work),
                contact(d.contact)
            ),
            el('footer', { class: 'pf-foot' },
                el('div', { class: 'pf-wrap pf-foot-in' },
                    el('span', { text: d.footer.name }),
                    el('span', { class: 'pf-foot-en', dir: 'ltr', text: d.footer.latin })
                )
            )
        );
        var root = document.getElementById('root');
        root.textContent = '';
        root.appendChild(page);
    }

    fetch('content.json', { cache: 'no-store' })
        .then(function (r) {
            if (!r.ok) throw new Error('content.json: HTTP ' + r.status);
            return r.json();
        })
        .then(render)
        .catch(function (err) {
            console.error(err);
            document.getElementById('root').textContent = 'تعذّر تحميل محتوى الموقع (content.json).';
        });
})();
