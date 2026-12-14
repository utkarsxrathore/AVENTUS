(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     1. Live Studio Clock (Ranchi, Jharkhand / IST)
     ------------------------------------------------------------------------ */
  const clockEl = document.getElementById('studio-clock');
  function updateStudioClock() {
    if (!clockEl) return;
    try {
      const now = new Date();
      const istTime = new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).format(now);
      clockEl.textContent = `RANCHI ${istTime} IST`;
    } catch {
      clockEl.textContent = 'RANCHI, JH';
    }
  }
  updateStudioClock();
  setInterval(updateStudioClock, 30000);

  /* Footer Year */
  const yearEl = document.getElementById('footer-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------------
     2. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');

  function setDrawerOpen(isOpen) {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    mobileDrawer.hidden = !isOpen;
  }

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const currentlyOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setDrawerOpen(!currentlyOpen);
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setDrawerOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !mobileDrawer.hidden) {
        setDrawerOpen(false);
        menuToggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Scroll Reveal Observer & Active Navigation Highlighting
     ------------------------------------------------------------------------ */
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const revealNodes = document.querySelectorAll('.reveal');
  if (!prefersReducedMotion && 'IntersectionObserver' in window && revealNodes.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    revealNodes.forEach((node) => observer.observe(node));
  } else {
    revealNodes.forEach((node) => node.classList.add('is-visible'));
  }

  /* Active section link tracking */
  const navLinks = Array.from(document.querySelectorAll('.primary-nav .nav-link[href^="#"]'));
  const trackedSections = ['capabilities', 'agency', 'inquiry']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if ('IntersectionObserver' in window && trackedSections.length > 0) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const activeId = `#${entry.target.id}`;
            navLinks.forEach((link) => {
              link.classList.toggle('is-active', link.getAttribute('href') === activeId);
            });
          }
        });
      },
      { rootMargin: '-38% 0px -48% 0px' }
    );

    trackedSections.forEach((section) => sectionObserver.observe(section));
  }

  /* ------------------------------------------------------------------------
     3b. Scroll Progress Bar, Header Elevation & Parallax Drift
     ------------------------------------------------------------------------ */
  const siteHeader = document.getElementById('site-header');
  const scrollProgressEl = document.getElementById('scroll-progress');
  const heroParallaxEl = document.getElementById('hero-parallax');
  const parallaxEls = Array.from(document.querySelectorAll('[data-parallax]'));

  let scrollTickPending = false;

  function updateScrollEffects() {
    scrollTickPending = false;
    const scrollY = window.scrollY || window.pageYOffset || 0;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;

    if (scrollProgressEl) {
      scrollProgressEl.style.setProperty('--scroll-progress', progress.toFixed(4));
    }

    if (siteHeader) {
      siteHeader.classList.toggle('is-scrolled', scrollY > 24);
    }

    if (prefersReducedMotion) return;

    if (heroParallaxEl) {
      const clampedHero = Math.min(scrollY, 640);
      const shiftY = clampedHero * 0.14;
      const heroOpacity = Math.max(0.22, 1 - clampedHero / 780);
      heroParallaxEl.style.setProperty('--hero-shift', `${shiftY.toFixed(1)}px`);
      heroParallaxEl.style.setProperty('--hero-opacity', heroOpacity.toFixed(3));
    }

    const viewportMid = window.innerHeight * 0.5;
    parallaxEls.forEach((el) => {
      const parent = el.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      if (rect.bottom < -120 || rect.top > window.innerHeight + 120) return;
      const speed = parseFloat(el.dataset.parallax || '0.12');
      const offset = (rect.top + rect.height * 0.5 - viewportMid) * speed;
      el.style.setProperty('--parallax-y', `${offset.toFixed(1)}px`);
    });
  }

  function requestScrollTick() {
    if (scrollTickPending) return;
    scrollTickPending = true;
    window.requestAnimationFrame(updateScrollEffects);
  }

  window.addEventListener('scroll', requestScrollTick, { passive: true });
  window.addEventListener('resize', requestScrollTick, { passive: true });
  updateScrollEffects();

  /* Subtle magnetic hover pull on CTA buttons (desktop fine pointers only) */
  const hasFinePointer =
    window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (!prefersReducedMotion && hasFinePointer) {
    document.querySelectorAll('.btn').forEach((btn) => {
      btn.addEventListener('mousemove', (event) => {
        const rect = btn.getBoundingClientRect();
        const relX = (event.clientX - rect.left - rect.width / 2) * 0.14;
        const relY = (event.clientY - rect.top - rect.height / 2) * 0.18;
        btn.style.transform = `translate3d(${relX.toFixed(1)}px, ${relY.toFixed(1)}px, 0)`;
      });

      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }

  /* ------------------------------------------------------------------------
     4. Capabilities / Discipline Dossier Switcher
     ------------------------------------------------------------------------ */
  const DISCIPLINES = {
    strategy: {
      index: 'DISCIPLINE 01 / 05',
      cadence: '4–6 WEEKS',
      title: 'Brand Strategy & Positioning',
      summary:
        'Before a single frame is shot or headline written, we uncover the cultural tension your brand alone can own—defining voice, category wedge, and messaging architecture.',
      deliverables: [
        'Competitive & Cultural Audit',
        'Brand Platform & Manifesto',
        'Audience Segmentation & Jobs-to-be-Done',
        'Verbal Identity & Tone Playbook',
      ],
      fit: 'Series A–C scale-ups preparing for category expansion, or legacy leaders executing a decisive market repositioning.',
      serviceValue: 'Brand Strategy',
    },
    campaigns: {
      index: 'DISCIPLINE 02 / 05',
      cadence: '6–10 WEEKS',
      title: 'Integrated Campaigns',
      summary:
        'Big creative platforms built to travel effortlessly from outdoor billboards and connected TV to social feeds and retail moments—without losing strategic coherence.',
      deliverables: [
        'Hero Campaign Concept & Key Visuals',
        'Out-of-Home & Print Takeovers',
        'Social & Creator Launch Playbook',
        'Campaign Rollout Sequencing',
      ],
      fit: 'Flagship product launches, seasonal brand moments, and high-visibility market entries.',
      serviceValue: 'Integrated Campaigns',
    },
    direction: {
      index: 'DISCIPLINE 03 / 05',
      cadence: '4–8 WEEKS',
      title: 'Creative Direction & Film',
      summary:
        'Editorial photography, commercial film, 3D motion, and tactile print systems directed in-house with our curated roster of directors and visual artists.',
      deliverables: [
        'Commercial Film & Hero Anthems',
        'Art Direction & Editorial Shoots',
        'Sonic & Motion Identity Systems',
        'Post-Production & Cutdowns',
      ],
      fit: 'Brands seeking unmistakable visual craft that breaks out of generic stock-template feeds.',
      serviceValue: 'Creative Direction & Film',
    },
    media: {
      index: 'DISCIPLINE 04 / 05',
      cadence: 'ONGOING / SPRINT',
      title: 'Media Architecture & Growth',
      summary:
        'We connect creative velocity with channel intelligence—structuring paid social, OOH, audio, and search investments around incrementality rather than vanity clicks.',
      deliverables: [
        'Full-Funnel Channel & Budget Mix',
        'OOH & Linear/CTV Media Buying',
        'Creative Testing Matrix & Iteration',
        'Incrementality & Brand Lift Reporting',
      ],
      fit: 'Growth-stage brands scaling beyond $50k/mo media spend who want creative and media under one roof.',
      serviceValue: 'Media & Growth',
    },
    digital: {
      index: 'DISCIPLINE 05 / 05',
      cadence: '5–9 WEEKS',
      title: 'Digital & Experiential',
      summary:
        'Interactive campaign microsites, flagship digital brand worlds, and physical pop-up activations designed to turn passive impressions into memorable participation.',
      deliverables: [
        'Campaign Microsites & Launch Hubs',
        'Interactive Editorial Experiences',
        'Pop-Up & Retail Spatial Concepts',
        'Design Systems & Front-End Build',
      ],
      fit: 'Launches requiring a dedicated digital destination or real-world cultural activation.',
      serviceValue: 'Digital & Experiential',
    },
  };

  const disciplineButtons = Array.from(document.querySelectorAll('.discipline-row'));
  const dossierIndex = document.getElementById('dossier-index');
  const dossierCadence = document.getElementById('dossier-cadence');
  const dossierTitle = document.getElementById('dossier-title');
  const dossierSummary = document.getElementById('dossier-summary');
  const dossierDeliverables = document.getElementById('dossier-deliverables');
  const dossierFit = document.getElementById('dossier-fit');
  const addToBriefBtn = document.getElementById('add-to-brief-btn');
  const dossierAddedStatus = document.getElementById('dossier-added-status');

  let activeDisciplineKey = 'strategy';

  function getServiceCheckbox(value) {
    return document.querySelector(`#service-chips input[type="checkbox"][value="${CSS.escape(value)}"]`);
  }

  function syncAddButtonState(serviceValue) {
    if (!addToBriefBtn || !dossierAddedStatus) return;
    const checkbox = getServiceCheckbox(serviceValue);
    const isChecked = Boolean(checkbox && checkbox.checked);
    addToBriefBtn.dataset.service = serviceValue;

    if (isChecked) {
      addToBriefBtn.textContent = '✓ In Project Brief — Jump to Form →';
      addToBriefBtn.dataset.inBrief = 'true';
      dossierAddedStatus.textContent = `${serviceValue} selected in inquiry form.`;
    } else {
      addToBriefBtn.textContent = '+ Add to Project Brief';
      addToBriefBtn.dataset.inBrief = 'false';
      dossierAddedStatus.textContent = '';
    }
  }

  const disciplineDossier = document.getElementById('discipline-dossier');

  function selectDiscipline(key) {
    const data = DISCIPLINES[key];
    if (!data) return;
    activeDisciplineKey = key;

    disciplineButtons.forEach((btn) => {
      const isMatch = btn.dataset.discipline === key;
      btn.classList.toggle('is-active', isMatch);
      btn.setAttribute('aria-selected', String(isMatch));
    });

    if (disciplineDossier && !prefersReducedMotion) {
      disciplineDossier.classList.remove('is-updating');
      void disciplineDossier.offsetWidth;
      disciplineDossier.classList.add('is-updating');
    }

    if (dossierIndex) dossierIndex.textContent = data.index;
    if (dossierCadence) dossierCadence.textContent = data.cadence;
    if (dossierTitle) dossierTitle.textContent = data.title;
    if (dossierSummary) dossierSummary.textContent = data.summary;
    if (dossierFit) dossierFit.textContent = data.fit;

    if (dossierDeliverables) {
      dossierDeliverables.textContent = '';
      data.deliverables.forEach((item) => {
        const li = document.createElement('li');
        li.textContent = item;
        dossierDeliverables.appendChild(li);
      });
    }

    syncAddButtonState(data.serviceValue);
  }

  disciplineButtons.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.discipline;
      if (key) selectDiscipline(key);
    });

    btn.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
        event.preventDefault();
        const next = disciplineButtons[(idx + 1) % disciplineButtons.length];
        next.focus();
        if (next.dataset.discipline) selectDiscipline(next.dataset.discipline);
      } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
        event.preventDefault();
        const prev = disciplineButtons[(idx - 1 + disciplineButtons.length) % disciplineButtons.length];
        prev.focus();
        if (prev.dataset.discipline) selectDiscipline(prev.dataset.discipline);
      }
    });
  });

  if (addToBriefBtn) {
    addToBriefBtn.addEventListener('click', () => {
      const serviceValue = addToBriefBtn.dataset.service;
      if (!serviceValue) return;
      const checkbox = getServiceCheckbox(serviceValue);
      const inquirySection = document.getElementById('inquiry');

      if (addToBriefBtn.dataset.inBrief === 'true') {
        if (inquirySection) inquirySection.scrollIntoView({ behavior: 'smooth' });
        return;
      }

      if (checkbox) {
        checkbox.checked = true;
        checkbox.dispatchEvent(new Event('change', { bubbles: true }));
      }
      syncAddButtonState(serviceValue);
    });
  }

  /* Keep Dossier button synced if user manually toggles checkboxes in the form */
  document.querySelectorAll('#service-chips input[type="checkbox"]').forEach((cb) => {
    cb.addEventListener('change', () => {
      const currentData = DISCIPLINES[activeDisciplineKey];
      if (currentData) syncAddButtonState(currentData.serviceValue);
    });
  });

  /* ------------------------------------------------------------------------
     5. Project Inquiry Form Validation & Receipt Summary
     ------------------------------------------------------------------------ */
  const form = document.getElementById('project-inquiry-form');
  const receipt = document.getElementById('brief-receipt');
  const notesField = document.getElementById('project-notes');
  const charCounter = document.getElementById('char-counter');
  const resetFormBtn = document.getElementById('reset-form-btn');
  const copyReceiptBtn = document.getElementById('copy-receipt-btn');

  let lastBriefPlainText = '';

  if (notesField && charCounter) {
    const updateCounter = () => {
      charCounter.textContent = `${notesField.value.length} / 800`;
    };
    notesField.addEventListener('input', updateCounter);
    updateCounter();
  }

  function setFieldError(inputId, errorId, message) {
    const input = document.getElementById(inputId);
    const errorEl = document.getElementById(errorId);
    if (input) input.classList.toggle('is-invalid', Boolean(message));
    if (errorEl) errorEl.textContent = message;
  }

  function clearFieldErrorOnInput(inputId, errorId) {
    const input = document.getElementById(inputId);
    if (!input) return;
    input.addEventListener('input', () => setFieldError(inputId, errorId, ''));
  }

  clearFieldErrorOnInput('client-name', 'error-name');
  clearFieldErrorOnInput('client-email', 'error-email');
  clearFieldErrorOnInput('client-company', 'error-company');
  clearFieldErrorOnInput('project-notes', 'error-notes');

  document.querySelectorAll('#service-chips input[type="checkbox"]').forEach((cb) => {
    cb.addEventListener('change', () => {
      const errEl = document.getElementById('error-services');
      if (errEl) errEl.textContent = '';
    });
  });

  if (form && receipt) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();

      const nameVal = document.getElementById('client-name').value.trim();
      const emailVal = document.getElementById('client-email').value.trim();
      const companyVal = document.getElementById('client-company').value.trim();
      const timelineVal = document.getElementById('client-timeline').value;
      const notesVal = document.getElementById('project-notes').value.trim();

      const selectedServices = Array.from(
        form.querySelectorAll('input[name="services"]:checked')
      ).map((el) => el.value);

      let isValid = true;
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!nameVal) {
        setFieldError('client-name', 'error-name', 'Please enter your name.');
        isValid = false;
      } else {
        setFieldError('client-name', 'error-name', '');
      }

      if (!emailPattern.test(emailVal)) {
        setFieldError('client-email', 'error-email', 'Enter a valid work email address.');
        isValid = false;
      } else {
        setFieldError('client-email', 'error-email', '');
      }

      if (!companyVal) {
        setFieldError('client-company', 'error-company', 'Please enter your brand or company name.');
        isValid = false;
      } else {
        setFieldError('client-company', 'error-company', '');
      }

      const servicesError = document.getElementById('error-services');
      if (selectedServices.length === 0) {
        if (servicesError) servicesError.textContent = 'Select at least one capability.';
        isValid = false;
      } else if (servicesError) {
        servicesError.textContent = '';
      }

      if (notesVal.length < 12) {
        setFieldError('project-notes', 'error-notes', 'Share at least a brief sentence (12+ characters) about your goals.');
        isValid = false;
      } else {
        setFieldError('project-notes', 'error-notes', '');
      }

      if (!isValid) {
        const firstInvalid = form.querySelector('.is-invalid');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      /* Build Confirmation Receipt */
      const refId = `AVT-${Math.floor(1000 + Math.random() * 9000)}`;
      document.getElementById('receipt-id').textContent = refId;
      document.getElementById('receipt-name').textContent = nameVal;
      document.getElementById('receipt-company').textContent = companyVal;

      const summaryList = document.getElementById('receipt-summary');
      summaryList.textContent = '';

      const rows = [
        ['Contact', `${nameVal} (${emailVal})`],
        ['Brand', companyVal],
        ['Timeline', timelineVal],
        ['Capabilities', selectedServices.join(', ')],
        ['Project Brief', notesVal],
      ];

      rows.forEach(([label, value]) => {
        const rowWrap = document.createElement('div');
        rowWrap.className = 'receipt-row';
        const dt = document.createElement('dt');
        dt.textContent = label;
        const dd = document.createElement('dd');
        dd.textContent = value;
        rowWrap.appendChild(dt);
        rowWrap.appendChild(dd);
        summaryList.appendChild(rowWrap);
      });

      lastBriefPlainText = [
        `AVENTUS® PROJECT BRIEF (${refId})`,
        ...rows.map(([k, v]) => `${k}: ${v}`),
      ].join('\n');

      form.hidden = true;
      receipt.hidden = false;
      receipt.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }

  if (copyReceiptBtn) {
    copyReceiptBtn.addEventListener('click', async () => {
      if (!lastBriefPlainText) return;
      try {
        await navigator.clipboard.writeText(lastBriefPlainText);
        const original = copyReceiptBtn.textContent;
        copyReceiptBtn.textContent = 'Copied to Clipboard ✓';
        setTimeout(() => {
          copyReceiptBtn.textContent = original;
        }, 2200);
      } catch {
        copyReceiptBtn.textContent = 'Copy Unavailable';
      }
    });
  }

  if (resetFormBtn && form && receipt) {
    resetFormBtn.addEventListener('click', () => {
      form.reset();
      if (charCounter) charCounter.textContent = '0 / 800';
      const currentData = DISCIPLINES[activeDisciplineKey];
      if (currentData) syncAddButtonState(currentData.serviceValue);
      receipt.hidden = true;
      form.hidden = false;
    });
  }
})();
