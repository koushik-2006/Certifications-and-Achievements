/**
 * Certifications & Achievements — Main Interactive Logic
 * Handles:
 *  - Theme toggle (light/dark) with localStorage persistence
 *  - Mobile navigation drawer
 *  - Home page stats, category counts, featured grid, and timeline
 *  - Subpage live search, category/filter chips, sort, grid/list view
 *  - Interactive Lightbox Modal (with Esc & arrow-key navigation)
 *  - Global Ctrl+K quick-search palette across all 4 sections
 *  - One-click Credential ID copy with toast feedback
 */

(function () {
  'use strict';

  const DATA = window.PORTFOLIO_DATA;
  if (!DATA) return;

  const BODY = document.body;
  const ROOT = BODY.dataset.root || '.'; // '.' on index.html, '..' on pages/*.html
  const PAGE = BODY.dataset.page || 'home';

  const CATEGORY_META = {
    certifications: {
      label: 'Certification',
      plural: 'Certifications',
      badgeClass: 'badge-cert',
      dotClass: 'cert',
      pagePath: 'pages/certifications.html'
    },
    internships: {
      label: 'Internship',
      plural: 'Internships',
      badgeClass: 'badge-intern',
      dotClass: 'intern',
      pagePath: 'pages/internships.html'
    },
    workshops: {
      label: 'Workshop',
      plural: 'Workshops',
      badgeClass: 'badge-workshop',
      dotClass: 'workshop',
      pagePath: 'pages/workshops.html'
    },
    hackathons: {
      label: 'Hackathon',
      plural: 'Hackathons',
      badgeClass: 'badge-hack',
      dotClass: 'hack',
      pagePath: 'pages/hackathons.html'
    }
  };

  /* ------------------------------------------------------------------------
     Inline SVG Icon Helpers
     ------------------------------------------------------------------------ */
  const ICONS = {
    search:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
    close:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
    sun:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
    moon:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>',
    copy:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>',
    external:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>',
    eye:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>',
    chevronLeft:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>',
    chevronRight:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>',
    calendar:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>',
    mapPin:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>',
    users:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    clock:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
    folderOpen:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2"/></svg>'
  };

  /* ------------------------------------------------------------------------
     Utility Helpers
     ------------------------------------------------------------------------ */
  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function resolvePath(relPath) {
    if (!relPath) return '';
    if (/^(https?:|mailto:|data:)/i.test(relPath)) return relPath;
    return `${ROOT}/${relPath}`.replace(/\/+/g, '/');
  }

  function allItemsWithType() {
    return [
      ...DATA.certifications.map((item) => ({ ...item, _type: 'certifications' })),
      ...DATA.internships.map((item) => ({ ...item, _type: 'internships' })),
      ...DATA.workshops.map((item) => ({ ...item, _type: 'workshops' })),
      ...DATA.hackathons.map((item) => ({ ...item, _type: 'hackathons' }))
    ];
  }

  function placementBadgeClass(placement) {
    const p = (placement || '').toLowerCase();
    if (p.includes('winner') || p.includes('champion') || p.includes('1st')) return 'badge-gold';
    if (p.includes('finalist') || p.includes('shortlisted') || p.includes('excellence') || p.includes('2nd')) return 'badge-silver';
    return 'badge-hack';
  }

  function showToast(message) {
    let toast = document.getElementById('toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'toast';
      toast.className = 'toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove('show'), 2200);
  }

  async function copyToClipboard(text, label = 'Copied to clipboard') {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      showToast(label);
    } catch {
      showToast('Could not copy automatically');
    }
  }

  function safeDateValue(dateStr) {
    const ts = Date.parse(dateStr || '');
    return Number.isNaN(ts) ? 0 : ts;
  }

  /* ------------------------------------------------------------------------
     Theme Handling
     ------------------------------------------------------------------------ */
  function initTheme() {
    const saved = localStorage.getItem('portfolio-theme');
    const prefersDark =
      window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches;
    const theme = saved || (prefersDark ? 'dark' : 'light');
    applyTheme(theme);

    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const current =
          document.documentElement.getAttribute('data-theme') === 'dark'
            ? 'dark'
            : 'light';
        const next = current === 'dark' ? 'light' : 'dark';
        localStorage.setItem('portfolio-theme', next);
        applyTheme(next);
      });
    });
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.innerHTML = theme === 'dark' ? ICONS.sun : ICONS.moon;
      btn.setAttribute(
        'aria-label',
        theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
      );
      btn.setAttribute(
        'title',
        theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
      );
    });
  }

  /* ------------------------------------------------------------------------
     Mobile Nav Drawer
     ------------------------------------------------------------------------ */
  function initMobileNav() {
    const toggle = document.querySelector('[data-mobile-toggle]');
    const drawer = document.getElementById('mobile-nav');
    if (!toggle || !drawer) return;

    toggle.addEventListener('click', () => {
      const open = drawer.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        drawer.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ------------------------------------------------------------------------
     Profile Hydration (Shared)
     ------------------------------------------------------------------------ */
  function hydrateProfile() {
    const p = DATA.profile;
    document.querySelectorAll('[data-profile="ownerName"]').forEach((el) => {
      el.textContent = p.ownerName;
    });
    document.querySelectorAll('[data-profile="initials"]').forEach((el) => {
      el.textContent = p.initials;
    });
    document.querySelectorAll('[data-profile="role"]').forEach((el) => {
      el.textContent = p.role;
    });
    document.querySelectorAll('[data-profile="bio"]').forEach((el) => {
      el.textContent = p.bio;
    });
    document.querySelectorAll('[data-profile="location"]').forEach((el) => {
      el.textContent = p.location;
    });
    document.querySelectorAll('[data-profile="education"]').forEach((el) => {
      el.textContent = p.education;
    });
    document.querySelectorAll('[data-profile="lastUpdated"]').forEach((el) => {
      el.textContent = p.lastUpdated;
    });
    document.querySelectorAll('[data-profile="email"]').forEach((el) => {
      el.textContent = p.email || '';
    });
    document.querySelectorAll('[data-profile="phone"]').forEach((el) => {
      el.textContent = p.phone || '';
    });
    document.querySelectorAll('[data-copy-profile]').forEach((btn) => {
      const key = btn.dataset.copyProfile;
      const val = p[key];
      if (!val) {
        btn.style.display = 'none';
        return;
      }
      btn.addEventListener('click', () =>
        copyToClipboard(val, `${key === 'email' ? 'Email' : 'Phone number'} copied!`)
      );
    });
    let visibleLinks = 0;
    document.querySelectorAll('[data-profile-link]').forEach((el) => {
      const key = el.dataset.profileLink;
      const href = p.links && p.links[key] ? String(p.links[key]).trim() : '';
      if (href && href !== '#') {
        el.setAttribute('href', href);
        el.style.display = '';
        visibleLinks += 1;
      } else {
        el.style.display = 'none';
      }
    });
    document.querySelectorAll('.profile-links').forEach((wrap) => {
      if (visibleLinks === 0) wrap.style.display = 'none';
    });

    const banner = document.getElementById('template-banner');
    if (banner && !p.isSampleData) {
      banner.style.display = 'none';
    }
  }

  /* ------------------------------------------------------------------------
     Lightbox Modal (Shared Across All Pages)
     ------------------------------------------------------------------------ */
  let modalItems = [];
  let modalIndex = 0;
  let modalSlideIndex = 0;
  let lastFocusedEl = null;

  function getItemGallery(item) {
    if (Array.isArray(item.gallery) && item.gallery.length) {
      return item.gallery.map((g) =>
        typeof g === 'string' ? { src: g, label: '' } : { src: g.src, label: g.label || '' }
      );
    }
    return item.image ? [{ src: item.image, label: '' }] : [];
  }

  function ensureLightboxModal() {
    let backdrop = document.getElementById('lightbox-modal');
    if (backdrop) return backdrop;

    backdrop = document.createElement('div');
    backdrop.id = 'lightbox-modal';
    backdrop.className = 'modal-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-labelledby', 'lightbox-title');
    backdrop.innerHTML = `
      <div class="modal-dialog">
        <div class="modal-media">
          <button type="button" class="modal-nav-btn prev" id="lb-prev" aria-label="Previous item">${ICONS.chevronLeft}</button>
          <img id="lb-img" src="" alt="" />
          <button type="button" class="modal-nav-btn next" id="lb-next" aria-label="Next item">${ICONS.chevronRight}</button>
          <div id="lb-gallery-bar" class="lb-gallery-bar" hidden>
            <span id="lb-slide-caption" class="lb-slide-caption"></span>
            <div id="lb-thumbs" class="lb-thumbs" role="group" aria-label="Gallery slides"></div>
          </div>
        </div>
        <div class="modal-details">
          <div class="modal-header-row">
            <span id="lb-badge" class="badge"></span>
            <button type="button" class="modal-close" id="lb-close" aria-label="Close preview">${ICONS.close}</button>
          </div>
          <div>
            <h2 id="lightbox-title" class="modal-title"></h2>
            <p id="lb-issuer" class="modal-issuer"></p>
          </div>
          <p id="lb-desc" class="card-desc"></p>
          <ul id="lb-highlights" class="card-highlights" hidden></ul>
          <div id="lb-meta" class="modal-meta-list"></div>
          <div id="lb-tags" class="tag-list"></div>
          <div id="lb-actions" class="modal-actions"></div>
        </div>
      </div>
    `;
    document.body.appendChild(backdrop);

    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeLightbox();
    });
    backdrop.querySelector('#lb-close').addEventListener('click', closeLightbox);
    backdrop.querySelector('#lb-prev').addEventListener('click', () => stepLightbox(-1));
    backdrop.querySelector('#lb-next').addEventListener('click', () => stepLightbox(1));

    return backdrop;
  }

  function openLightbox(items, index) {
    if (!items || !items.length) return;
    modalItems = items;
    modalIndex = Math.max(0, Math.min(index, items.length - 1));
    modalSlideIndex = 0;
    lastFocusedEl = document.activeElement;

    const backdrop = ensureLightboxModal();
    renderLightboxItem();
    backdrop.classList.add('open');
    BODY.classList.add('modal-open');
    backdrop.querySelector('#lb-close').focus();
  }

  function closeLightbox() {
    const backdrop = document.getElementById('lightbox-modal');
    if (!backdrop) return;
    backdrop.classList.remove('open');
    BODY.classList.remove('modal-open');
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  }

  function stepLightbox(delta) {
    const item = modalItems[modalIndex];
    if (!item) return;
    const gallery = getItemGallery(item);
    if (gallery.length > 1) {
      const nextSlide = modalSlideIndex + delta;
      if (nextSlide >= 0 && nextSlide < gallery.length) {
        modalSlideIndex = nextSlide;
        renderLightboxSlide(item, gallery);
        return;
      }
      if (modalItems.length < 2) {
        modalSlideIndex = (nextSlide + gallery.length) % gallery.length;
        renderLightboxSlide(item, gallery);
        return;
      }
    }
    if (modalItems.length < 2) return;
    modalIndex = (modalIndex + delta + modalItems.length) % modalItems.length;
    const newItem = modalItems[modalIndex];
    const newGallery = getItemGallery(newItem);
    modalSlideIndex = delta < 0 ? Math.max(0, newGallery.length - 1) : 0;
    renderLightboxItem();
  }

  function renderLightboxSlide(item, gallery) {
    const slide = gallery[modalSlideIndex] || gallery[0];
    if (!slide) return;
    const imgEl = document.getElementById('lb-img');
    imgEl.src = resolvePath(slide.src);
    imgEl.alt = slide.label ? `${item.title} — ${slide.label}` : `${item.title} preview`;

    const bar = document.getElementById('lb-gallery-bar');
    const caption = document.getElementById('lb-slide-caption');
    const thumbs = document.getElementById('lb-thumbs');
    if (gallery.length > 1) {
      bar.hidden = false;
      caption.textContent = slide.label
        ? `${modalSlideIndex + 1} / ${gallery.length} · ${slide.label}`
        : `${modalSlideIndex + 1} / ${gallery.length}`;
      thumbs.innerHTML = gallery
        .map(
          (g, idx) =>
            `<button type="button" class="lb-thumb${idx === modalSlideIndex ? ' active' : ''}" data-slide-idx="${idx}" aria-label="${escapeHtml(g.label || `Slide ${idx + 1}`)}"><img src="${escapeHtml(resolvePath(g.src))}" alt="" /></button>`
        )
        .join('');
      thumbs.querySelectorAll('[data-slide-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          modalSlideIndex = Number(btn.dataset.slideIdx);
          renderLightboxSlide(item, gallery);
        });
      });
    } else {
      bar.hidden = true;
      caption.textContent = '';
      thumbs.innerHTML = '';
    }
  }

  function renderLightboxItem() {
    const item = modalItems[modalIndex];
    if (!item) return;
    const type = item._type || PAGE;
    const metaInfo = CATEGORY_META[type] || CATEGORY_META.certifications;
    const gallery = getItemGallery(item);
    if (modalSlideIndex >= gallery.length) modalSlideIndex = 0;
    renderLightboxSlide(item, gallery);

    const prevBtn = document.getElementById('lb-prev');
    const nextBtn = document.getElementById('lb-next');
    const showNav = modalItems.length > 1 || gallery.length > 1;
    prevBtn.style.display = showNav ? 'grid' : 'none';
    nextBtn.style.display = showNav ? 'grid' : 'none';

    const badge = document.getElementById('lb-badge');
    badge.className = `badge ${metaInfo.badgeClass}`;
    badge.textContent =
      item.placementLabel || item.category || item.type || item.format || metaInfo.label;

    document.getElementById('lightbox-title').textContent = item.title;
    document.getElementById('lb-issuer').textContent = item.issuer;
    document.getElementById('lb-desc').textContent = item.description || '';

    const hlEl = document.getElementById('lb-highlights');
    if (Array.isArray(item.highlights) && item.highlights.length) {
      hlEl.hidden = false;
      hlEl.innerHTML = item.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('');
    } else {
      hlEl.hidden = true;
      hlEl.innerHTML = '';
    }

    const rows = [];
    if (item.displayDate || item.date) {
      rows.push(['Date', item.displayDate || item.date]);
    }
    if (item.duration) rows.push(['Duration', item.duration]);
    if (item.mode) rows.push(['Mode', item.mode]);
    if (item.location) rows.push(['Location', item.location]);
    if (item.projectName) rows.push(['Project', item.projectName]);
    if (item.teamSize) rows.push(['Team', item.teamSize]);
    if (item.credentialId) rows.push(['Credential ID', item.credentialId]);

    const metaWrap = document.getElementById('lb-meta');
    metaWrap.innerHTML = rows
      .map(
        ([k, v]) => `
        <div class="modal-meta-row">
          <span class="modal-meta-label">${escapeHtml(k)}</span>
          <span class="modal-meta-val">${escapeHtml(v)}</span>
        </div>`
      )
      .join('');

    const tagsWrap = document.getElementById('lb-tags');
    tagsWrap.innerHTML = (item.skills || [])
      .map((s) => `<span class="tag">${escapeHtml(s)}</span>`)
      .join('');

    const actions = [];
    if (item.credentialId) {
      actions.push(
        `<button type="button" class="btn btn-secondary btn-sm" data-copy-id="${escapeHtml(
          item.credentialId
        )}">${ICONS.copy}<span>Copy ID</span></button>`
      );
    }
    if (item.verifyUrl) {
      actions.push(
        `<a class="btn btn-primary btn-sm" href="${escapeHtml(
          item.verifyUrl
        )}" target="_blank" rel="noopener noreferrer">${ICONS.external}<span>Verify Link</span></a>`
      );
    }
    if (item.repoUrl) {
      actions.push(
        `<a class="btn btn-secondary btn-sm" href="${escapeHtml(
          item.repoUrl
        )}" target="_blank" rel="noopener noreferrer">${ICONS.external}<span>Source Repo</span></a>`
      );
    }
    if (item.demoUrl) {
      actions.push(
        `<a class="btn btn-secondary btn-sm" href="${escapeHtml(
          item.demoUrl
        )}" target="_blank" rel="noopener noreferrer">${ICONS.external}<span>Live Demo</span></a>`
      );
    }

    const actionsWrap = document.getElementById('lb-actions');
    actionsWrap.innerHTML = actions.join('');
    actionsWrap.querySelectorAll('[data-copy-id]').forEach((btn) => {
      btn.addEventListener('click', () =>
        copyToClipboard(btn.dataset.copyId, 'Credential ID copied!')
      );
    });
  }

  /* ------------------------------------------------------------------------
     Global Quick Search Palette (Ctrl+K / '/')
     ------------------------------------------------------------------------ */
  function ensureSearchPalette() {
    let backdrop = document.getElementById('cmd-modal');
    if (backdrop) return backdrop;

    backdrop = document.createElement('div');
    backdrop.id = 'cmd-modal';
    backdrop.className = 'modal-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-label', 'Quick search');
    backdrop.innerHTML = `
      <div class="cmd-dialog">
        <div class="cmd-input-wrap">
          ${ICONS.search}
          <input id="cmd-input" class="cmd-input" type="search" placeholder="Search certificates, internships, workshops, hackathons…" autocomplete="off" />
          <button type="button" class="modal-close" id="cmd-close" aria-label="Close search">${ICONS.close}</button>
        </div>
        <div id="cmd-results" class="cmd-results"></div>
        <div class="cmd-footer">
          <span>Type a title, issuer, skill, or credential ID</span>
          <span>ESC to close</span>
        </div>
      </div>
    `;
    document.body.appendChild(backdrop);

    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeSearchPalette();
    });
    backdrop.querySelector('#cmd-close').addEventListener('click', closeSearchPalette);
    backdrop.querySelector('#cmd-input').addEventListener('input', (e) => {
      renderSearchResults(e.target.value);
    });

    return backdrop;
  }

  function openSearchPalette() {
    const backdrop = ensureSearchPalette();
    const input = backdrop.querySelector('#cmd-input');
    input.value = '';
    renderSearchResults('');
    backdrop.classList.add('open');
    BODY.classList.add('modal-open');
    setTimeout(() => input.focus(), 10);
  }

  function closeSearchPalette() {
    const backdrop = document.getElementById('cmd-modal');
    if (!backdrop) return;
    backdrop.classList.remove('open');
    BODY.classList.remove('modal-open');
  }

  function renderSearchResults(query) {
    const resultsEl = document.getElementById('cmd-results');
    if (!resultsEl) return;
    const q = query.trim().toLowerCase();
    const pool = allItemsWithType().sort(
      (a, b) => safeDateValue(b.date) - safeDateValue(a.date)
    );

    const matches = q
      ? pool.filter((item) => {
          const haystack = [
            item.title,
            item.issuer,
            item.category,
            item.type,
            item.format,
            item.placement,
            item.projectName,
            item.credentialId,
            ...(item.skills || [])
          ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();
          return haystack.includes(q);
        })
      : pool.slice(0, 8);

    if (!matches.length) {
      resultsEl.innerHTML = `<div class="cmd-empty">No results found for “${escapeHtml(
        query
      )}”.</div>`;
      return;
    }

    resultsEl.innerHTML = matches
      .map((item) => {
        const meta = CATEGORY_META[item._type];
        const target = `${resolvePath(meta.pagePath)}?q=${encodeURIComponent(
          item.title
        )}`;
        return `
          <a class="cmd-item" href="${escapeHtml(target)}">
            <div class="cmd-item-info">
              <div class="cmd-item-title">${escapeHtml(item.title)}</div>
              <div class="cmd-item-sub">${escapeHtml(item.issuer)} · ${escapeHtml(
          item.displayDate || item.duration || item.date
        )}</div>
            </div>
            <span class="badge ${meta.badgeClass}">${escapeHtml(meta.label)}</span>
          </a>`;
      })
      .join('');
  }

  function initGlobalShortcuts() {
    document.querySelectorAll('[data-open-search]').forEach((btn) => {
      btn.addEventListener('click', openSearchPalette);
    });

    document.addEventListener('keydown', (e) => {
      const cmdOpen = document
        .getElementById('cmd-modal')
        ?.classList.contains('open');
      const lbOpen = document
        .getElementById('lightbox-modal')
        ?.classList.contains('open');

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (cmdOpen) closeSearchPalette();
        else openSearchPalette();
        return;
      }

      if (e.key === 'Escape') {
        if (cmdOpen) closeSearchPalette();
        else if (lbOpen) closeLightbox();
        return;
      }

      if (lbOpen && e.key === 'ArrowLeft') {
        stepLightbox(-1);
        return;
      }
      if (lbOpen && e.key === 'ArrowRight') {
        stepLightbox(1);
        return;
      }

      const tag = (document.activeElement?.tagName || '').toLowerCase();
      if (
        e.key === '/' &&
        !cmdOpen &&
        !lbOpen &&
        tag !== 'input' &&
        tag !== 'textarea' &&
        tag !== 'select'
      ) {
        e.preventDefault();
        openSearchPalette();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Card Renderer
     ------------------------------------------------------------------------ */
  function createCardMarkup(item, index, type) {
    const meta = CATEGORY_META[type] || CATEGORY_META.certifications;
    let mediaBadge = '';
    if (type === 'hackathons' && item.placementLabel) {
      mediaBadge = `<span class="badge ${placementBadgeClass(
        item.placement
      )} card-media-badge">${escapeHtml(item.placementLabel)}</span>`;
    } else if (type === 'certifications' && item.category) {
      mediaBadge = `<span class="badge ${meta.badgeClass} card-media-badge">${escapeHtml(
        item.category
      )}</span>`;
    } else if (type === 'internships' && item.type) {
      mediaBadge = `<span class="badge ${meta.badgeClass} card-media-badge">${escapeHtml(
        item.type
      )}</span>`;
    } else if (type === 'workshops' && item.format) {
      mediaBadge = `<span class="badge ${meta.badgeClass} card-media-badge">${escapeHtml(
        item.format
      )}</span>`;
    }

    const details = [];
    if (item.duration) {
      details.push(`<span>${ICONS.clock}${escapeHtml(item.duration)}</span>`);
    }
    if (item.mode || item.location) {
      const loc = [item.mode, item.location].filter(Boolean).join(' · ');
      details.push(`<span>${ICONS.mapPin}${escapeHtml(loc)}</span>`);
    }
    if (item.teamSize) {
      details.push(`<span>${ICONS.users}${escapeHtml(item.teamSize)}</span>`);
    }

    const highlightsMarkup =
      Array.isArray(item.highlights) && item.highlights.length
        ? `<ul class="card-highlights">${item.highlights
            .map((h) => `<li>${escapeHtml(h)}</li>`)
            .join('')}</ul>`
        : '';

    const idMarkup = item.credentialId
      ? `<div class="credential-id-row">
          <span class="credential-id-text" title="${escapeHtml(
            item.credentialId
          )}">ID: ${escapeHtml(item.credentialId)}</span>
          <button type="button" class="copy-btn" data-copy="${escapeHtml(
            item.credentialId
          )}" aria-label="Copy credential ID ${escapeHtml(item.credentialId)}">
            ${ICONS.copy}<span>Copy</span>
          </button>
        </div>`
      : '';

    const footerLinks = [];
    if (item.verifyUrl) {
      footerLinks.push(
        `<a class="text-link" href="${escapeHtml(
          item.verifyUrl
        )}" target="_blank" rel="noopener noreferrer">Verify ${ICONS.external}</a>`
      );
    }
    if (item.repoUrl) {
      footerLinks.push(
        `<a class="text-link" href="${escapeHtml(
          item.repoUrl
        )}" target="_blank" rel="noopener noreferrer">Repo ${ICONS.external}</a>`
      );
    }
    if (item.demoUrl) {
      footerLinks.push(
        `<a class="text-link" href="${escapeHtml(
          item.demoUrl
        )}" target="_blank" rel="noopener noreferrer">Demo ${ICONS.external}</a>`
      );
    }

    const galleryCount = Array.isArray(item.gallery) ? item.gallery.length : 0;
    const galleryBadge =
      galleryCount > 1
        ? `<span class="card-gallery-count">${galleryCount} slides</span>`
        : '';

    return `
      <article class="card">
        <div class="card-media" role="button" tabindex="0" data-preview-index="${index}" aria-label="Preview ${escapeHtml(
      item.title
    )}">
          ${mediaBadge}
          ${galleryBadge}
          <img src="${escapeHtml(resolvePath(item.image))}" alt="${escapeHtml(
      item.title
    )} preview" loading="lazy" />
          <div class="card-media-overlay">${ICONS.eye}<span>${
      galleryCount > 1 ? `View Deck (${galleryCount})` : 'Preview Certificate'
    }</span></div>
        </div>
        <div class="card-content-wrap">
          <div class="card-body">
            <div class="card-meta-row">
              <span class="card-issuer">${escapeHtml(item.issuer)}</span>
              <span class="card-date">${escapeHtml(
                item.displayDate || item.date
              )}</span>
            </div>
            <h3 class="card-title">${escapeHtml(item.title)}</h3>
            ${
              item.projectName
                ? `<div class="card-date" style="color:var(--text-secondary);font-family:var(--font-sans);font-weight:600;">Project: ${escapeHtml(
                    item.projectName
                  )}</div>`
                : ''
            }
            <p class="card-desc">${escapeHtml(item.description)}</p>
            ${
              details.length
                ? `<div class="card-meta-details">${details.join('')}</div>`
                : ''
            }
            ${highlightsMarkup}
            ${idMarkup}
            <div class="tag-list">
              ${(item.skills || [])
                .map((s) => `<span class="tag">${escapeHtml(s)}</span>`)
                .join('')}
            </div>
          </div>
          <div class="card-footer">
            <button type="button" class="text-link" data-preview-index="${index}">
              ${ICONS.eye}<span>Preview</span>
            </button>
            <div class="card-footer-links">${footerLinks.join('')}</div>
          </div>
        </div>
      </article>
    `;
  }

  function bindCardEvents(container, items) {
    container.querySelectorAll('[data-preview-index]').forEach((el) => {
      const handler = () => {
        const idx = Number(el.dataset.previewIndex);
        openLightbox(items, idx);
      };
      el.addEventListener('click', handler);
      if (el.getAttribute('role') === 'button') {
        el.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handler();
          }
        });
      }
    });

    container.querySelectorAll('[data-copy]').forEach((btn) => {
      btn.addEventListener('click', () =>
        copyToClipboard(btn.dataset.copy, 'Credential ID copied!')
      );
    });
  }

  /* ------------------------------------------------------------------------
     Home Page Renderer
     ------------------------------------------------------------------------ */
  function initHomePage() {
    const counts = {
      certifications: DATA.certifications.length,
      internships: DATA.internships.length,
      workshops: DATA.workshops.length,
      hackathons: DATA.hackathons.length
    };
    const total =
      counts.certifications +
      counts.internships +
      counts.workshops +
      counts.hackathons;

    const setVal = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = String(val);
    };
    setVal('stat-total', total);
    setVal('stat-cert', counts.certifications);
    setVal('stat-intern', counts.internships);
    setVal('stat-workshop', counts.workshops);
    setVal('stat-hack', counts.hackathons);

    setVal('cat-count-cert', `${counts.certifications} items`);
    setVal('cat-count-intern', `${counts.internships} items`);
    setVal('cat-count-workshop', `${counts.workshops} items`);
    setVal('cat-count-hack', `${counts.hackathons} items`);

    // Top Issuers & Organizations Explorer (dynamic counts from DATA)
    const issuerWrap = document.getElementById('issuer-chips');
    if (issuerWrap) {
      const issuerBuckets = [
        { label: 'Infosys Springboard', match: 'infosys', page: 'pages/certifications.html', query: 'Infosys Springboard' },
        { label: 'Oracle University', match: 'oracle', page: 'pages/certifications.html', query: 'Oracle University' },
        { label: 'AWS Training & Certification', match: 'aws', page: 'pages/certifications.html', query: 'AWS' },
        { label: 'NPTEL · IIT', match: 'nptel', page: 'pages/certifications.html', query: 'NPTEL' },
        { label: 'Cisco NetAcad', match: 'cisco', page: 'pages/certifications.html', query: 'Cisco' },
        { label: 'HackerRank', match: 'hackerrank', page: 'pages/certifications.html', query: 'HackerRank' },
        { label: 'Simplilearn', match: 'simplilearn', page: 'pages/certifications.html', query: 'Simplilearn' },
        { label: 'Pega · SmartBridge', match: 'pega', page: 'pages/internships.html', query: 'Pega' },
        { label: 'BCG X · Forage', match: 'forage', page: 'pages/internships.html', query: 'Forage' },
        { label: 'Unstop Events', match: 'unstop', page: 'pages/hackathons.html', query: 'Unstop' },
        { label: 'Code Galatta', match: 'code galatta', page: 'pages/hackathons.html', query: 'Code Galatta' }
      ];
      const all = allItemsWithType();
      const chips = issuerBuckets
        .map((b) => {
          const count = all.filter((i) =>
            (i.issuer || '').toLowerCase().includes(b.match)
          ).length;
          return { ...b, count };
        })
        .filter((b) => b.count > 0)
        .sort((a, b) => b.count - a.count);

      issuerWrap.innerHTML = chips
        .map(
          (b) =>
            `<a class="issuer-chip" href="${escapeHtml(
              `${resolvePath(b.page)}?q=${encodeURIComponent(b.query)}`
            )}"><span>${escapeHtml(b.label)}</span><span class="issuer-count">${
              b.count
            }</span></a>`
        )
        .join('');
    }

    // Featured Grid
    const featuredWrap = document.getElementById('featured-grid');
    if (featuredWrap) {
      const featured = allItemsWithType()
        .filter((i) => i.featured)
        .sort((a, b) => safeDateValue(b.date) - safeDateValue(a.date));
      featuredWrap.innerHTML = featured
        .map((item, idx) => createCardMarkup(item, idx, item._type))
        .join('');
      bindCardEvents(featuredWrap, featured);
    }

    // Timeline
    const timelineWrap = document.getElementById('timeline-list');
    const filterWrap = document.getElementById('timeline-filters');
    if (timelineWrap) {
      let activeFilter = 'all';

      const renderTimeline = () => {
        let items = allItemsWithType().sort(
          (a, b) => safeDateValue(b.date) - safeDateValue(a.date)
        );
        if (activeFilter !== 'all') {
          items = items.filter((i) => i._type === activeFilter);
        }
        const visible = items.slice(0, 8);

        timelineWrap.innerHTML = visible
          .map((item, idx) => {
            const meta = CATEGORY_META[item._type];
            return `
              <article class="timeline-item">
                <span class="timeline-dot ${meta.dotClass}" aria-hidden="true"></span>
                <div class="timeline-main">
                  <div class="timeline-meta">
                    <span class="badge ${meta.badgeClass}">${escapeHtml(
              meta.label
            )}</span>
                    <span class="card-date">${escapeHtml(
                      item.displayDate || item.duration || item.date
                    )}</span>
                  </div>
                  <h3 class="timeline-title">${escapeHtml(item.title)}</h3>
                  <p class="timeline-sub">${escapeHtml(item.issuer)}${
              item.placementLabel ? ` · ${escapeHtml(item.placementLabel)}` : ''
            }</p>
                </div>
                <div class="timeline-actions">
                  <button type="button" class="btn btn-secondary btn-sm" data-timeline-preview="${idx}">
                    ${ICONS.eye}<span>Preview</span>
                  </button>
                  <a class="btn btn-ghost btn-sm" href="${escapeHtml(
                    resolvePath(meta.pagePath)
                  )}">Section</a>
                </div>
              </article>
            `;
          })
          .join('');

        timelineWrap
          .querySelectorAll('[data-timeline-preview]')
          .forEach((btn) => {
            btn.addEventListener('click', () =>
              openLightbox(visible, Number(btn.dataset.timelinePreview))
            );
          });
      };

      if (filterWrap) {
        filterWrap.querySelectorAll('[data-tl-filter]').forEach((chip) => {
          chip.addEventListener('click', () => {
            activeFilter = chip.dataset.tlFilter;
            filterWrap
              .querySelectorAll('[data-tl-filter]')
              .forEach((c) => c.classList.toggle('active', c === chip));
            renderTimeline();
          });
        });
      }

      renderTimeline();
    }
  }

  /* ------------------------------------------------------------------------
     Subpage Collection Controller (Search, Filter Chips, Sort, Grid/List)
     ------------------------------------------------------------------------ */
  function initCollectionPage(type, filterField) {
    const rawItems = (DATA[type] || []).map((item) => ({ ...item, _type: type }));
    const grid = document.getElementById('items-grid');
    const searchInput = document.getElementById('search-input');
    const searchClear = document.getElementById('search-clear');
    const sortSelect = document.getElementById('sort-select');
    const chipsWrap = document.getElementById('filter-chips');
    const resultCount = document.getElementById('result-count');
    const viewButtons = document.querySelectorAll('[data-view-mode]');

    if (!grid) return;

    // Pre-populate search from ?q= URL param (used by Ctrl+K palette)
    const params = new URLSearchParams(window.location.search);
    let state = {
      query: params.get('q') || '',
      filter: 'All',
      sort: 'newest',
      view: localStorage.getItem('portfolio-view') || 'grid'
    };

    if (searchInput && state.query) {
      searchInput.value = state.query;
    }

    // Build dynamic filter chips from data values
    const uniqueValues = [
      'All',
      ...Array.from(
        new Set(rawItems.map((item) => item[filterField]).filter(Boolean))
      )
    ];

    if (chipsWrap) {
      chipsWrap.innerHTML = uniqueValues
        .map(
          (val) =>
            `<button type="button" class="chip${
              val === state.filter ? ' active' : ''
            }" data-filter="${escapeHtml(val)}">${escapeHtml(val)}</button>`
        )
        .join('');

      chipsWrap.querySelectorAll('[data-filter]').forEach((chip) => {
        chip.addEventListener('click', () => {
          state.filter = chip.dataset.filter;
          chipsWrap
            .querySelectorAll('[data-filter]')
            .forEach((c) => c.classList.toggle('active', c === chip));
          render();
        });
      });
    }

    function applyView(mode) {
      state.view = mode;
      localStorage.setItem('portfolio-view', mode);
      grid.classList.toggle('list-view', mode === 'list');
      viewButtons.forEach((btn) =>
        btn.classList.toggle('active', btn.dataset.viewMode === mode)
      );
    }

    viewButtons.forEach((btn) => {
      btn.addEventListener('click', () => applyView(btn.dataset.viewMode));
    });
    applyView(state.view);

    if (searchInput) {
      searchInput.addEventListener('input', () => {
        state.query = searchInput.value;
        render();
      });
    }

    if (searchClear && searchInput) {
      searchClear.addEventListener('click', () => {
        state.query = '';
        searchInput.value = '';
        searchInput.focus();
        render();
      });
    }

    if (sortSelect) {
      sortSelect.addEventListener('change', () => {
        state.sort = sortSelect.value;
        render();
      });
    }

    function getFilteredItems() {
      const q = state.query.trim().toLowerCase();
      let list = rawItems.filter((item) => {
        if (state.filter !== 'All' && item[filterField] !== state.filter) {
          return false;
        }
        if (!q) return true;
        const haystack = [
          item.title,
          item.issuer,
          item.category,
          item.type,
          item.format,
          item.mode,
          item.location,
          item.placement,
          item.placementLabel,
          item.projectName,
          item.credentialId,
          item.description,
          ...(item.skills || []),
          ...(item.highlights || [])
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return haystack.includes(q);
      });

      list = [...list];
      switch (state.sort) {
        case 'oldest':
          list.sort((a, b) => safeDateValue(a.date) - safeDateValue(b.date));
          break;
        case 'title':
          list.sort((a, b) => a.title.localeCompare(b.title));
          break;
        case 'issuer':
          list.sort((a, b) => a.issuer.localeCompare(b.issuer));
          break;
        case 'newest':
        default:
          list.sort((a, b) => safeDateValue(b.date) - safeDateValue(a.date));
          break;
      }
      return list;
    }

    function render() {
      if (searchClear) {
        searchClear.classList.toggle('visible', state.query.trim().length > 0);
      }

      const items = getFilteredItems();

      if (resultCount) {
        resultCount.textContent = `Showing ${items.length} of ${rawItems.length}`;
      }

      if (!items.length) {
        grid.innerHTML = `
          <div class="empty-state">
            ${ICONS.folderOpen}
            <h3>No matching entries</h3>
            <p>Try clearing your search query or switching to a different filter.</p>
            <button type="button" class="btn btn-secondary btn-sm" id="reset-filters-btn">Reset Filters</button>
          </div>
        `;
        const resetBtn = document.getElementById('reset-filters-btn');
        if (resetBtn) {
          resetBtn.addEventListener('click', () => {
            state.query = '';
            state.filter = 'All';
            if (searchInput) searchInput.value = '';
            if (chipsWrap) {
              chipsWrap
                .querySelectorAll('[data-filter]')
                .forEach((c) =>
                  c.classList.toggle('active', c.dataset.filter === 'All')
                );
            }
            render();
          });
        }
        return;
      }

      grid.innerHTML = items
        .map((item, idx) => createCardMarkup(item, idx, type))
        .join('');
      bindCardEvents(grid, items);
    }

    render();
  }

  /* ------------------------------------------------------------------------
     Scroll-to-Top Floating Button
     ------------------------------------------------------------------------ */
  function initScrollTop() {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'scroll-top-btn';
    btn.setAttribute('aria-label', 'Back to top');
    btn.setAttribute('title', 'Back to top');
    btn.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m18 15-6-6-6 6"/></svg>';
    document.body.appendChild(btn);

    const toggle = () => btn.classList.toggle('visible', window.scrollY > 420);
    window.addEventListener('scroll', toggle, { passive: true });
    btn.addEventListener('click', () =>
      window.scrollTo({ top: 0, behavior: 'smooth' })
    );
    toggle();
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initMobileNav();
    hydrateProfile();
    initGlobalShortcuts();
    initScrollTop();

    if (PAGE === 'home') {
      initHomePage();
    } else if (PAGE === 'certifications') {
      initCollectionPage('certifications', 'category');
    } else if (PAGE === 'internships') {
      initCollectionPage('internships', 'type');
    } else if (PAGE === 'workshops') {
      initCollectionPage('workshops', 'format');
    } else if (PAGE === 'hackathons') {
      initCollectionPage('hackathons', 'placement');
    }
  });
})();
