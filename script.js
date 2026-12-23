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

  /* ------------------------------------------------------------------------
     2b. Inertial Smooth Scrolling & Offset Anchor Navigation
     ------------------------------------------------------------------------ */
  if (!prefersReducedMotion) {
    let targetY = window.scrollY || window.pageYOffset || 0;
    let currentY = targetY;
    let isAnimatingScroll = false;
    const LERP_FACTOR = 0.11;

    function getMaxScroll() {
      return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    }

    function stepSmoothScroll() {
      const diff = targetY - currentY;
      if (Math.abs(diff) < 0.5) {
        currentY = targetY;
        window.scrollTo(0, currentY);
        isAnimatingScroll = false;
        return;
      }

      currentY += diff * LERP_FACTOR;
      window.scrollTo(0, currentY);
      window.requestAnimationFrame(stepSmoothScroll);
    }

    function startSmoothScroll(nextTargetY) {
      targetY = Math.min(getMaxScroll(), Math.max(0, nextTargetY));
      if (!isAnimatingScroll) {
        currentY = window.scrollY || window.pageYOffset || 0;
        isAnimatingScroll = true;
        window.requestAnimationFrame(stepSmoothScroll);
      }
    }

    window.addEventListener(
      'wheel',
      (event) => {
        if (event.ctrlKey) return;
        const target = event.target;
        if (target && target.closest && target.closest('textarea, select')) return;

        event.preventDefault();
        const multiplier = event.deltaMode === 1 ? 32 : event.deltaMode === 2 ? window.innerHeight : 1;
        startSmoothScroll(targetY + event.deltaY * multiplier);
      },
      { passive: false }
    );

    window.addEventListener(
      'scroll',
      () => {
        if (!isAnimatingScroll) {
          const y = window.scrollY || window.pageYOffset || 0;
          targetY = y;
          currentY = y;
        }
      },
      { passive: true }
    );

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (event) => {
        const href = anchor.getAttribute('href');
        if (!href || href === '#') return;
        const dest = document.querySelector(href);
        if (!dest) return;

        event.preventDefault();
        const headerOffset = href === '#top' ? 0 : 74;
        const destTop = dest.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0) - headerOffset;
        startSmoothScroll(destTop);
      });
    });
  }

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

  const hasFinePointer =
    window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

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

    if (prefersReducedMotion || !hasFinePointer || window.innerWidth <= 768) {
      if (heroParallaxEl) {
        heroParallaxEl.style.removeProperty('--hero-shift');
        heroParallaxEl.style.removeProperty('--hero-opacity');
      }
      return;
    }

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
     4. Capabilities / Service Dossier Switcher
     ------------------------------------------------------------------------ */
  const DISCIPLINES = {
    strategy: {
      index: 'SERVICE 01 / 06',
      cadence: '4–6 WEEKS',
      title: 'Brand Strategy & Identity',
      summary:
        'We define how your business looks, sounds, and stands apart—covering brand positioning, visual identity design, messaging strategy, and complete brand guidelines.',
      deliverables: [
        'Brand Positioning & Market Audit',
        'Visual Identity & Logo Systems',
        'Brand Voice & Messaging Playbook',
        'Rebranding & Launch Rollout',
      ],
      fit: 'New businesses launching in Ranchi or across India, and established companies ready for a sharper rebrand.',
      serviceValue: 'Brand Strategy',
      pageHref: 'brand-strategy/',
    },
    campaigns: {
      index: 'SERVICE 02 / 06',
      cadence: '6–10 WEEKS',
      title: 'Creative Advertising & Campaigns',
      summary:
        'Integrated advertising campaigns engineered to capture attention across outdoor hoardings, print, digital video, and brand launches.',
      deliverables: [
        'Hero Campaign Concept & Key Visuals',
        'Out-of-Home & Print Advertising',
        'Product Launch Campaign Strategy',
        'Multi-Channel Rollout Planning',
      ],
      fit: 'Brands preparing for flagship launches, market expansion, or high-visibility seasonal advertising campaigns.',
      serviceValue: 'Creative Advertising',
      pageHref: 'advertising/',
    },
    digital: {
      index: 'SERVICE 03 / 06',
      cadence: '4–8 WEEKS',
      title: 'Digital Marketing Services',
      summary:
        'Full-funnel online marketing built around your business goals—uniting search visibility, digital advertising, landing experiences, and conversion tracking.',
      deliverables: [
        'Digital Marketing Strategy & Roadmap',
        'Search & Landing Page Optimization',
        'Multi-Channel Funnel Architecture',
        'Analytics & Conversion Reporting',
      ],
      fit: 'Growing businesses in Jharkhand and across India seeking a reliable, measurable digital marketing partner.',
      serviceValue: 'Digital Marketing',
      pageHref: 'digital-marketing/',
    },
    social: {
      index: 'SERVICE 04 / 06',
      cadence: 'MONTHLY RETAINER',
      title: 'Social Media Management',
      summary:
        'Consistent, high-craft Instagram management and social media marketing that builds real brand equity, community engagement, and inbound enquiries.',
      deliverables: [
        'Instagram & Social Content Strategy',
        'Monthly Editorial Calendar & Copywriting',
        'Grid Design, Stories & Community Care',
        'Creator Collaborations & Growth Audits',
      ],
      fit: 'Hospitality, retail, D2C, real estate, and modern businesses wanting a strong, consistent social presence.',
      serviceValue: 'Social Media Management',
      pageHref: 'social-media/',
    },
    content: {
      index: 'SERVICE 05 / 06',
      cadence: '2–5 WEEKS',
      title: 'Content & Video Production',
      summary:
        'Commercial video production, Reels creation, and brand photography directed in-house so every visual asset looks unmistakable and earns attention.',
      deliverables: [
        'Commercial Video & Brand Films',
        'Instagram Reels & Short-Form Video',
        'Product & Architectural Photography',
        'Editing, Motion Graphics & Cutdowns',
      ],
      fit: 'Brands tired of generic templates that want original video and photography built for modern feeds.',
      serviceValue: 'Content & Video Production',
      pageHref: 'content-production/',
    },
    media: {
      index: 'SERVICE 06 / 06',
      cadence: 'ONGOING / SPRINT',
      title: 'Performance Marketing & Paid Ads',
      summary:
        'High-ROI paid advertising across Google Ads and Meta Ads (Facebook & Instagram), pairing sharp ad creative with rigorous lead and revenue tracking.',
      deliverables: [
        'Google Ads Search & Display Campaigns',
        'Meta Ads (Facebook & Instagram) Funnels',
        'Ad Creative Testing & Landing Alignment',
        'ROAS, CPL & Attribution Reporting',
      ],
      fit: 'Businesses ready to turn ad spend into predictable leads, admissions, bookings, or D2C sales.',
      serviceValue: 'Performance Marketing',
      pageHref: 'performance-marketing/',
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
  const dossierPageLink = document.getElementById('dossier-page-link');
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
    if (dossierPageLink && data.pageHref) dossierPageLink.setAttribute('href', data.pageHref);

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

      /* Send brief to hello@theaventus.com via FormSubmit (static-site compatible) */
      fetch('https://formsubmit.co/ajax/hello@theaventus.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          _subject: `New AVENTUS Project Brief (${refId}) — ${companyVal}`,
          name: nameVal,
          email: emailVal,
          company: companyVal,
          timeline: timelineVal,
          capabilities: selectedServices.join(', '),
          message: notesVal,
        }),
      }).catch(() => {
        /* Receipt still displays locally if offline */
      });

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

