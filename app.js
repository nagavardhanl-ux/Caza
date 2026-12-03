(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Mobile drawer & desktop dropdowns
  const menuBtn = document.getElementById('mobile-menu-toggle');
  const drawer = document.getElementById('mobile-drawer');
  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', () => {
      const isOpen = !drawer.hidden;
      drawer.hidden = isOpen;
      menuBtn.setAttribute('aria-expanded', String(!isOpen));
    });
  }

  document.querySelectorAll('.nav-dropdown-trigger').forEach((btn) => {
    btn.addEventListener('click', () => {
      const wrap = btn.closest('.nav-dropdown-wrap');
      const wasOpen = wrap.classList.contains('is-open');
      document.querySelectorAll('.nav-dropdown-wrap.is-open').forEach((el) => {
        el.classList.remove('is-open');
        el.querySelector('.nav-dropdown-trigger')?.setAttribute('aria-expanded', 'false');
      });
      if (!wasOpen) {
        wrap.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.nav-dropdown-wrap')) {
      document.querySelectorAll('.nav-dropdown-wrap.is-open').forEach((el) => {
        el.classList.remove('is-open');
        el.querySelector('.nav-dropdown-trigger')?.setAttribute('aria-expanded', 'false');
      });
    }
  });

  // 2. Scroll reveal
  const revealEls = document.querySelectorAll('.reveal-on-scroll');
  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    const revealObs = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach((el) => revealObs.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // 3. Hero 3-state looping mockup
  const heroStates = Array.from(document.querySelectorAll('[data-hero-state]'));
  const heroDots = Array.from(document.querySelectorAll('.hero-state-dots .state-dot'));
  const heroPauseBtn = document.getElementById('hero-pause-btn');
  let heroIndex = 0;
  let heroPaused = prefersReducedMotion;
  let heroTimer = null;

  function showHeroState(index) {
    heroIndex = index % heroStates.length;
    heroStates.forEach((el, i) => el.classList.toggle('is-active', i === heroIndex));
    heroDots.forEach((dot, i) => dot.classList.toggle('is-active', i === heroIndex));
  }

  function updateHeroPauseUI() {
    if (!heroPauseBtn) return;
    const label = heroPauseBtn.querySelector('.pause-label');
    if (label) label.textContent = heroPaused ? 'Play' : 'Pause';
    heroPauseBtn.setAttribute('aria-label', heroPaused ? 'Play product preview' : 'Pause product preview');
  }

  function startHeroLoop() {
    if (heroTimer) clearInterval(heroTimer);
    if (heroPaused) return;
    heroTimer = setInterval(() => {
      showHeroState(heroIndex + 1);
    }, 3400);
  }

  if (heroPauseBtn) {
    updateHeroPauseUI();
    heroPauseBtn.addEventListener('click', () => {
      heroPaused = !heroPaused;
      updateHeroPauseUI();
      if (heroPaused) {
        clearInterval(heroTimer);
      } else {
        showHeroState(heroIndex + 1);
        startHeroLoop();
      }
    });
  }
  startHeroLoop();

  // 4. How it works: sticky scroll + mobile stacked mockups
  const steps = Array.from(document.querySelectorAll('.workflow-step'));
  const panels = Array.from(document.querySelectorAll('[data-step-panel]'));

  // Populate mobile mockups under each step
  steps.forEach((stepEl) => {
    const key = stepEl.dataset.step;
    const sourcePanel = panels.find((p) => p.dataset.stepPanel === key);
    const mobileSlot = stepEl.querySelector('.mobile-step-mockup');
    if (sourcePanel && mobileSlot) {
      const miniWin = document.createElement('div');
      miniWin.className = 'app-window';
      const clone = sourcePanel.cloneNode(true);
      clone.classList.add('is-active');
      const stage = document.createElement('div');
      stage.className = 'workflow-stage';
      stage.appendChild(clone);
      miniWin.appendChild(stage);
      mobileSlot.appendChild(miniWin);
    }
  });

  function activateStep(stepKey) {
    steps.forEach((stepEl) => {
      const active = stepEl.dataset.step === stepKey;
      stepEl.classList.toggle('is-active', active);
      stepEl.querySelector('.step-trigger')?.setAttribute('aria-expanded', String(active));
    });
    panels.forEach((panel) => {
      panel.classList.toggle('is-active', panel.dataset.stepPanel === stepKey);
    });
  }

  steps.forEach((stepEl) => {
    stepEl.querySelector('.step-trigger')?.addEventListener('click', () => {
      activateStep(stepEl.dataset.step);
    });
  });

  // Steps open on click only (accordion), so the page does not jump while scrolling.

  // 5. Buying signals feed animation
  const signalsFeed = document.getElementById('signals-feed');
  const signalsPauseBtn = document.getElementById('signals-pause-btn');
  let signalsPaused = prefersReducedMotion;
  let signalsTimer = null;

  const signalStates = [
    { company: 'Northstar Logistics', signal: 'Trigger event', detail: 'New VP of Supply Chain appointed' },
    { company: 'Kestrel Cloud', signal: 'Tech stack', detail: 'Runs several disconnected SaaS tools' },
    { company: 'Alder Systems', signal: 'Financial readiness', detail: 'Series B funding closed' }
  ];
  let signalIndex = 0;

  function cycleSignals() {
    if (!signalsFeed) return;
    const cards = Array.from(signalsFeed.querySelectorAll('.signal-card'));
    if (cards.length < 2) return;
    signalIndex = (signalIndex + 1) % cards.length;
    const targetCard = cards.find((c) => Number(c.dataset.signalCard) === signalIndex);
    if (!targetCard) return;

    cards.forEach((card) => {
      const idx = Number(card.dataset.signalCard);
      const isFlagged = idx === signalIndex;
      card.classList.toggle('is-flagged', isFlagged);
      const badge = card.querySelector('.signal-card-top span:last-child');
      const chip = card.querySelector('.signal-card-meta span:first-child');
      if (badge) {
        if (isFlagged) {
          badge.className = 'flagged-badge';
          badge.innerHTML = '<span class="red-dot" aria-hidden="true"></span>Signal match';
        } else {
          badge.className = 'muted-tag';
          badge.textContent = 'Checking';
        }
      }
      if (chip) {
        chip.className = isFlagged ? 'cyan-chip' : 'grey-chip-sm';
        chip.textContent = signalStates[idx].signal;
      }
    });

    signalsFeed.prepend(targetCard);
  }

  function updateSignalsPauseUI() {
    if (!signalsPauseBtn) return;
    const label = signalsPauseBtn.querySelector('.pause-label');
    if (label) label.textContent = signalsPaused ? 'Play' : 'Pause';
    signalsPauseBtn.setAttribute('aria-label', signalsPaused ? 'Play signal matches' : 'Pause signal matches');
  }

  function startSignalsLoop() {
    if (signalsTimer) clearInterval(signalsTimer);
    if (signalsPaused) return;
    signalsTimer = setInterval(cycleSignals, 3200);
  }

  if (signalsPauseBtn) {
    updateSignalsPauseUI();
    signalsPauseBtn.addEventListener('click', () => {
      signalsPaused = !signalsPaused;
      updateSignalsPauseUI();
      if (signalsPaused) {
        clearInterval(signalsTimer);
      } else {
        cycleSignals();
        startSignalsLoop();
      }
    });
  }
  startSignalsLoop();

  // 6. Section 7: One workspace accessible tabs (selection follows focus)
  const tablist = document.querySelector('.workspace-tablist');
  const tabs = Array.from(document.querySelectorAll('.workspace-tab'));
  const tabPanels = Array.from(document.querySelectorAll('.workspace-panel'));

  function selectTab(tab) {
    tabs.forEach((t) => {
      const selected = t === tab;
      t.setAttribute('aria-selected', String(selected));
      t.setAttribute('tabindex', selected ? '0' : '-1');
    });
    tabPanels.forEach((panel) => {
      const match = panel.getAttribute('aria-labelledby') === tab.id;
      panel.hidden = !match;
      if (match) {
        panel.setAttribute('tabindex', '0');
      } else {
        panel.removeAttribute('tabindex');
      }
    });
    tab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  if (tablist && tabs.length) {
    tabs.forEach((tab, idx) => {
      tab.setAttribute('tabindex', idx === 0 ? '0' : '-1');
      tab.addEventListener('click', () => selectTab(tab));
      tab.addEventListener('keydown', (e) => {
        let nextIdx = null;
        if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = tabs.length - 1;

        if (nextIdx !== null) {
          e.preventDefault();
          tabs[nextIdx].focus();
          selectTab(tabs[nextIdx]);
        }
      });
    });
  }
})();
