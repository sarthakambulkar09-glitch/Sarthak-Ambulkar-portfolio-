(() => {
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const GITHUB_URL = 'https://github.com/sarthakambulkar09-glitch';
  const LINKEDIN_URL = 'https://www.linkedin.com/in/sarthak-ambulkar-935384432';
  const CONTACT_EMAIL = 'sarthakambulkar09@gmail.com';

  /* ===== YEAR ===== */
  const yearEl = $('#currentYear');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ===== MARQUEE RIBBON ===== */
  const marqueeTrack = $('#marqueeTrack');
  if (marqueeTrack) {
    const items = [
      'Web Development',
      'AI / ML',
      'Cybersecurity',
      'Prompt Engineering',
      'UI / UX Design',
      'Vibe Coding'
    ];
    const markup = items.map((item) => `<span>${item}</span><em aria-hidden="true">&#10022;</em>`).join('');
    marqueeTrack.innerHTML = `
      <div class="marquee-group">${markup}</div>
      <div class="marquee-group" aria-hidden="true">${markup}</div>
    `;
  }

  /* ===== MOBILE NAVIGATION DRAWER ===== */
  const burger = $('#burgerBtn');
  const drawer = $('#mobileDrawer');

  const closeDrawer = () => {
    if (!burger || !drawer) return;
    drawer.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    drawer.setAttribute('aria-hidden', 'true');
  };

  if (burger && drawer) {
    burger.addEventListener('click', () => {
      const open = drawer.classList.toggle('is-open');
      burger.setAttribute('aria-expanded', String(open));
      drawer.setAttribute('aria-hidden', String(!open));
    });

    $$('.mobile-drawer__link, .mobile-drawer__cta', drawer).forEach((link) => {
      link.addEventListener('click', closeDrawer);
    });
  }

  /* ===== TYPING ROLE ROTATION ===== */
  const roleText = $('#typingRole');
  const roles = [
    'B.Tech Computer Engineering Student',
    'Web Developer & UI/UX Designer',
    'AI/ML & Prompt Engineering Explorer',
    'Cybersecurity & Vibe Coding Builder'
  ];

  if (roleText && !prefersReducedMotion) {
    let roleIdx = 0;
    let charIdx = roles[0].length;
    let deleting = true;
    let pauseTicks = 14;

    window.setInterval(() => {
      const activeRoles =
        Array.isArray(window.__SA_ROLES__) && window.__SA_ROLES__.length ? window.__SA_ROLES__ : roles;
      if (roleIdx >= activeRoles.length) roleIdx = 0;
      if (pauseTicks > 0) {
        pauseTicks -= 1;
        return;
      }
      if (deleting) {
        charIdx -= 1;
        if (charIdx <= 0) {
          deleting = false;
          roleIdx = (roleIdx + 1) % activeRoles.length;
        }
      } else {
        charIdx += 1;
        if (charIdx >= activeRoles[roleIdx].length) {
          deleting = true;
          pauseTicks = 20;
        }
      }
      roleText.textContent = activeRoles[roleIdx].slice(0, Math.max(0, charIdx));
    }, 68);
  }

  /* ===== SCROLL ENGINE (PROGRESS, SCROLLSPY, PARALLAX, BACK TO TOP) ===== */
  const progressBar = $('#scrollProgressBar');
  const toTopBtn = $('#toTopBtn');
  const parallaxNodes = $$('[data-parallax]');
  let scrollQueued = false;

  const updateScrollState = () => {
    const scrollY = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const activeSections = $$('main section[id]').filter((sec) => !sec.hidden);

    if (progressBar) {
      const pct = maxScroll > 0 ? Math.min(100, (scrollY / maxScroll) * 100) : 0;
      progressBar.style.width = `${pct}%`;
    }

    if (toTopBtn) {
      toTopBtn.classList.toggle('is-visible', scrollY > 640);
    }

    let activeId = activeSections[0]?.id || 'home';
    activeSections.forEach((sec) => {
      if (scrollY >= sec.offsetTop - 160) {
        activeId = sec.id;
      }
    });

    $$('.nav-link, .mobile-drawer__link').forEach((link) => {
      const target = link.getAttribute('href');
      link.classList.toggle('is-active', target === `#${activeId}`);
    });

    if (!prefersReducedMotion) {
      parallaxNodes.forEach((node) => {
        const speed = Number.parseFloat(node.dataset.parallax || '0');
        node.style.transform = `translate3d(0, ${-scrollY * speed}px, 0)`;
      });
    }

    scrollQueued = false;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!scrollQueued) {
        scrollQueued = true;
        window.requestAnimationFrame(updateScrollState);
      }
    },
    { passive: true }
  );

  updateScrollState();

  if (toTopBtn) {
    toTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });
    });
  }

  /* ===== SCROLL REVEAL & COUNTERS ===== */
  const animateCount = (el) => {
    const target = Number(el.dataset.count || 0);
    const suffix = el.dataset.suffix || '';
    const start = performance.now();
    const duration = 1100;

    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = `${Math.round(target * eased)}${suffix}`;
      if (t < 1) {
        window.requestAnimationFrame(tick);
      }
    };
    window.requestAnimationFrame(tick);
  };

  const revealEls = $$('.reveal');
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
    $$('[data-count]').forEach((el) => {
      el.textContent = `${el.dataset.count || 0}${el.dataset.suffix || ''}`;
    });
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          $$('[data-count]', entry.target).forEach(animateCount);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => observer.observe(el));
  }

  /* Project card 3D tilt, glare & touch handling is unified in effects.js */

  /* ===== SKILLS FILTER TABS ===== */
  const filterButtons = $$('.filter-tab');

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterButtons.forEach((item) => item.classList.remove('is-active'));
      btn.classList.add('is-active');

      const filter = btn.dataset.filter || 'all';
      $$('.skill-item').forEach((skill) => {
        const level = skill.dataset.level;
        const show = filter === 'all' || level === filter;
        skill.classList.toggle('is-hidden', !show);
      });
    });
  });


  /* ===== MODAL SYSTEM (PROJECTS & RESUME) ===== */
  const modal = $('#portfolioModal');
  const modalTitle = $('#modalTitle');
  const modalBody = $('#modalBody');
  const modalClose = $('#modalClose');
  let lastFocusedTrigger = null;

  const closeModal = () => {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === 'function') {
      lastFocusedTrigger.focus();
    }
  };

  const openModal = (title, html, triggerEl = null) => {
    if (!modal || !modalTitle || !modalBody) return;
    lastFocusedTrigger = triggerEl;
    modalTitle.textContent = title;
    modalBody.innerHTML = html;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    if (modalClose) modalClose.focus();
  };

  window.__SA_MODAL__ = { open: openModal, close: closeModal, getBody: () => modalBody };

  if (modalClose) {
    modalClose.addEventListener('click', closeModal);
  }
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal();
      closeDrawer();
    }
  });

  /* Project Interactive Live Previews */
  const projectData = {
    'family-tree': {
      title: 'Project 01 — Family Tree Showcase',
      stack: 'HTML5 · CSS3 · Vanilla JavaScript',
      description:
        'A digital family tree website designed to organize family branches, preserve family history and connect generations.',
      notes: [
        'Structured multi-generational hierarchy for tracing ancestors and descendants.',
        'Clean member profile cards built for clarity across mobile and desktop viewports.',
        'Lightweight semantic HTML, CSS grid layout, and interactive branch inspection.'
      ],
      demoTitle: 'Interactive Branch Explorer Preview',
      demoTabs: [
        {
          label: 'Gen 1 · Roots',
          output: '<strong>Root Ancestors</strong> — Origin branch anchoring lineage records, family stories, and historical milestones.'
        },
        {
          label: 'Gen 2 · Parents',
          output: '<strong>Second Generation</strong> — Connects sibling branches, marriage unions, and regional heritage notes.'
        },
        {
          label: 'Gen 3 · Next Gen',
          output: '<strong>Current Generation</strong> — Preserves photos, timelines, and shared memories for future family members.'
        }
      ]
    },
    'ai-buddy': {
      title: 'Project 02 — AI Study Buddy',
      stack: 'Python · Machine Learning · AI',
      description:
        'An AI-powered learning companion concept designed to support students through intelligent learning assistance.',
      notes: [
        'Breaks down complex Computer Engineering subjects into clear, digestible steps.',
        'Applies structured prompt engineering patterns for active recall and self-quizzing.',
        'Explores Python-based NLP and machine learning fundamentals for study workflows.'
      ],
      demoTitle: 'Interactive Study Workflow Preview',
      demoTabs: [
        {
          label: 'Explain Topic',
          output: '<strong>Concept Breakdown:</strong> Summarizes Operating Systems scheduling (FCFS, SJF, Round Robin) into concise bullet points.'
        },
        {
          label: 'Practice Quiz',
          output: '<strong>Active Recall Prompt:</strong> Generates 3 quick conceptual check questions on Data Structures &amp; Algorithms.'
        },
        {
          label: 'Revision Plan',
          output: '<strong>Spaced Schedule:</strong> Organizes weak topics into a focused 25-minute study sprint.'
        }
      ]
    },
    portfolio: {
      title: 'Project 03 — Personal Developer Portfolio',
      stack: 'HTML5 · CSS3 · Vanilla JavaScript',
      description:
        'A creative portfolio website showcasing my technical skills, projects, interests and developer journey.',
      notes: [
        'Combines editorial notebook paper textures with anime-inspired developer character art.',
        'Built with semantic HTML5, modular CSS3 variables, and zero-framework Vanilla JavaScript.',
        'Implements scrollspy navigation, skill filtering, interactive timeline, and accessible form validation.'
      ],
      demoTitle: 'Design System & Architecture Inspector',
      demoTabs: [
        {
          label: 'Color Tokens',
          output: '<strong>Official Palette:</strong> Arctic White (#F5F5F5), Deep Charcoal (#151515), Graphite Grey (#858585), Crimson Red (#ED171F), Steel Blue (#B8C4D1).'
        },
        {
          label: 'Accessibility',
          output: '<strong>Inclusive UX:</strong> Semantic landmarks, visible focus indicators, keyboard navigation, and <code>prefers-reduced-motion</code> compliance.'
        },
        {
          label: 'Performance',
          output: '<strong>Zero Framework Overhead:</strong> Pure HTML5, CSS3, and ES module JavaScript with lazy-loaded imagery.'
        }
      ]
    }
  };

  $$('[data-project]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.project;
      const item = projectData[key];
      if (!item) return;

      const tabsHtml = item.demoTabs
        .map(
          (tab, idx) =>
            `<button type="button" class="demo-tab${idx === 0 ? ' is-active' : ''}" data-tab-idx="${idx}">${tab.label}</button>`
        )
        .join('');

      openModal(
        item.title,
        `
          <p style="font-weight:700;color:var(--red);margin-bottom:8px">${item.stack}</p>
          <p style="margin-bottom:16px;color:var(--dark-grey)">${item.description}</p>
          <ul class="modal-notes">
            ${item.notes.map((n) => `<li>${n}</li>`).join('')}
          </ul>
          <div class="demo-box">
            <h4>${item.demoTitle}</h4>
            <div class="demo-tree-tabs">${tabsHtml}</div>
            <div class="demo-output" id="demoOutput">${item.demoTabs[0].output}</div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center">
            <a class="btn btn-primary" href="${GITHUB_URL}" target="_blank" rel="noopener noreferrer">View GitHub Profile &rarr;</a>
            <button type="button" class="btn btn-paper" id="modalDismissBtn">Close Preview</button>
          </div>
        `,
        btn
      );

      const outputEl = $('#demoOutput', modalBody);
      $$('.demo-tab', modalBody).forEach((tabBtn) => {
        tabBtn.addEventListener('click', () => {
          $$('.demo-tab', modalBody).forEach((t) => t.classList.remove('is-active'));
          tabBtn.classList.add('is-active');
          const idx = Number(tabBtn.dataset.tabIdx || 0);
          if (outputEl && item.demoTabs[idx]) {
            outputEl.innerHTML = item.demoTabs[idx].output;
          }
        });
      });

      const dismissBtn = $('#modalDismissBtn', modalBody);
      if (dismissBtn) {
        dismissBtn.addEventListener('click', closeModal);
      }
    });
  });

  /* Resume Overview & Download */
  const resumeBtn = $('#openResumeBtn');
  if (resumeBtn) {
    resumeBtn.addEventListener('click', () => {
      if (typeof window.__SA_OPEN_CMS_RESUME__ === 'function' && window.__SA_OPEN_CMS_RESUME__(resumeBtn)) {
        return;
      }
      openModal(
        'Sarthak Ambulkar — Resume Overview',
        `
          <div style="border-bottom:2px solid var(--light-grey);padding-bottom:14px;margin-bottom:16px">
            <h4 style="font-family:var(--font-display);font-size:1.55rem;letter-spacing:0.02em">SARTHAK AMBULKAR</h4>
            <p style="font-weight:700;color:var(--red)">B.Tech Computer Engineering Student</p>
            <p style="font-size:0.88rem;color:var(--muted);margin-top:4px">${CONTACT_EMAIL} &middot; github.com/sarthakambulkar09-glitch</p>
          </div>
          <p style="margin-bottom:12px"><strong>Summary:</strong> Computer Engineering student exploring web development, AI/ML and cybersecurity — turning ideas into useful digital experiences.</p>
          <p style="margin-bottom:10px"><strong>Programming:</strong> C, C++, Python, Java</p>
          <p style="margin-bottom:10px"><strong>Web Development:</strong> HTML5, CSS3, JavaScript, Responsive Design</p>
          <p style="margin-bottom:10px"><strong>Core Computer Science:</strong> Data Structures &amp; Algorithms, Operating Systems, Computer Networks</p>
          <p style="margin-bottom:18px"><strong>Interests &amp; Specializations:</strong> AI/ML, Prompt Engineering, Vibe Coding, Cybersecurity, Ethical Hacking Fundamentals, UI/UX Design</p>
          <div style="display:flex;flex-wrap:wrap;gap:12px">
            <button type="button" class="btn btn-primary" id="downloadResumeTxt">Download Resume (.txt) &darr;</button>
            <a class="btn btn-paper" href="${LINKEDIN_URL}" target="_blank" rel="noopener noreferrer">View LinkedIn &rarr;</a>
          </div>
        `,
        resumeBtn
      );

      const dlBtn = $('#downloadResumeTxt', modalBody);
      if (dlBtn) {
        dlBtn.addEventListener('click', () => {
          const resumeContent = [
            'SARTHAK AMBULKAR',
            'B.Tech Computer Engineering Student',
            `Email: ${CONTACT_EMAIL}`,
            `GitHub: ${GITHUB_URL}`,
            `LinkedIn: ${LINKEDIN_URL}`,
            '============================================================',
            '',
            'PROFILE SUMMARY',
            'Computer Engineering student exploring web development, AI/ML and cybersecurity — turning ideas into useful digital experiences.',
            '',
            'TECHNICAL SKILLS',
            '- Programming: C, C++, Python, Java',
            '- Web Development: HTML5, CSS3, JavaScript, Responsive Design',
            '- Core Computer Science: Data Structures & Algorithms, Operating Systems, Computer Networks',
            '- Interests & Specializations: AI/ML, Prompt Engineering, Vibe Coding, Cybersecurity, Ethical Hacking Fundamentals, UI/UX Design',
            '',
            'FEATURED PROJECTS',
            '1. Family Tree Showcase (HTML, CSS, JavaScript)',
            '   A digital family tree website designed to organize family branches, preserve family history and connect generations.',
            '2. AI Study Buddy (Python, Machine Learning, AI)',
            '   An AI-powered learning companion concept designed to support students through intelligent learning assistance.',
            '3. Personal Developer Portfolio (HTML, CSS, JavaScript)',
            '   A creative portfolio website showcasing my technical skills, projects, interests and developer journey.',
            '',
            'BRAND MOTTO',
            'DREAM. DEVELOP. INNOVATE. | CODE • CREATE • MAKE AN IMPACT.'
          ].join('\n');

          const blob = new Blob([resumeContent], { type: 'text/plain;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = 'Sarthak_Ambulkar_Resume.txt';
          document.body.appendChild(link);
          link.click();
          link.remove();
          URL.revokeObjectURL(url);
        });
      }
    });
  }

  /* ===== COPY DIRECT EMAIL BUTTON ===== */
  const copyEmailBtn = $('#copyEmailBtn');
  if (copyEmailBtn && navigator.clipboard) {
    copyEmailBtn.addEventListener('click', async () => {
      const targetEmail = window.__SA_CONTACT_EMAIL__ || CONTACT_EMAIL;
      try {
        await navigator.clipboard.writeText(targetEmail);
        const original = copyEmailBtn.innerHTML;
        copyEmailBtn.textContent = `Copied: ${targetEmail}`;
        window.setTimeout(() => {
          copyEmailBtn.innerHTML = original;
        }, 2400);
      } catch {
        window.location.href = `mailto:${targetEmail}`;
      }
    });
  }

  /* ===== CONTACT FORM VALIDATION & HONEST MAILTO DRAFT HANDLER ===== */
  const contactForm = $('#contactForm');
  const feedbackEl = $('#formFeedback');

  if (contactForm && feedbackEl) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const nameVal = ($('#contactName')?.value || '').trim();
      const emailVal = ($('#contactEmail')?.value || '').trim();
      const subjectVal = ($('#contactSubject')?.value || '').trim();
      const messageVal = ($('#contactMessage')?.value || '').trim();

      const rules = [
        { valid: nameVal.length >= 2, errId: 'errName' },
        { valid: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal), errId: 'errEmail' },
        { valid: subjectVal.length >= 2, errId: 'errSubject' },
        { valid: messageVal.length >= 10, errId: 'errMessage' }
      ];

      let isValid = true;
      rules.forEach(({ valid, errId }) => {
        const errEl = $(`#${errId}`);
        if (errEl) {
          errEl.classList.toggle('is-visible', !valid);
        }
        if (!valid) isValid = false;
      });

      if (!isValid) {
        feedbackEl.classList.remove('is-visible');
        return;
      }

      const targetEmail = window.__SA_CONTACT_EMAIL__ || CONTACT_EMAIL;
      const emailSubject = `[Portfolio] ${subjectVal} — from ${nameVal}`;
      const emailBody = `Name: ${nameVal}\nEmail: ${emailVal}\n\nMessage:\n${messageVal}`;
      const mailtoHref = `mailto:${targetEmail}?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`;

      feedbackEl.innerHTML = `
        <p>Your message is validated. Opening your email app to compose this message to <strong>${targetEmail}</strong> — press Send in your mail client to deliver.</p>
        <div class="form-feedback__actions">
          <a class="btn-copy-draft" href="${mailtoHref}">Open Email App</a>
          <button type="button" class="btn-copy-draft" id="copyDraftBtn">Copy Message Draft</button>
        </div>
      `;
      feedbackEl.classList.add('is-visible');

      const copyDraftBtn = $('#copyDraftBtn', feedbackEl);
      if (copyDraftBtn && navigator.clipboard) {
        copyDraftBtn.addEventListener('click', async () => {
          try {
            await navigator.clipboard.writeText(`To: ${targetEmail}\nSubject: ${emailSubject}\n\n${emailBody}`);
            copyDraftBtn.textContent = 'Draft Copied!';
          } catch {
            copyDraftBtn.textContent = 'Copy unavailable';
          }
        });
      }

      window.location.href = mailtoHref;
    });
  }

  /* ===== ABOUT: LIVE SCROLL & STEP-BY-STEP JOURNEY ASIDE ===== */
  const ruledNote = $('#ruledJourneyNote');
  const ruledViewport = $('#ruledNoteViewport');
  const ruledList = $('#ruledNoteList');
  const ruledCounter = $('#ruledStepCounter');
  const ruledProgress = $('#ruledProgressFill');
  const ruledToggle = $('#ruledLiveToggle');
  const ruledNextBtn = $('#ruledNextBtn');

  if (ruledNote && ruledViewport && ruledList) {
    let stepItems = $$('.ruled-note__item', ruledList);
    let totalSteps = Math.max(1, stepItems.length);
    let activeStep = 1;
    let isLive = !prefersReducedMotion;
    let isInView = false;
    let isHoverOrFocusPaused = false;
    let manualPauseUntil = 0;
    let programmaticScrollUntil = 0;
    let liveTimerId = 0;

    const refreshStepCache = () => {
      stepItems = $$('.ruled-note__item', ruledList);
      totalSteps = Math.max(1, stepItems.length);
    };

    const scrollViewportToStep = (item) => {
      if (!item || prefersReducedMotion) return;
      const viewH = ruledViewport.clientHeight;
      if (ruledViewport.scrollHeight <= viewH + 2) return;
      const maxTop = ruledViewport.scrollHeight - viewH;
      const desiredTop = Math.max(0, Math.min(maxTop, item.offsetTop - viewH * 0.5 + item.offsetHeight * 0.5));
      programmaticScrollUntil = performance.now() + 650;
      ruledViewport.scrollTo({
        top: desiredTop,
        behavior: 'smooth'
      });
    };

    const applyJourneyStep = (stepNum, { scrollViewport = true, revealOnlyUpTo = true } = {}) => {
      refreshStepCache();
      if (!stepItems.length) return;
      const clamped = Math.max(1, Math.min(totalSteps, stepNum));
      activeStep = clamped;

      stepItems.forEach((item, idx) => {
        const num = idx + 1;
        const isActive = num === clamped;
        const shouldReveal = prefersReducedMotion || (revealOnlyUpTo ? num <= clamped : true);
        item.classList.toggle('is-revealed', shouldReveal);
        item.classList.toggle('is-active', isActive);
        const btn = item.querySelector('.ruled-note__step-btn');
        if (btn) {
          btn.setAttribute('aria-current', isActive ? 'step' : 'false');
        }
      });

      const ratio = clamped / totalSteps;
      if (ruledCounter) {
        ruledCounter.textContent = `${String(clamped).padStart(2, '0')} / ${String(totalSteps).padStart(2, '0')}`;
      }
      if (ruledProgress) {
        ruledProgress.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }
      ruledList.style.setProperty('--journey-fill-ratio', ratio.toFixed(4));

      if (scrollViewport) {
        scrollViewportToStep(stepItems[clamped - 1]);
      }
    };

    const scheduleNextLiveTick = () => {
      if (liveTimerId) {
        window.clearTimeout(liveTimerId);
        liveTimerId = 0;
      }
      if (!isLive || !isInView || prefersReducedMotion) return;

      const delay = activeStep >= totalSteps ? 2600 : 1550;
      liveTimerId = window.setTimeout(() => {
        if (!isLive || !isInView) return;
        if (isHoverOrFocusPaused || performance.now() < manualPauseUntil) {
          scheduleNextLiveTick();
          return;
        }
        const next = activeStep >= totalSteps ? 1 : activeStep + 1;
        applyJourneyStep(next, { scrollViewport: true, revealOnlyUpTo: true });
        scheduleNextLiveTick();
      }, delay);
    };

    const syncToggleUi = () => {
      if (!ruledToggle) return;
      ruledToggle.classList.toggle('is-live', isLive);
      ruledToggle.setAttribute('aria-pressed', String(isLive));
      ruledToggle.textContent = isLive ? 'Live' : 'Paused';
      ruledToggle.setAttribute(
        'aria-label',
        isLive ? 'Pause live step-by-step journey reveal' : 'Resume live step-by-step journey reveal'
      );
    };

    ruledList.addEventListener('click', (e) => {
      const btn = e.target.closest('.ruled-note__step-btn');
      if (!btn) return;
      const item = btn.closest('.ruled-note__item');
      refreshStepCache();
      const idx = stepItems.indexOf(item);
      if (idx === -1) return;
      manualPauseUntil = performance.now() + 4500;
      applyJourneyStep(idx + 1, { scrollViewport: true, revealOnlyUpTo: true });
      scheduleNextLiveTick();
    });

    if (ruledNextBtn) {
      ruledNextBtn.addEventListener('click', () => {
        manualPauseUntil = performance.now() + 4500;
        const next = activeStep >= totalSteps ? 1 : activeStep + 1;
        applyJourneyStep(next, { scrollViewport: true, revealOnlyUpTo: true });
        scheduleNextLiveTick();
      });
    }

    if (ruledToggle) {
      ruledToggle.addEventListener('click', () => {
        if (prefersReducedMotion) return;
        isLive = !isLive;
        manualPauseUntil = 0;
        syncToggleUi();
        if (isLive) {
          scheduleNextLiveTick();
        } else if (liveTimerId) {
          window.clearTimeout(liveTimerId);
          liveTimerId = 0;
        }
      });
    }

    // Pause cleanly while hovering or keyboard-focusing inside the note
    ruledNote.addEventListener('mouseenter', () => {
      isHoverOrFocusPaused = true;
    });
    ruledNote.addEventListener('mouseleave', () => {
      isHoverOrFocusPaused = false;
    });
    ruledNote.addEventListener('focusin', () => {
      isHoverOrFocusPaused = true;
    });
    ruledNote.addEventListener('focusout', (e) => {
      if (!ruledNote.contains(e.relatedTarget)) {
        isHoverOrFocusPaused = false;
      }
    });

    // Live internal scroll tracking inside the note viewport
    let innerScrollRaf = 0;
    ruledViewport.addEventListener(
      'scroll',
      () => {
        if (prefersReducedMotion || performance.now() < programmaticScrollUntil) return;
        manualPauseUntil = performance.now() + 4200;
        if (innerScrollRaf) return;
        innerScrollRaf = window.requestAnimationFrame(() => {
          innerScrollRaf = 0;
          const centerY = ruledViewport.scrollTop + ruledViewport.clientHeight * 0.48;
          let closestStep = activeStep;
          let minDist = Infinity;
          stepItems.forEach((item, idx) => {
            const mid = item.offsetTop + item.offsetHeight * 0.5;
            const dist = Math.abs(mid - centerY);
            if (dist < minDist) {
              minDist = dist;
              closestStep = idx + 1;
            }
          });
          if (closestStep !== activeStep) {
            applyJourneyStep(closestStep, { scrollViewport: false, revealOnlyUpTo: true });
          }
        });
      },
      { passive: true }
    );

    // Sync step progression gently as the user scrolls past #about on the main page
    let pageScrollRaf = 0;
    window.addEventListener(
      'scroll',
      () => {
        if (prefersReducedMotion || !isInView || pageScrollRaf) return;
        if (performance.now() < manualPauseUntil || isHoverOrFocusPaused) return;
        pageScrollRaf = window.requestAnimationFrame(() => {
          pageScrollRaf = 0;
          const rect = ruledNote.getBoundingClientRect();
          const vh = window.innerHeight || 1;
          const raw = (vh * 0.85 - rect.top) / Math.max(180, vh * 0.62);
          if (raw > 0 && raw < 1.15) {
            const scrollMapped = Math.max(1, Math.min(totalSteps, Math.ceil(Math.min(1, raw) * totalSteps)));
            if (scrollMapped > activeStep) {
              applyJourneyStep(scrollMapped, { scrollViewport: true, revealOnlyUpTo: true });
              scheduleNextLiveTick();
            }
          }
        });
      },
      { passive: true }
    );

    if (prefersReducedMotion) {
      applyJourneyStep(1, { scrollViewport: false, revealOnlyUpTo: false });
      syncToggleUi();
    } else if ('IntersectionObserver' in window) {
      const noteObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            isInView = entry.isIntersecting;
            if (isInView) {
              scheduleNextLiveTick();
            } else if (liveTimerId) {
              window.clearTimeout(liveTimerId);
              liveTimerId = 0;
            }
          });
        },
        { threshold: 0.25 }
      );
      noteObserver.observe(ruledNote);
    } else {
      isInView = true;
      scheduleNextLiveTick();
    }

    applyJourneyStep(1, { scrollViewport: false, revealOnlyUpTo: true });
    syncToggleUi();

    window.__SA_REFRESH_RULED_NOTE__ = (resetStep = true) => {
      refreshStepCache();
      applyJourneyStep(resetStep ? 1 : Math.min(activeStep, totalSteps), {
        scrollViewport: false,
        revealOnlyUpTo: true
      });
      syncToggleUi();
      scheduleNextLiveTick();
    };
  }
})();
