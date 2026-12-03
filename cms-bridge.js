(() => {
  const esc = (str) =>
    String(str ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');

  const safeHref = (url) => {
    const val = String(url || '').trim();
    if (!val) return '';
    if (val.startsWith('#') || val.startsWith('/') || val.startsWith('mailto:') || val.startsWith('https://') || val.startsWith('http://')) {
      return val;
    }
    return '';
  };

  /* =========================================================================
     1. HIDDEN 5-SECOND SA LOGO PRESS-AND-HOLD GESTURE & CONFIGURABLE SHORTCUT
     ========================================================================= */
  let accessConfig = {
    saHoldDurationMs: 5000,
    keyboardShortcutEnabled: true,
    keyboardShortcut: 'Ctrl+Shift+A',
    directUrlPath: '/admin'
  };

  const getAdminUrl = () => {
    const raw = String(accessConfig.directUrlPath || '/admin').trim();
    return raw.startsWith('/') ? raw : '/admin';
  };

  const navigateToAdmin = () => {
    window.location.href = getAdminUrl();
  };

  function setupSaHoldGesture() {
    const trigger = document.getElementById('saHoldTrigger');
    if (!trigger) return;

    const saSpan = trigger.querySelector('.brand-stamp');
    const fill = trigger.querySelector('.sa-hold-ring__fill');

    let holdTimer = 0;
    let rafId = 0;
    let isHolding = false;
    let suppressNextClick = false;
    let activePointerId = null;
    let startX = 0;
    let startY = 0;
    let holdStartedAt = 0;
    let holdDurationMs = 5000;

    const resetVisualRing = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (fill) {
        fill.style.transition = 'none';
        fill.style.strokeDashoffset = '132';
      }
    };

    const tickRing = () => {
      if (!isHolding) return;
      const elapsed = performance.now() - holdStartedAt;
      const progress = Math.max(0, Math.min(1, elapsed / holdDurationMs));
      if (fill) {
        fill.style.strokeDashoffset = String((132 * (1 - progress)).toFixed(2));
      }
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tickRing);
      }
    };

    const cancelHold = () => {
      if (holdTimer) {
        window.clearTimeout(holdTimer);
        holdTimer = 0;
      }
      if (activePointerId !== null && trigger.hasPointerCapture?.(activePointerId)) {
        try {
          trigger.releasePointerCapture(activePointerId);
        } catch {
          // ignore
        }
      }
      activePointerId = null;
      if (isHolding) {
        isHolding = false;
        trigger.classList.remove('is-holding');
        resetVisualRing();
      }
    };

    const completeHold = () => {
      if (!isHolding) return;
      isHolding = false;
      holdTimer = 0;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (fill) fill.style.strokeDashoffset = '0';
      suppressNextClick = true;
      trigger.classList.remove('is-holding');
      trigger.classList.add('is-hold-complete');
      window.setTimeout(() => {
        trigger.classList.remove('is-hold-complete');
        navigateToAdmin();
      }, 150);
    };

    const startHold = (clientX = 0, clientY = 0, pointerId = null) => {
      if (isHolding) return;
      holdDurationMs = Math.max(1500, Math.min(15000, Number(accessConfig.saHoldDurationMs) || 5000));
      trigger.style.setProperty('--sa-hold-ms', `${holdDurationMs}ms`);
      resetVisualRing();

      isHolding = true;
      suppressNextClick = false;
      activePointerId = pointerId;
      startX = clientX;
      startY = clientY;
      holdStartedAt = performance.now();

      if (pointerId !== null && trigger.setPointerCapture) {
        try {
          trigger.setPointerCapture(pointerId);
        } catch {
          // ignore
        }
      }

      trigger.classList.add('is-holding');
      rafId = window.requestAnimationFrame(tickRing);
      holdTimer = window.setTimeout(completeHold, holdDurationMs);
    };

    trigger.addEventListener('dragstart', (e) => {
      e.preventDefault();
    });
    if (saSpan) {
      saSpan.addEventListener('dragstart', (e) => {
        e.preventDefault();
      });
    }

    trigger.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      startHold(e.clientX, e.clientY, e.pointerId ?? null);
    });

    trigger.addEventListener('pointermove', (e) => {
      if (!isHolding) return;
      if (activePointerId !== null && e.pointerId !== undefined && e.pointerId !== activePointerId) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      const rect = trigger.getBoundingClientRect();
      const insideExpandedBox =
        e.clientX >= rect.left - 14 &&
        e.clientX <= rect.right + 14 &&
        e.clientY >= rect.top - 14 &&
        e.clientY <= rect.bottom + 14;
      if (!insideExpandedBox && dx * dx + dy * dy > 784) {
        cancelHold();
      }
    });

    trigger.addEventListener('pointerup', (e) => {
      if (activePointerId !== null && e.pointerId !== undefined && e.pointerId !== activePointerId) return;
      cancelHold();
    });
    trigger.addEventListener('pointercancel', cancelHold);
    trigger.addEventListener('lostpointercapture', cancelHold);
    trigger.addEventListener('blur', cancelHold);
    trigger.addEventListener('contextmenu', (e) => {
      if (isHolding) {
        e.preventDefault();
      }
    });

    // Keyboard accessibility: holding Enter or Space on the SA logo for 5s opens Admin auth
    trigger.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        if (e.repeat) {
          if (e.key === ' ') e.preventDefault();
          return;
        }
        startHold(0, 0, null);
      }
    });
    trigger.addEventListener('keyup', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        if (suppressNextClick) {
          e.preventDefault();
        }
        cancelHold();
      }
    });

    trigger.addEventListener('click', (e) => {
      if (suppressNextClick) {
        e.preventDefault();
        e.stopPropagation();
        suppressNextClick = false;
      }
    });

    // Configurable fallback shortcut (default Ctrl+Shift+A)
    window.addEventListener('keydown', (e) => {
      if (accessConfig.keyboardShortcutEnabled === false) return;
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const shortcut = String(accessConfig.keyboardShortcut || 'Ctrl+Shift+A').toLowerCase();
      const parts = shortcut.split('+').map((s) => s.trim());
      const keyName = parts[parts.length - 1];
      const wantsCtrl = parts.includes('ctrl') || parts.includes('cmd') || parts.includes('meta');
      const wantsShift = parts.includes('shift');
      const wantsAlt = parts.includes('alt');

      const hasCtrl = e.ctrlKey || e.metaKey;
      if (
        Boolean(wantsCtrl) === Boolean(hasCtrl) &&
        Boolean(wantsShift) === Boolean(e.shiftKey) &&
        Boolean(wantsAlt) === Boolean(e.altKey) &&
        e.key.toLowerCase() === keyName
      ) {
        e.preventDefault();
        navigateToAdmin();
      }
    });
  }

  /* =========================================================================
     2. TRANSLATION LOOKUP & ICON HELPERS
     ========================================================================= */
  function createTranslator(translations, activeLang) {
    return (entityType, entityId, fieldKey, fallback) => {
      if (!activeLang || activeLang === 'en' || !translations) return fallback;
      const key = `${entityType}:${entityId}:${fieldKey}`;
      const hit = translations[key];
      return typeof hit === 'string' && hit.trim() ? hit : fallback;
    };
  }

  function renderVectorSkillPaths(iconName) {
    switch (String(iconName || 'code')) {
      case 'globe':
        return '<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>';
      case 'cpu':
        return '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/>';
      case 'shield':
        return '<path d="M12 2l8 4v6c0 5-3.5 9-8 10-4.5-1-8-5-8-10V6l8-4z"/>';
      case 'lock':
        return '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>';
      case 'sparkles':
        return '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>';
      case 'network':
        return '<circle cx="5" cy="12" r="2.5"/><circle cx="19" cy="6" r="2.5"/><circle cx="19" cy="18" r="2.5"/><path d="M7.5 11l9-4M7.5 13l9 4"/>';
      case 'terminal':
        return '<path d="M4 17l6-6-6-6M12 19h8"/>';
      case 'layout':
        return '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 9h18M9 21V9"/>';
      case 'coffee':
        return '<path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><line x1="6" y1="2" x2="6" y2="4"/><line x1="10" y1="2" x2="10" y2="4"/><line x1="14" y1="2" x2="14" y2="4"/>';
      case 'palette':
        return '<circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/>';
      case 'zap':
        return '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>';
      case 'monitor':
        return '<rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>';
      case 'git-branch':
        return '<line x1="6" y1="3" x2="6" y2="15"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/>';
      case 'brain':
        return '<path d="M9.5 2a3.5 3.5 0 0 0-3.2 4.9A3.5 3.5 0 0 0 4 10.5a3.5 3.5 0 0 0 1.4 2.8A3.5 3.5 0 0 0 9.5 19c1.2 0 2-.5 2.5-1.2V4.5A2.5 2.5 0 0 0 9.5 2z"/><path d="M14.5 2a3.5 3.5 0 0 1 3.2 4.9A3.5 3.5 0 0 1 20 10.5a3.5 3.5 0 0 1-1.4 2.8A3.5 3.5 0 0 1 14.5 19c-1.2 0-2-.5-2.5-1.2V4.5A2.5 2.5 0 0 1 14.5 2z"/>';
      case 'wand':
        return '<path d="M15 4V2M15 16v-2M8 9h2M20 9h2M17.8 11.8 19 13M17.8 6.2 19 5M3 21l9-9M12.2 6.2 11 5"/>';
      case 'figma':
        return '<path d="M5 5.5A3.5 3.5 0 0 1 8.5 2H12v7H8.5A3.5 3.5 0 0 1 5 5.5z"/><path d="M12 2h3.5a3.5 3.5 0 1 1 0 7H12V2z"/><path d="M12 12.5a3.5 3.5 0 1 1 7 0 3.5 3.5 0 1 1-7 0z"/><path d="M5 19.5A3.5 3.5 0 0 1 8.5 16H12v3.5a3.5 3.5 0 1 1-7 0z"/><path d="M5 12.5A3.5 3.5 0 0 1 8.5 9H12v7H8.5A3.5 3.5 0 0 1 5 12.5z"/>';
      case 'database':
        return '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/>';
      case 'cloud':
        return '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>';
      case 'layers':
        return '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>';
      case 'server':
        return '<rect x="2" y="2" width="20" height="8" rx="2"/><rect x="2" y="14" width="20" height="8" rx="2"/><line x1="6" y1="6" x2="6.01" y2="6"/><line x1="6" y1="18" x2="6.01" y2="18"/>';
      case 'smartphone':
        return '<rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/>';
      case 'box':
        return '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>';
      case 'file-code':
        return '<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><path d="m10 13-2 2 2 2"/><path d="m14 17 2-2-2-2"/>';
      case 'bug':
        return '<rect x="8" y="6" width="8" height="14" rx="4"/><path d="m19 7-3 2"/><path d="m5 7 3 2"/><path d="m19 19-3-2"/><path d="m5 19 3-2"/><path d="M20 13h-4"/><path d="M4 13h4"/><path d="m10 4 1 2"/><path d="m14 4-1 2"/>';
      case 'gauge':
        return '<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>';
      case 'key':
        return '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/>';
      case 'bot':
        return '<path d="M12 8V4H8"/><rect x="4" y="8" width="16" height="12" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/>';
      case 'compass':
        return '<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>';
      case 'wrench':
        return '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>';
      case 'book-open':
        return '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>';
      case 'award':
        return '<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>';
      case 'eye':
        return '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>';
      case 'braces':
        return '<path d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5c0 1.1.9 2 2 2h1"/><path d="M16 21h1a2 2 0 0 0 2-2v-5c0-1.1.9-2 2-2a2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1"/>';
      case 'binary':
        return '<rect x="14" y="14" width="4" height="6" rx="2"/><rect x="6" y="4" width="4" height="6" rx="2"/><path d="M6 20h4"/><path d="M14 10h4"/><path d="M6 14h2v6"/><path d="M14 4h2v6"/>';
      case 'blocks':
        return '<rect x="14" y="3" width="7" height="7" rx="1"/><path d="M10 21V8a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5a1 1 0 0 0-1-1H3"/>';
      default:
        return '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>';
    }
  }

  function renderSkillIconSvg(iconName, iconUrl, iconFit, iconPosition) {
    if (safeHref(iconUrl)) {
      const fit = iconFit === 'cover' ? 'cover' : 'contain';
      const pos = String(iconPosition || 'center').replace(/[^a-zA-Z0-9 %.-]/g, '');
      return `<img class="skill-item__icon" src="${esc(safeHref(iconUrl))}" alt="" width="18" height="18" style="object-fit:${fit};object-position:${esc(pos)};border-radius:3px" />`;
    }
    return `<svg class="skill-item__icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${renderVectorSkillPaths(iconName)}</svg>`;
  }

  function renderCategoryHeaderIcon(iconName, iconUrl) {
    if (safeHref(iconUrl)) {
      return `<img class="skill-icon-ring__img" src="${esc(safeHref(iconUrl))}" alt="" width="28" height="28" />`;
    }
    return `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${renderVectorSkillPaths(iconName)}</svg>`;
  }

  function renderSocialSvg(platform) {
    const p = String(platform || '').toLowerCase();
    if (p.includes('github')) {
      return '<svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/></svg>';
    }
    if (p.includes('linkedin')) {
      return '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/></svg>';
    }
    if (p.includes('youtube')) {
      return '<svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>';
    }
    if (p.includes('mail') || p.includes('email')) {
      return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>';
    }
    return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>';
  }

  /* =========================================================================
     3. APPLY THEME, TYPOGRAPHY, ANIMATIONS, SEO
     ========================================================================= */
  function applyTypographyAndAppearance(typography = {}, appearance = {}) {
    const root = document.documentElement;

    // Register uploaded custom fonts first
    const customFonts = Array.isArray(typography.customFonts) ? typography.customFonts : [];
    let fontStyleEl = document.getElementById('cmsCustomFontsStyle');
    if (customFonts.length) {
      if (!fontStyleEl) {
        fontStyleEl = document.createElement('style');
        fontStyleEl.id = 'cmsCustomFontsStyle';
        document.head.appendChild(fontStyleEl);
      }
      fontStyleEl.textContent = customFonts
        .filter((f) => f && f.name && safeHref(f.url))
        .map(
          (f) =>
            `@font-face { font-family: "${String(f.name).replaceAll('"', '')}"; src: url("${safeHref(f.url)}"); font-display: swap; }`
        )
        .join('\n');
    } else if (fontStyleEl) {
      fontStyleEl.remove();
    }

    // Load Google Font families dynamically when non-default presets are active
    const presetFonts = ['Oswald', 'Plus Jakarta Sans', 'Space Grotesk', 'Inter', 'Sora', 'DM Sans', 'Syne', 'IBM Plex Sans', 'JetBrains Mono', 'Manrope', 'Caveat'];
    const wanted = [typography.headingFont, typography.bodyFont, typography.handFont].filter(
      (name) => name && presetFonts.includes(name)
    );
    if (wanted.length) {
      let gfLink = document.getElementById('cmsDynamicGoogleFonts');
      if (!gfLink) {
        gfLink = document.createElement('link');
        gfLink.id = 'cmsDynamicGoogleFonts';
        gfLink.rel = 'stylesheet';
        document.head.appendChild(gfLink);
      }
      const query = [...new Set(wanted)]
        .map((f) => `family=${encodeURIComponent(f)}:wght@400;500;600;700;800`)
        .join('&');
      gfLink.href = `https://fonts.googleapis.com/css2?${query}&display=swap`;
    }

    if (typography.headingFont) {
      root.style.setProperty('--font-display', `'${typography.headingFont}', Impact, sans-serif`);
    }
    if (typography.bodyFont) {
      root.style.setProperty('--font-body', `'${typography.bodyFont}', system-ui, -apple-system, sans-serif`);
    }
    if (typography.handFont) {
      root.style.setProperty('--font-hand', `'${typography.handFont}', cursive`);
    }

    if (typography.baseFontSizePx) {
      document.body.style.fontSize = `${Number(typography.baseFontSizePx)}px`;
    }
    if (typography.lineHeight) {
      document.body.style.lineHeight = String(typography.lineHeight);
    }
    if (typeof typography.letterSpacingEm === 'number') {
      root.style.setProperty('--cms-letter-spacing', `${typography.letterSpacingEm}em`);
    }

    // Appearance tokens
    if (appearance.lightBg) root.style.setProperty('--arctic', appearance.lightBg);
    if (appearance.crimsonPrimary) root.style.setProperty('--red', appearance.crimsonPrimary);
    if (appearance.cardRadiusPx) root.style.setProperty('--radius-md', `${Number(appearance.cardRadiusPx)}px`);
    if (appearance.sectionSpacingPx) root.style.setProperty('--section-py', `${Number(appearance.sectionSpacingPx)}px`);

    const header = document.querySelector('.site-header');
    if (header && appearance.navBlur === false) {
      header.style.backdropFilter = 'none';
    } else if (header) {
      header.style.backdropFilter = '';
    }

    // Dynamic typography CSS rules
    let typoCss = document.getElementById('cmsDynamicTypographyCss');
    if (!typoCss) {
      typoCss = document.createElement('style');
      typoCss.id = 'cmsDynamicTypographyCss';
      document.head.appendChild(typoCss);
    }
    typoCss.textContent = `
      h1, h2, h3, .section-heading, .hero-title {
        ${typography.headingWeight ? `font-weight: ${Number(typography.headingWeight)};` : ''}
        ${typeof typography.letterSpacingEm === 'number' ? `letter-spacing: ${typography.letterSpacingEm}em;` : ''}
      }
      body {
        ${typography.bodyWeight ? `font-weight: ${Number(typography.bodyWeight)};` : ''}
        ${typography.bodyColor ? `color: ${typography.bodyColor};` : ''}
        ${typography.textAlign ? `text-align: ${typography.textAlign};` : ''}
      }
      @media (max-width: 768px) {
        body {
          font-size: ${Math.round((Number(typography.baseFontSizePx) || 16) * (Number(typography.mobileScale) || 0.94))}px;
        }
      }
    `;
  }

  function applyAnimations(animations = {}) {
    const html = document.documentElement;
    if (animations.loaderEnabled === false) {
      html.classList.add('kt-skip');
      const loader = document.getElementById('kt-loader');
      if (loader) {
        loader.hidden = true;
        loader.classList.add('is-done');
      }
    }

    if (animations.scrollReveal === false) {
      html.classList.add('cms-no-anim');
      document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-visible'));
    } else {
      html.classList.remove('cms-no-anim');
    }

    const doodles = document.querySelector('.ambient-doodles');
    if (doodles) {
      doodles.style.display = animations.characterMotion === false ? 'none' : '';
    }

    if (window.__SA_FX__ && typeof window.__SA_FX__.setSettings === 'function') {
      window.__SA_FX__.setSettings(animations);
    }
    if (window.__SA_SPATIAL__ && typeof window.__SA_SPATIAL__.setEnabled === 'function') {
      window.__SA_SPATIAL__.setEnabled(animations.spatialZoom !== false);
    }
    if (window.__SA_VISUALS__ && typeof window.__SA_VISUALS__.setSettings === 'function') {
      window.__SA_VISUALS__.setSettings(animations);
    }
    if (window.__SA_SKILL_CONSTELLATION__) {
      if (typeof window.__SA_SKILL_CONSTELLATION__.setSettings === 'function') {
        window.__SA_SKILL_CONSTELLATION__.setSettings(animations);
      } else if (typeof window.__SA_SKILL_CONSTELLATION__.setMotionEnabled === 'function') {
        window.__SA_SKILL_CONSTELLATION__.setMotionEnabled(animations.characterMotion !== false);
      }
    }

    if (window.__SA_JOURNEY3D__ && typeof window.__SA_JOURNEY3D__.setSettings === 'function') {
      window.__SA_JOURNEY3D__.setSettings(animations);
    } else {
      window.__SA_PENDING_JOURNEY__ = {
        ...(window.__SA_PENDING_JOURNEY__ || {}),
        settings: animations
      };
    }
  }

  function applySeo(seo = {}) {
    if (seo.siteTitle) {
      document.title = seo.siteTitle;
    }
    const setMeta = (selector, attr, val) => {
      if (!val) return;
      let el = document.querySelector(selector);
      if (!el) {
        el = document.createElement('meta');
        if (selector.includes('property=')) {
          el.setAttribute('property', selector.match(/property="([^"]+)"/)?.[1] || '');
        } else {
          el.setAttribute('name', selector.match(/name="([^"]+)"/)?.[1] || '');
        }
        document.head.appendChild(el);
      }
      el.setAttribute(attr, val);
    };
    setMeta('meta[name="description"]', 'content', seo.metaDescription);
    setMeta('meta[property="og:title"]', 'content', seo.ogTitle || seo.siteTitle);
    setMeta('meta[property="og:description"]', 'content', seo.ogDescription || seo.metaDescription);
    if (seo.ogImage) setMeta('meta[property="og:image"]', 'content', seo.ogImage);

    if (seo.robotsIndex === false) {
      setMeta('meta[name="robots"]', 'content', 'noindex, nofollow');
    } else {
      setMeta('meta[name="robots"]', 'content', 'index, follow');
    }

    if (seo.canonicalUrl) {
      let canonical = document.querySelector('link[rel="canonical"]');
      if (!canonical) {
        canonical = document.createElement('link');
        canonical.rel = 'canonical';
        document.head.appendChild(canonical);
      }
      canonical.href = seo.canonicalUrl;
    }
  }

  /* =========================================================================
     4. RENDER RICH PROJECT MODAL & HASH ROUTING (#project/<slug>)
     ========================================================================= */
  function openCmsProjectModal(project, triggerEl = null, fullName = 'Sarthak Ambulkar') {
    const modalApi = window.__SA_MODAL__;
    if (!modalApi || !project) return;

    const techStack = Array.isArray(project.techStack) ? project.techStack : [];
    const objectives = Array.isArray(project.objectives) ? project.objectives : [];
    const features = Array.isArray(project.features) ? project.features : [];
    const gallery = Array.isArray(project.gallery) ? project.gallery : [];

    const galleryHtml = gallery.length
      ? `<div class="project-modal-gallery">
          ${gallery
            .map(
              (img) => `
            <figure>
              <img src="${esc(safeHref(img.image_url) || img.image_url)}" alt="${esc(img.alt_text || project.title)}" loading="lazy" />
              ${img.caption ? `<figcaption>${esc(img.caption)}</figcaption>` : ''}
            </figure>`
            )
            .join('')}
        </div>`
      : '';

    const coverHtml = safeHref(project.cover_image)
      ? `<div style="margin-bottom:14px;border-radius:10px;overflow:hidden;border:1px solid var(--light-grey);background:#151515">
          <img src="${esc(safeHref(project.cover_image))}" alt="${esc(project.cover_alt || project.title)}" style="width:100%;max-height:240px;object-fit:cover" />
        </div>`
      : '';

    const detailHtml = `
      ${coverHtml}
      <p style="font-size:0.76rem;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:var(--muted);margin-bottom:4px">${esc(project.category || 'Project')}</p>
      ${techStack.length ? `<p style="font-weight:700;color:var(--red);margin-bottom:10px">${techStack.map(esc).join(' &middot; ')}</p>` : ''}
      <p style="margin-bottom:14px;color:var(--dark-grey)">${esc(project.full_desc || project.short_desc)}</p>
      ${
        objectives.length
          ? `<div style="margin-bottom:12px">
              <strong style="font-size:0.86rem;text-transform:uppercase;letter-spacing:0.05em">Objectives</strong>
              <ul class="modal-notes" style="margin-top:6px">${objectives.map((o) => `<li>${esc(o)}</li>`).join('')}</ul>
            </div>`
          : ''
      }
      ${
        features.length
          ? `<div style="margin-bottom:12px">
              <strong style="font-size:0.86rem;text-transform:uppercase;letter-spacing:0.05em">Key Features</strong>
              <ul class="modal-notes" style="margin-top:6px">${features.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
            </div>`
          : ''
      }
      ${
        project.challenges || project.solutions || project.outcomes
          ? `<div class="demo-box">
              <h4>Architecture &amp; Engineering Notes</h4>
              ${project.challenges ? `<p style="font-size:0.9rem;margin-bottom:8px"><strong>Challenge:</strong> ${esc(project.challenges)}</p>` : ''}
              ${project.solutions ? `<p style="font-size:0.9rem;margin-bottom:8px"><strong>Solution:</strong> ${esc(project.solutions)}</p>` : ''}
              ${project.outcomes ? `<p style="font-size:0.9rem"><strong>Outcome:</strong> ${esc(project.outcomes)}</p>` : ''}
            </div>`
          : ''
      }
      ${galleryHtml}
      <div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin-top:8px">
        ${
          safeHref(project.live_url) && project.live_url !== '#home'
            ? `<a class="btn btn-primary" href="${esc(safeHref(project.live_url))}" target="_blank" rel="noopener noreferrer">Launch Live Project &rarr;</a>`
            : ''
        }
        ${
          safeHref(project.github_url)
            ? `<a class="btn ${safeHref(project.live_url) && project.live_url !== '#home' ? 'btn-paper' : 'btn-primary'}" href="${esc(safeHref(project.github_url))}" target="_blank" rel="noopener noreferrer">View Source on GitHub &rarr;</a>`
            : ''
        }
        <button type="button" class="btn btn-paper" id="cmsProjectModalDismiss">Close Preview</button>
      </div>
    `;

    modalApi.open(`${project.title} — ${fullName}`, detailHtml, triggerEl);
    const body = modalApi.getBody();
    const closeBtn = body && body.querySelector('#cmsProjectModalDismiss');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        modalApi.close();
        if (window.location.hash.startsWith('#project/')) {
          history.replaceState(null, '', '#projects');
        }
      });
    }
  }

  /* =========================================================================
     5. HYDRATE ENTIRE PORTFOLIO FROM /api/public/content
     ========================================================================= */
  function hydratePortfolio(data) {
    if (!data || !data.settings) return;
    window.__SA_CMS_DATA__ = data;

    const settings = data.settings || {};
    const profile = settings.profile || {};
    const contact = settings.contact || {};
    const typography = settings.typography || {};
    const appearance = settings.appearance || {};
    const animations = settings.animations || {};
    const seo = settings.seo || {};
    const navigation = settings.navigation || {};
    const t = createTranslator(data.translations, data.activeLang);

    applyTypographyAndAppearance(typography, appearance);
    applyAnimations(animations);
    applySeo(seo);

    // 5a. Preview Banner
    const existingBanner = document.getElementById('cmsPreviewBanner');
    if (existingBanner) existingBanner.remove();
    if (data.isPreview) {
      const banner = document.createElement('div');
      banner.id = 'cmsPreviewBanner';
      banner.className = 'cms-preview-banner';
      banner.innerHTML = `
        <span>Draft Preview Active</span>
        <a href="/">Exit Preview</a>
        <a href="${esc(getAdminUrl())}">Back to Admin</a>
      `;
      document.body.appendChild(banner);
    }

    // 5b. Navigation Bar, Language Switcher & Footer Tagline
    const navItems = Array.isArray(navigation.items) ? [...navigation.items] : [];
    navItems.sort((a, b) => Number(a.order ?? 0) - Number(b.order ?? 0));
    const visibleNav = navItems.filter((i) => i.visible !== false);

    const navListEl = document.querySelector('.nav-links');
    const mobileListEl = document.querySelector('.mobile-drawer__list');
    if (navListEl && visibleNav.length) {
      navListEl.innerHTML = visibleNav
        .map(
          (item, idx) =>
            `<li><a class="nav-link${idx === 0 ? ' is-active' : ''}" href="${esc(safeHref(item.href) || '#home')}">${esc(
              t('page', item.id, 'nav_label', item.label)
            )}</a></li>`
        )
        .join('');
    }
    if (mobileListEl && visibleNav.length) {
      mobileListEl.innerHTML = visibleNav
        .map(
          (item, idx) =>
            `<li><a class="mobile-drawer__link${idx === 0 ? ' is-active' : ''}" href="${esc(safeHref(item.href) || '#home')}">${esc(
              t('page', item.id, 'nav_label', item.label)
            )}</a></li>`
        )
        .join('');
    }

    const headerCta = document.querySelector('.nav-actions .btn-primary');
    const mobileCta = document.querySelector('.mobile-drawer__cta');
    if (navigation.ctaLabel) {
      const ctaHref = safeHref(navigation.ctaHref) || '#contact';
      if (headerCta) {
        headerCta.innerHTML = `${esc(navigation.ctaLabel)} <span aria-hidden="true">&rarr;</span>`;
        headerCta.setAttribute('href', ctaHref);
      }
      if (mobileCta) {
        mobileCta.innerHTML = `${esc(navigation.ctaLabel)} <span aria-hidden="true">&rarr;</span>`;
        mobileCta.setAttribute('href', ctaHref);
      }
    }

    const footerTagline = document.querySelector('.footer-tagline');
    if (footerTagline && navigation.footerTagline) {
      const parts = String(navigation.footerTagline)
        .split('•')
        .map((s) => s.trim())
        .filter(Boolean);
      footerTagline.innerHTML =
        parts.length > 1
          ? parts.map((p) => esc(p)).join(' <span>&bull;</span> ')
          : esc(navigation.footerTagline);
    }

    // Language switcher (renders only if >1 active language and setting enabled)
    const navActions = document.querySelector('.nav-actions');
    const oldLangSel = document.getElementById('cmsLangSelect');
    if (oldLangSel) oldLangSel.remove();
    const langs = Array.isArray(data.languages) ? data.languages : [];
    if (navActions && langs.length > 1 && appearance.showLanguageSwitcher !== false) {
      const select = document.createElement('select');
      select.id = 'cmsLangSelect';
      select.className = 'cms-lang-select';
      select.setAttribute('aria-label', 'Select portfolio language');
      select.innerHTML = langs
        .map(
          (l) =>
            `<option value="${esc(l.code)}"${l.code === data.activeLang ? ' selected' : ''}>${esc(
              l.native_name || l.name || l.code.toUpperCase()
            )}</option>`
        )
        .join('');
      select.addEventListener('change', (e) => {
        const nextLang = e.target.value;
        try {
          localStorage.setItem('sa_portfolio_lang', nextLang);
        } catch {
          // ignore
        }
        const url = new URL(window.location.href);
        url.searchParams.set('lang', nextLang);
        window.location.href = url.toString();
      });
      navActions.insertBefore(select, navActions.firstChild);
    }

    // 5c. Hero & Identity
    const fullName = t('profile', 'main', 'fullName', profile.fullName || 'Sarthak Ambulkar');
    const saTriggerEl = document.getElementById('saHoldTrigger');
    const stampEl = document.querySelector('#saHoldTrigger .brand-stamp');
    const brandNameEl = document.querySelector('#saHoldTrigger .brand-name');
    if (stampEl && profile.initials) stampEl.textContent = profile.initials;
    if (brandNameEl) brandNameEl.textContent = fullName;

    if (saTriggerEl) {
      const existingAvatar = saTriggerEl.querySelector('.nav-profile-avatar');
      const navImgSrc = safeHref(profile.heroImage);
      if (profile.showNavAvatar && navImgSrc) {
        const avatarImg = existingAvatar || document.createElement('img');
        avatarImg.className = 'nav-profile-avatar';
        avatarImg.src = navImgSrc;
        avatarImg.alt = profile.heroImageAlt || fullName;
        avatarImg.style.objectPosition = profile.heroImagePosition || 'center center';
        if (!existingAvatar && brandNameEl) {
          saTriggerEl.insertBefore(avatarImg, brandNameEl);
        }
      } else if (existingAvatar) {
        existingAvatar.remove();
      }
    }

    const footerCopyrightP = document.querySelector('.footer-inner p:first-child');
    if (footerCopyrightP) {
      const yr = new Date().getFullYear();
      footerCopyrightP.innerHTML = `&copy; <span id="currentYear">${yr}</span> ${esc(fullName)}. All rights reserved.`;
    }

    const heroTitleEl = document.querySelector('#home .hero-title');
    const headlineText = t('profile', 'main', 'headline', profile.headline || '');
    if (heroTitleEl && headlineText) {
      const lines = headlineText
        .split(/(?<=\.)\s+/)
        .map((s) => s.trim())
        .filter(Boolean);
      if (lines.length >= 2) {
        const lastLine = lines.pop();
        heroTitleEl.innerHTML = `${lines.map((l) => `${esc(l)}<br />`).join('')}
          <span class="hero-title__impact">
            ${esc(lastLine)}
            <svg class="brush-underline" viewBox="0 0 360 18" fill="none" preserveAspectRatio="none" aria-hidden="true">
              <path d="M4 12C95 5 245 4 356 11" stroke="#ED171F" stroke-width="5.5" stroke-linecap="round" />
            </svg>
          </span>`;
      } else {
        heroTitleEl.innerHTML = `<span class="hero-title__impact">${esc(headlineText)}
          <svg class="brush-underline" viewBox="0 0 360 18" fill="none" preserveAspectRatio="none" aria-hidden="true">
            <path d="M4 12C95 5 245 4 356 11" stroke="#ED171F" stroke-width="5.5" stroke-linecap="round" />
          </svg>
        </span>`;
      }
    }

    if (Array.isArray(profile.roleRotation) && profile.roleRotation.length) {
      window.__SA_ROLES__ = profile.roleRotation;
      const roleText = document.getElementById('typingRole');
      if (roleText) roleText.textContent = profile.roleRotation[0];
    }

    const heroIntroEl = document.querySelector('#home .hero-intro');
    if (heroIntroEl) {
      heroIntroEl.textContent = t('profile', 'main', 'heroIntro', profile.heroIntro || heroIntroEl.textContent);
    }

    const heroImgEl = document.querySelector('#home .hero-frame__img');
    if (heroImgEl) {
      const heroSrc = safeHref(profile.heroImage);
      if (heroSrc) {
        heroImgEl.src = heroSrc;
        heroImgEl.style.display = '';
        heroImgEl.style.objectPosition = profile.heroImagePosition || '';
        if (profile.heroImageAlt) heroImgEl.alt = profile.heroImageAlt;
        heroImgEl.parentElement?.classList.remove('is-broken');
      } else if (profile.heroImage === '') {
        heroImgEl.style.display = 'none';
        heroImgEl.parentElement?.classList.add('is-broken');
      }
    }

    const heroStickerEl = document.querySelector('#home .hero-note-sticker');
    if (heroStickerEl && profile.heroSticker) {
      heroStickerEl.textContent = profile.heroSticker;
    }

    // Marquee Ribbon (moving line div) from Profile Interests
    const marqueeTrack = document.getElementById('marqueeTrack');
    if (marqueeTrack && Array.isArray(profile.interests)) {
      const cleanItems = profile.interests.map((s) => String(s || '').trim()).filter(Boolean);
      if (cleanItems.length) {
        const paddedItems = [];
        const minGroupItems = 6;
        while (paddedItems.length < Math.max(cleanItems.length, minGroupItems)) {
          paddedItems.push(...cleanItems);
          if (cleanItems.length >= minGroupItems) break;
        }
        const markup = paddedItems
          .map((item) => `<span>${esc(item)}</span><em aria-hidden="true">&#10022;</em>`)
          .join('');
        marqueeTrack.innerHTML = `
          <div class="marquee-group">${markup}</div>
          <div class="marquee-group" aria-hidden="true">${markup}</div>
        `;
      }
    }

    // 5d. About Section, Polaroid, Metrics & Pillars
    const polaroidImg = document.querySelector('.polaroid-photo img');
    if (polaroidImg) {
      const syncEverywhere = profile.syncProfileImageEverywhere !== false;
      const effectiveSrc = syncEverywhere
        ? safeHref(profile.heroImage) || safeHref(profile.polaroidImage)
        : safeHref(profile.polaroidImage) || safeHref(profile.heroImage);
      if (effectiveSrc) {
        polaroidImg.src = effectiveSrc;
        polaroidImg.style.display = '';
        if (profile.heroImageAlt) polaroidImg.alt = profile.heroImageAlt;
        if (profile.heroImagePosition) {
          polaroidImg.style.objectPosition = profile.heroImagePosition;
        }
      } else if (profile.heroImage === '' && (!profile.polaroidImage || syncEverywhere)) {
        polaroidImg.style.display = 'none';
      }
    }
    const polaroidCap = document.querySelector('.polaroid-caption');
    if (polaroidCap && profile.polaroidCaption) {
      polaroidCap.textContent = profile.polaroidCaption;
    }

    const aboutHeadingEl = document.querySelector('#about .section-heading');
    if (aboutHeadingEl) {
      const titleText = t('profile', 'main', 'aboutTitle', profile.aboutTitle || 'About Me');
      const words = titleText.trim().split(/\s+/);
      if (words.length > 1) {
        const tail = words.pop();
        aboutHeadingEl.innerHTML = `${esc(words.join(' '))} <span class="text-red">${esc(tail)}</span>`;
      } else {
        aboutHeadingEl.textContent = titleText;
      }
    }

    const aboutQuoteEl = document.querySelector('#about .about-quote');
    if (aboutQuoteEl && profile.aboutQuote) {
      aboutQuoteEl.textContent = t('profile', 'main', 'aboutQuote', profile.aboutQuote);
    }

    const aboutCopyPs = [...document.querySelectorAll('#about .about-copy > p:not(.about-quote)')];
    if (aboutCopyPs[0]) {
      aboutCopyPs[0].textContent = t('profile', 'main', 'aboutBioPrimary', profile.aboutBioPrimary || aboutCopyPs[0].textContent);
    }
    if (aboutCopyPs[1]) {
      aboutCopyPs[1].textContent = t('profile', 'main', 'aboutBioSecondary', profile.aboutBioSecondary || aboutCopyPs[1].textContent);
    }

    const handwritingEl = document.querySelector('#about .about-handwriting');
    if (handwritingEl && profile.aboutHandwriting) {
      handwritingEl.textContent = profile.aboutHandwriting;
    }

    // Auto-synced metrics
    const metricVals = [...document.querySelectorAll('#about .about-metrics .metric-card__value')];
    if (metricVals[0] && typeof profile.languagesMetricCount === 'number') {
      metricVals[0].dataset.count = String(profile.languagesMetricCount);
      metricVals[0].textContent = String(profile.languagesMetricCount);
    }
    if (metricVals[1] && data.counts && typeof data.counts.publishedProjects === 'number') {
      metricVals[1].dataset.count = String(data.counts.publishedProjects);
      metricVals[1].textContent = String(data.counts.publishedProjects);
    }
    if (metricVals[2] && typeof profile.focusAreasMetricCount === 'number') {
      metricVals[2].dataset.count = String(profile.focusAreasMetricCount);
      metricVals[2].textContent = String(profile.focusAreasMetricCount);
    }

    // Mindset Pillars
    const pillarsGrid = document.querySelector('#about .pillars-grid');
    if (pillarsGrid && Array.isArray(profile.pillars) && profile.pillars.length) {
      pillarsGrid.innerHTML = profile.pillars
        .map(
          (pil, idx) => `
          <article class="pillar-card reveal is-visible">
            <span class="pillar-card__index">${esc(pil.index || String(idx + 1).padStart(2, '0'))}</span>
            <h3>${esc(pil.title)}</h3>
            <p>${esc(pil.description)}</p>
          </article>`
        )
        .join('');
    }

    // 5e. Projects Grid & Interactive Rich Project Case Study Modal
    const projects = Array.isArray(data.projects) ? data.projects : [];
    const projectsGrid = document.querySelector('#projects .projects-grid');
    const projectsPageMeta = (data.pages || []).find((p) => p.slug === 'projects');
    if (projectsPageMeta) {
      const pSub = document.querySelector('#projects .section-subtitle');
      if (pSub && projectsPageMeta.description) {
        pSub.textContent = t('page', 'projects', 'description', projectsPageMeta.description);
      }
    }

    if (projectsGrid) {
      projectsGrid.innerHTML = projects
        .map((p, idx) => {
          const title = t('project', p.slug, 'title', p.title);
          const shortDesc = t('project', p.slug, 'short_desc', p.short_desc);
          const stack = Array.isArray(p.techStack) ? p.techStack : [];
          const coverSrc = safeHref(p.cover_image) || '/assets/project-portfolio.svg';
          return `
            <article class="project-card reveal is-visible" data-slug="${esc(p.slug)}">
              <div class="project-card__thumb">
                <img src="${esc(coverSrc)}" alt="${esc(p.cover_alt || title)}" loading="lazy" />
              </div>
              <div class="project-card__body">
                <span class="project-card__kicker">Project ${String(idx + 1).padStart(2, '0')} &middot; ${esc(p.category || 'Build')}</span>
                <h3 class="project-card__title">${esc(title)}</h3>
                <p class="project-card__desc">${esc(shortDesc)}</p>
                <div class="project-card__stack" aria-label="Technologies used">
                  ${stack.map((tech) => `<span>${esc(tech)}</span>`).join('<span aria-hidden="true">&middot;</span>')}
                </div>
                <div class="project-card__actions">
                  <button type="button" class="btn btn-primary" data-cms-project="${esc(p.slug)}">
                    Live Demo <span aria-hidden="true">&rarr;</span>
                  </button>
                  ${
                    safeHref(p.live_url) && p.live_url !== '#home'
                      ? `<a class="btn btn-ghost-dark" href="${esc(safeHref(p.live_url))}" target="_blank" rel="noopener noreferrer">Visit Live</a>`
                      : safeHref(p.github_url)
                        ? `<a class="btn btn-ghost-dark" href="${esc(safeHref(p.github_url))}" target="_blank" rel="noopener noreferrer" aria-label="${esc(title)} on GitHub">GitHub</a>`
                        : ''
                  }
                </div>
              </div>
            </article>
          `;
        })
        .join('');

      // 3D tilt, glare, and touch states are managed via effects.js delegation
      projectsGrid.onclick = (e) => {
        const btn = e.target.closest('[data-cms-project]');
        if (!btn) return;
        const slug = btn.dataset.cmsProject;
        const found = projects.find((p) => p.slug === slug);
        if (!found) return;
        history.replaceState(null, '', `#project/${encodeURIComponent(found.slug)}`);
        openCmsProjectModal(found, btn, fullName);
      };
    }

    // Open deep-linked #project/<slug> if navigated directly
    if (window.location.hash.startsWith('#project/')) {
      const slug = decodeURIComponent(window.location.hash.slice('#project/'.length));
      const matched = projects.find((p) => p.slug === slug);
      if (matched) {
        openCmsProjectModal(matched, null, fullName);
      }
    }

    // 5f. Technical Skills Grid (Clean categorisation — ZERO proficiency percentages)
    const skillsGrid = document.querySelector('#skills .skills-grid');
    const categories = Array.isArray(data.skillCategories) ? data.skillCategories : [];
    const rawSkillsList = Array.isArray(data.skills) ? data.skills : [];
    const skillsList = data.isPreview ? rawSkillsList : rawSkillsList.filter((s) => s.status !== 'draft');
    if (skillsGrid && categories.length) {
      skillsGrid.innerHTML = categories
        .map((cat) => {
          const catSkills = skillsList.filter((s) => Number(s.category_id) === Number(cat.id));
          return `
            <article class="skill-category reveal is-visible">
              <div class="skill-category__header">
                <div class="skill-icon-ring" aria-hidden="true">${renderCategoryHeaderIcon(cat.icon_name, cat.icon_url)}</div>
                <div>
                  <h3 class="skill-category__title">${esc(cat.name)}</h3>
                  <p class="skill-category__sub">${esc(cat.subtitle || '')}</p>
                </div>
              </div>
              <div class="skill-items">
                ${
                  catSkills.length
                    ? catSkills
                        .map((sk) => {
                          const lvl = sk.level === 'learning' ? 'learning' : 'core';
                          const skName = t('skill', String(sk.id), 'name', sk.name);
                          const badgeLabel =
                            (sk.learning_status && String(sk.learning_status).trim()) ||
                            (sk.proficiency && String(sk.proficiency).trim()) ||
                            (lvl === 'learning' ? 'Learning' : 'Practicing');
                          return `
                          <div class="skill-item" data-level="${lvl}" title="${esc(sk.description || '')}">
                            <span class="skill-item__left">
                              ${renderSkillIconSvg(sk.icon_name, sk.icon_url, sk.icon_fit, sk.icon_position)}
                              ${esc(skName)}
                            </span>
                            <span class="skill-level skill-level--${lvl}">${esc(badgeLabel)}</span>
                          </div>`;
                        })
                        .join('')
                    : `<p style="font-size:0.86rem;color:var(--muted)">No skills assigned yet.</p>`
                }
              </div>
            </article>`;
        })
        .join('');

      const activeFilterBtn = document.querySelector('#skills .filter-tab.is-active');
      const activeFilter = activeFilterBtn?.dataset.filter || 'all';
      skillsGrid.querySelectorAll('.skill-item').forEach((skill) => {
        const show = activeFilter === 'all' || skill.dataset.level === activeFilter;
        skill.classList.toggle('is-hidden', !show);
      });

      if (window.__SA_SKILL_CONSTELLATION__) {
        window.__SA_SKILL_CONSTELLATION__.setData(categories, skillsList, projects, data.settings?.animations);
        window.__SA_SKILL_CONSTELLATION__.setFilter(activeFilter);
      }
    }

    // 5g. Ruled Journey Note + 3D Staircase Milestones
    const milestones = Array.isArray(data.milestones) ? data.milestones : [];
    const ruledNoteList = document.getElementById('ruledNoteList');
    if (ruledNoteList && milestones.length) {
      ruledNoteList.innerHTML = milestones
        .slice(0, 8)
        .map((m, idx) => {
          const mTitle = t('milestone', m.slug, 'title', m.title);
          const mDetail = t('milestone', m.slug, 'short_desc', m.short_desc || m.summary);
          return `
            <li class="ruled-note__item${idx === 0 ? ' is-revealed is-active' : ''}" data-step="${idx + 1}">
              <button type="button" class="ruled-note__step-btn">
                <span class="ruled-note__step-head">
                  <span class="ruled-note__step-num">STEP ${String(idx + 1).padStart(2, '0')}</span>
                  <span class="ruled-note__step-title">${esc(mTitle)}</span>
                </span>
                <span class="ruled-note__step-detail-wrap">
                  <span class="ruled-note__step-detail">${esc(mDetail)}</span>
                </span>
              </button>
            </li>`;
        })
        .join('');
      if (typeof window.__SA_REFRESH_RULED_NOTE__ === 'function') {
        window.__SA_REFRESH_RULED_NOTE__(true);
      }
    }

    const localizedMilestones = milestones.map((m) => ({
      ...m,
      title: t('milestone', m.slug, 'title', m.title),
      subtitle: t('milestone', m.slug, 'subtitle', m.subtitle),
      short_desc: t('milestone', m.slug, 'short_desc', m.short_desc),
      summary: t('milestone', m.slug, 'summary', m.summary),
      date_label: m.date_label || '',
      location: m.location || '',
      image_url: m.image_url || '',
      icon_name: m.icon_name || ''
    }));
    if (window.__SA_JOURNEY3D__ && typeof window.__SA_JOURNEY3D__.setMilestones === 'function') {
      window.__SA_JOURNEY3D__.setMilestones(localizedMilestones);
    } else {
      window.__SA_PENDING_JOURNEY__ = {
        ...(window.__SA_PENDING_JOURNEY__ || {}),
        milestones: localizedMilestones
      };
    }

    // 5h. Optional Credentials & Experience Showcase Section (when toggled visible in Pages Manager)
    const pages = Array.isArray(data.pages) ? data.pages : [];
    const isPageVisible = (p) => Boolean(p && (p.isVisible ?? p.is_visible) && (data.isPreview || p.status !== 'draft'));
    const credSlugs = ['experience', 'achievements', 'certifications'];
    const visibleCredPages = credSlugs
      .map((slug) => pages.find((p) => p.slug === slug))
      .filter((p) => isPageVisible(p))
      .sort((a, b) => Number(a.sort_order ?? 0) - Number(b.sort_order ?? 0));

    let credSec = document.getElementById('credentials');
    if (visibleCredPages.length > 0) {
      if (!credSec) {
        credSec = document.createElement('section');
        credSec.id = 'credentials';
        credSec.className = 'cms-credentials-section';
        const contactSec = document.getElementById('contact');
        const mainEl = document.getElementById('main-content');
        if (contactSec && mainEl) {
          mainEl.insertBefore(credSec, contactSec);
        }
      }

      const renderGroup = (page) => {
        const cards = [];
        if (page.slug === 'experience') {
          (data.experience || []).forEach((e) => {
            const imgSrc = safeHref(e.image_url);
            const extHref = safeHref(e.link_url);
            const resps = Array.isArray(e.responsibilities) ? e.responsibilities.filter(Boolean) : [];
            cards.push(`
              <article class="cms-cred-card">
                ${imgSrc ? `<div class="cms-cred-card__media"><img src="${esc(imgSrc)}" alt="${esc(e.organization || e.role)}" loading="lazy" /></div>` : ''}
                <span class="cms-cred-card__kicker">Experience${e.date_range ? ` · ${esc(e.date_range)}` : ''}</span>
                <h3 class="cms-cred-card__title">${esc(e.role)}</h3>
                <p class="cms-cred-card__meta">${esc(e.organization)}${e.location ? ` · ${esc(e.location)}` : ''}</p>
                ${e.description ? `<p class="cms-cred-card__desc">${esc(e.description)}</p>` : ''}
                ${
                  resps.length
                    ? `<ul class="cms-cred-list">${resps.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>`
                    : ''
                }
                ${
                  extHref
                    ? `<div class="cms-cred-card__actions"><a class="btn btn-paper cms-cred-btn" href="${esc(extHref)}" target="_blank" rel="noopener noreferrer">View Details</a></div>`
                    : ''
                }
              </article>`);
          });
        } else if (page.slug === 'achievements') {
          (data.achievements || []).forEach((a) => {
            const imgSrc = safeHref(a.image_url);
            const linkHref = safeHref(a.link_url);
            cards.push(`
              <article class="cms-cred-card">
                ${imgSrc ? `<div class="cms-cred-card__media"><img src="${esc(imgSrc)}" alt="${esc(a.title)}" loading="lazy" /></div>` : ''}
                <span class="cms-cred-card__kicker">${esc(a.category || 'Achievement')}${a.date_label ? ` · ${esc(a.date_label)}` : ''}</span>
                <h3 class="cms-cred-card__title">${esc(a.title)}</h3>
                ${a.issuer_or_event ? `<p class="cms-cred-card__meta">${esc(a.issuer_or_event)}</p>` : ''}
                ${a.description ? `<p class="cms-cred-card__desc">${esc(a.description)}</p>` : ''}
                ${
                  linkHref
                    ? `<div class="cms-cred-card__actions"><a class="btn btn-paper cms-cred-btn" href="${esc(linkHref)}" target="_blank" rel="noopener noreferrer">View Proof</a></div>`
                    : ''
                }
              </article>`);
          });
        } else if (page.slug === 'certifications') {
          (data.certifications || []).forEach((c) => {
            const mediaHref = safeHref(c.media_url);
            const verifyHref = safeHref(c.verify_url);
            cards.push(`
              <article class="cms-cred-card">
                <span class="cms-cred-card__kicker">Certification${c.issue_date ? ` · ${esc(c.issue_date)}` : ''}</span>
                <h3 class="cms-cred-card__title">${esc(c.name)}</h3>
                <p class="cms-cred-card__meta">${esc(c.organization || '')}${c.credential_id ? ` · ID: ${esc(c.credential_id)}` : ''}</p>
                ${c.description ? `<p class="cms-cred-card__desc">${esc(c.description)}</p>` : ''}
                ${
                  mediaHref || verifyHref
                    ? `<div class="cms-cred-card__actions">
                        ${mediaHref ? `<a class="btn btn-paper cms-cred-btn" href="${esc(mediaHref)}" target="_blank" rel="noopener noreferrer">View Document</a>` : ''}
                        ${verifyHref ? `<a class="btn btn-primary cms-cred-btn" href="${esc(verifyHref)}" target="_blank" rel="noopener noreferrer">Verify Credential</a>` : ''}
                      </div>`
                    : ''
                }
              </article>`);
          });
          (data.education || []).forEach((ed) => {
            const docHref = safeHref(ed.doc_url);
            cards.push(`
              <article class="cms-cred-card">
                <span class="cms-cred-card__kicker">Education${ed.date_range ? ` · ${esc(ed.date_range)}` : ''}</span>
                <h3 class="cms-cred-card__title">${esc(ed.degree)}${ed.field_of_study ? ` — ${esc(ed.field_of_study)}` : ''}</h3>
                <p class="cms-cred-card__meta">${esc(ed.institution)}${ed.location ? ` · ${esc(ed.location)}` : ''}</p>
                ${ed.description ? `<p class="cms-cred-card__desc">${esc(ed.description)}</p>` : ''}
                ${
                  docHref
                    ? `<div class="cms-cred-card__actions"><a class="btn btn-paper cms-cred-btn" href="${esc(docHref)}" target="_blank" rel="noopener noreferrer">Academic Record</a></div>`
                    : ''
                }
              </article>`);
          });
        }

        return `
          <div id="${esc(page.slug)}" class="cms-cred-group">
            <div class="cms-cred-group__head">
              <span class="cms-cred-card__kicker">${esc(page.hero_subtitle || page.title)}</span>
              <h3 class="cms-cred-group__title">${esc(page.hero_title || page.title)}</h3>
              ${page.description ? `<p class="cms-cred-group__desc">${esc(page.description)}</p>` : ''}
            </div>
            ${
              cards.length
                ? `<div class="cms-credentials-grid">${cards.join('')}</div>`
                : `<p class="cms-cred-group__empty">Entries added in the CMS for ${esc(page.title)} will appear here.</p>`
            }
          </div>`;
      };

      credSec.innerHTML = `
        <div class="container">
          <header class="section-head--center">
            <h2 class="section-heading">Experience &amp; <span class="text-red">Credentials</span></h2>
            <p class="section-subtitle">Academic background, hands-on engineering practice, achievements, and certifications.</p>
          </header>
          <div class="cms-cred-groups">
            ${visibleCredPages.map(renderGroup).join('')}
          </div>
        </div>`;
    } else if (credSec) {
      credSec.remove();
    }

    // 5i. Page / Section Visibility Toggles
    const visibilityMap = {
      home: document.getElementById('home'),
      about: document.getElementById('about'),
      pillars: document.querySelector('#about .pillars-grid'),
      projects: document.getElementById('projects'),
      skills: document.getElementById('skills'),
      journey: document.getElementById('journey'),
      contact: document.getElementById('contact')
    };
    pages.forEach((p) => {
      const target = visibilityMap[p.slug];
      if (target) {
        target.hidden = !(p.isVisible ?? p.is_visible);
      }
    });

    // 5j. Contact & Social Links
    const contactEmail = contact.email || 'sarthakambulkar09@gmail.com';
    window.__SA_CONTACT_EMAIL__ = contactEmail;

    const contactLeadH2 = document.querySelector('#contact .contact-lead h2');
    if (contactLeadH2 && contact.heading) {
      const words = String(contact.heading).trim().split(/\s+/);
      if (words.length > 1) {
        const last = words.pop();
        contactLeadH2.innerHTML = `${words.map((w) => esc(w)).join('<br />')}<br /><span>${esc(last)}</span>`;
      } else {
        contactLeadH2.textContent = contact.heading;
      }
    }
    const contactLeadP = document.querySelector('#contact .contact-lead p');
    if (contactLeadP && contact.subtitle) {
      contactLeadP.textContent = contact.subtitle;
    }
    const copyEmailBtn = document.getElementById('copyEmailBtn');
    if (copyEmailBtn) {
      copyEmailBtn.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ED171F" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <rect x="2" y="4" width="20" height="16" rx="2" />
          <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
        </svg>
        ${esc(contactEmail)}`;
    }
    const contactFormCard = document.querySelector('#contact .contact-form-card');
    if (contactFormCard) {
      contactFormCard.style.display = contact.contactFormEnabled === false ? 'none' : '';
    }

    const socialLinks = Array.isArray(data.socialLinks) ? data.socialLinks : [];
    const socialGrid = document.querySelector('#contact .social-grid');
    const footerSocials = document.querySelector('.footer-socials');
    if (socialGrid && socialLinks.length) {
      socialGrid.innerHTML = socialLinks
        .map((s) => {
          const href = safeHref(s.url) || '#contact';
          const ext = href.startsWith('http') ? ' target="_blank" rel="noopener noreferrer"' : '';
          return `
            <a class="social-item" href="${esc(href)}"${ext}>
              <span class="social-icon" aria-hidden="true">${renderSocialSvg(s.icon_name || s.platform)}</span>
              ${esc(s.label || s.platform)}
            </a>`;
        })
        .join('');
    }
    if (footerSocials && socialLinks.length) {
      footerSocials.innerHTML = socialLinks
        .map((s) => {
          const href = safeHref(s.url) || '#contact';
          const ext = href.startsWith('http') ? ' target="_blank" rel="noopener noreferrer"' : '';
          return `<a href="${esc(href)}"${ext} aria-label="${esc(s.label || s.platform)}">${renderSocialSvg(s.icon_name || s.platform)}</a>`;
        })
        .join('');
    }

    // 5k. Dynamic Resume Modal Hook
    window.__SA_OPEN_CMS_RESUME__ = (triggerEl) => {
      const modalApi = window.__SA_MODAL__;
      if (!modalApi) return false;

      const skillsByCat = categories
        .map((cat) => {
          const items = skillsList.filter((s) => Number(s.category_id) === Number(cat.id)).map((s) => s.name);
          return items.length ? `<p style="margin-bottom:8px"><strong>${esc(cat.name)}:</strong> ${items.map(esc).join(', ')}</p>` : '';
        })
        .join('');

      const linkedIn = socialLinks.find((s) => String(s.platform).toLowerCase().includes('linkedin'))?.url || '';
      const resumePdfUrl = safeHref(contact.resumeUrl);

      modalApi.open(
        `${fullName} — Resume Overview`,
        `
          <div style="border-bottom:2px solid var(--light-grey);padding-bottom:14px;margin-bottom:16px">
            <h4 style="font-family:var(--font-display);font-size:1.55rem;letter-spacing:0.02em">${esc(fullName.toUpperCase())}</h4>
            <p style="font-weight:700;color:var(--red)">${esc(profile.educationSummary || 'B.Tech Computer Engineering Student')}</p>
            <p style="font-size:0.88rem;color:var(--muted);margin-top:4px">${esc(contactEmail)}</p>
          </div>
          <p style="margin-bottom:12px"><strong>Summary:</strong> ${esc(profile.heroIntro || '')}</p>
          ${skillsByCat}
          ${
            (data.education || []).length
              ? `<p style="margin:12px 0 8px"><strong>Education:</strong> ${data.education.map((e) => `${esc(e.degree)} — ${esc(e.institution)} (${esc(e.date_range)})`).join('; ')}</p>`
              : ''
          }
          ${
            (data.certifications || []).length
              ? `<p style="margin-bottom:16px"><strong>Focus &amp; Certifications:</strong> ${data.certifications.map((c) => esc(c.name)).join(' · ')}</p>`
              : ''
          }
          <div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:16px">
            ${
              resumePdfUrl
                ? `<a class="btn btn-primary" href="${esc(resumePdfUrl)}" target="_blank" rel="noopener noreferrer">Download Uploaded Resume &darr;</a>`
                : ''
            }
            <button type="button" class="btn ${resumePdfUrl ? 'btn-paper' : 'btn-primary'}" id="cmsDownloadResumeTxt">Download Text Resume (.txt) &darr;</button>
            ${
              safeHref(linkedIn)
                ? `<a class="btn btn-paper" href="${esc(safeHref(linkedIn))}" target="_blank" rel="noopener noreferrer">View LinkedIn &rarr;</a>`
                : ''
            }
          </div>
        `,
        triggerEl
      );

      const body = modalApi.getBody();
      const dlBtn = body && body.querySelector('#cmsDownloadResumeTxt');
      if (dlBtn) {
        dlBtn.addEventListener('click', () => {
          const lines = [
            fullName.toUpperCase(),
            profile.educationSummary || 'B.Tech Computer Engineering Student',
            `Email: ${contactEmail}`,
            ...socialLinks.map((s) => `${s.label || s.platform}: ${s.url}`),
            '============================================================',
            '',
            'PROFILE SUMMARY',
            profile.heroIntro || '',
            '',
            'TECHNICAL SKILLS',
            ...categories.map((cat) => {
              const items = skillsList.filter((s) => Number(s.category_id) === Number(cat.id)).map((s) => s.name);
              return `- ${cat.name}: ${items.join(', ')}`;
            }),
            '',
            'FEATURED PROJECTS',
            ...projects.map((p, i) => `${i + 1}. ${p.title} (${(p.techStack || []).join(', ')})\n   ${p.short_desc}`),
            '',
            navigation.footerTagline || 'CODE • CREATE • MAKE AN IMPACT.'
          ].join('\n');

          const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `${fullName.replace(/\s+/g, '_')}_Resume.txt`;
          document.body.appendChild(link);
          link.click();
          link.remove();
          URL.revokeObjectURL(url);
        });
      }
      return true;
    };

    // Refresh unified animation & spatial engines after CMS DOM hydration
    window.__SA_FX__?.refresh?.();
    window.__SA_VISUALS__?.refresh?.();
    window.__SA_SPATIAL__?.refresh?.();
  }

  /* =========================================================================
     6. BOOTSTRAP: ACCESS CONFIG + PUBLIC CMS HYDRATION
     ========================================================================= */
  async function boot() {
    setupSaHoldGesture();

    try {
      const authRes = await fetch('/api/auth/status', { cache: 'no-store' });
      if (authRes.ok) {
        const authJson = await authRes.json();
        if (authJson && authJson.accessConfig) {
          accessConfig = { ...accessConfig, ...authJson.accessConfig };
        }
      }
    } catch {
      // Static/offline fallback gracefully ignored
    }

    try {
      const params = new URLSearchParams(window.location.search);
      const isPreview = params.get('cmsPreview') === '1';
      let savedLang = params.get('lang') || '';
      if (!savedLang) {
        try {
          savedLang = localStorage.getItem('sa_portfolio_lang') || '';
        } catch {
          // ignore
        }
      }

      const qs = new URLSearchParams();
      if (isPreview) qs.set('preview', '1');
      if (savedLang) qs.set('lang', savedLang);
      const url = `/api/public/content${qs.toString() ? `?${qs.toString()}` : ''}`;

      const headers = {};
      if (isPreview) {
        try {
          const bearer = sessionStorage.getItem('sa_admin_bearer_token');
          if (bearer) headers.Authorization = `Bearer ${bearer}`;
        } catch {
          // ignore
        }
      }

      const res = await fetch(url, { cache: 'no-store', headers });
      if (res.ok) {
        const data = await res.json();
        hydratePortfolio(data);
      }
    } catch {
      // Portfolio preserves original static HTML gracefully when API isn't running
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
