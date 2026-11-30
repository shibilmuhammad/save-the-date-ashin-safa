/**
 * Temporary Font Playground Tool (Compact Bottom Dock)
 * Easily removed after choosing fonts.
 */
(function initCompactFontTester() {
  if (document.getElementById('font-tester-dock')) return;

  const FONTS = [
    // Handwriting & Signature Scripts
    { name: 'Ephesis', category: 'handwriting', style: 'cursive', transform: 'none', size: '3.35rem', spacing: '0.02em' },
    { name: 'Birthstone Bounce', category: 'handwriting', style: 'cursive', transform: 'none', size: '3.4rem', spacing: '0.02em' },
    { name: 'Style Script', category: 'handwriting', style: 'cursive', transform: 'none', size: '3.1rem', spacing: '0.02em' },
    { name: 'Allura', category: 'handwriting', style: 'cursive', transform: 'none', size: '3.2rem', spacing: '0.02em' },
    { name: 'Alex Brush', category: 'handwriting', style: 'cursive', transform: 'none', size: '3.0rem', spacing: '0.03em' },
    { name: 'WindSong', category: 'handwriting', style: 'cursive', transform: 'none', size: '3.3rem', spacing: '0.02em' },
    { name: 'Sacramento', category: 'handwriting', style: 'cursive', transform: 'none', size: '2.9rem', spacing: '0.02em' },
    { name: 'Caveat', category: 'handwriting', style: 'cursive', transform: 'none', size: '3.1rem', spacing: '0.02em' },
    { name: 'Great Vibes', category: 'handwriting', style: 'cursive', transform: 'none', size: '2.9rem', spacing: '0.02em' },
    { name: 'Marck Script', category: 'handwriting', style: 'cursive', transform: 'none', size: '2.9rem', spacing: '0.02em' },
    { name: 'Meow Script', category: 'handwriting', style: 'cursive', transform: 'none', size: '3.1rem', spacing: '0.02em' },
    { name: 'Cherish', category: 'handwriting', style: 'cursive', transform: 'none', size: '3.1rem', spacing: '0.02em' },
    { name: 'Pinyon Script', category: 'handwriting', style: 'cursive', transform: 'none', size: '3.1rem', spacing: '0.02em' },
    { name: 'Lavishly Yours', category: 'handwriting', style: 'cursive', transform: 'none', size: '3.3rem', spacing: '0.02em' },

    // Luxury Royal Serifs
    { name: 'Cinzel', category: 'serif', style: 'serif', transform: 'uppercase', size: '2.15rem', spacing: '0.18em' },
    { name: 'Cormorant Garamond', category: 'serif', style: 'serif', transform: 'none', size: '2.6rem', spacing: '0.06em' },
    { name: 'Playfair Display', category: 'serif', style: 'serif', transform: 'none', size: '2.5rem', spacing: '0.04em' },
    { name: 'Italiana', category: 'serif', style: 'serif', transform: 'uppercase', size: '2.2rem', spacing: '0.16em' },
    { name: 'Marcellus', category: 'serif', style: 'serif', transform: 'uppercase', size: '2.2rem', spacing: '0.14em' },
    { name: 'Prata', category: 'serif', style: 'serif', transform: 'none', size: '2.4rem', spacing: '0.06em' },
    { name: 'Montserrat', category: 'serif', style: 'sans-serif', transform: 'uppercase', size: '1.85rem', spacing: '0.24em' }
  ];

  const TARGETS = {
    page1: {
      label: '1. Opening',
      selector: '.opening-names',
      scrollTarget: '#opening-cover',
      previewText: 'Ashin & Alsafa',
      activeFont: 'Ephesis'
    },
    page2: {
      label: '2. Story',
      selector: '.couple-name',
      scrollTarget: '#invitation-section',
      previewText: 'Dr Ashin & Dr Alsafa',
      activeFont: 'Cinzel'
    },
    page3: {
      label: '3. Venue',
      selector: '.venue-name',
      scrollTarget: '#details-section',
      previewText: 'AL-AMAN CONVENTION CENTRE',
      activeFont: 'Cinzel'
    }
  };

  let currentTargetKey = 'page1';
  let currentCategory = 'all';
  let isMinimized = false;

  // Clean old elements if any
  const oldBtn = document.getElementById('font-tester-btn');
  if (oldBtn) oldBtn.remove();
  const oldModal = document.getElementById('font-tester-modal');
  if (oldModal) oldModal.remove();

  // Inject Styles
  const styleEl = document.createElement('style');
  styleEl.id = 'font-tester-styles';
  styleEl.textContent = `
    #font-tester-launcher {
      position: fixed;
      bottom: 20px;
      left: 18px;
      z-index: 999999;
      background: linear-gradient(135deg, #4A0E1A, #7A2437);
      color: #FAF7F2;
      border: 1px solid rgba(212, 175, 55, 0.6);
      padding: 9px 16px;
      border-radius: 26px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      box-shadow: 0 6px 20px rgba(74, 14, 26, 0.45);
      display: none;
      align-items: center;
      gap: 6px;
      transition: all 0.2s ease;
    }
    #font-tester-launcher.is-visible {
      display: flex;
    }

    #font-tester-dock {
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      width: 100%;
      background: rgba(255, 255, 255, 0.97);
      backdrop-filter: blur(24px);
      -webkit-backdrop-filter: blur(24px);
      border-top: 1.5px solid rgba(179, 142, 90, 0.45);
      border-radius: 20px 20px 0 0;
      box-shadow: 0 -8px 32px rgba(0, 0, 0, 0.22);
      z-index: 1000000;
      display: flex;
      flex-direction: column;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      color: #333;
      touch-action: pan-y;
      overscroll-behavior: contain;
      box-sizing: border-box;
      max-height: 235px;
      transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), max-height 0.25s ease;
    }

    #font-tester-dock.is-hidden {
      display: none;
    }

    /* Minimized Compact Strip */
    #font-tester-dock.is-minimized {
      max-height: 52px;
      overflow: hidden;
    }
    #font-tester-dock.is-minimized .ft-body {
      display: none;
    }

    .ft-topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 6px 12px;
      background: #FAF7F2;
      border-bottom: 1px solid rgba(0,0,0,0.06);
      border-radius: 20px 20px 0 0;
      gap: 8px;
    }

    .ft-tabs {
      display: flex;
      gap: 4px;
      flex: 1;
    }
    .ft-tab {
      padding: 6px 10px;
      font-size: 11px;
      font-weight: 700;
      border: 1px solid transparent;
      background: rgba(0,0,0,0.04);
      color: #666;
      border-radius: 12px;
      cursor: pointer;
      white-space: nowrap;
      transition: all 0.15s;
    }
    .ft-tab.is-active {
      background: #4A0E1A;
      color: #FFF;
      box-shadow: 0 2px 6px rgba(74, 14, 26, 0.25);
    }

    .ft-topbar-actions {
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .ft-icon-btn {
      background: rgba(0,0,0,0.06);
      border: none;
      border-radius: 12px;
      width: 28px;
      height: 28px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 13px;
      cursor: pointer;
      color: #555;
    }
    .ft-icon-btn:hover {
      background: rgba(0,0,0,0.12);
      color: #111;
    }

    .ft-body {
      display: flex;
      flex-direction: column;
      padding: 6px 10px 8px;
      gap: 6px;
      overflow: hidden;
    }

    .ft-subbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .ft-filter-group {
      display: flex;
      gap: 4px;
    }
    .ft-filter-chip {
      padding: 3px 8px;
      font-size: 10px;
      font-weight: 600;
      border: 1px solid #DDD;
      border-radius: 10px;
      background: #FFF;
      color: #666;
      cursor: pointer;
    }
    .ft-filter-chip.is-active {
      background: #B38E5A;
      color: #FFF;
      border-color: #B38E5A;
    }

    .ft-quick-stepper {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 11px;
      font-weight: 700;
      color: #4A0E1A;
    }
    .ft-step-btn {
      background: #F0ECE6;
      border: 1px solid #D6CEBE;
      border-radius: 8px;
      padding: 3px 8px;
      font-size: 11px;
      cursor: pointer;
      font-weight: bold;
      color: #4A0E1A;
    }
    .ft-step-btn:hover {
      background: #E4DCCF;
    }

    /* Horizontal Carousel */
    .ft-carousel {
      display: flex;
      overflow-x: auto;
      -webkit-overflow-scrolling: touch;
      gap: 8px;
      padding: 4px 2px 6px;
      overscroll-behavior: contain;
      scroll-snap-type: x mandatory;
    }
    .ft-carousel::-webkit-scrollbar {
      height: 4px;
    }
    .ft-carousel::-webkit-scrollbar-thumb {
      background: rgba(179, 142, 90, 0.4);
      border-radius: 4px;
    }

    .ft-card {
      flex: 0 0 135px;
      height: 68px;
      padding: 6px 10px;
      background: #FAF8F5;
      border: 1.5px solid #E6DFD5;
      border-radius: 12px;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      justify-content: center;
      scroll-snap-align: start;
      transition: all 0.15s ease;
      box-sizing: border-box;
    }
    .ft-card:hover {
      border-color: #B38E5A;
      background: #FFF;
    }
    .ft-card.is-active {
      border-color: #4A0E1A;
      background: #FFF5F2;
      box-shadow: 0 2px 8px rgba(74, 14, 26, 0.15);
      position: relative;
    }
    .ft-card-name {
      font-size: 10px;
      font-weight: 700;
      color: #888;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      margin-bottom: 2px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .ft-card.is-active .ft-card-name {
      color: #4A0E1A;
    }
    .ft-card-sample {
      font-size: 19px;
      color: #4A0E1A;
      line-height: 1.15;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  `;
  document.head.appendChild(styleEl);

  // Create Launcher Button
  const launcher = document.createElement('button');
  launcher.id = 'font-tester-launcher';
  launcher.innerHTML = `🔤 Font Tester`;
  launcher.setAttribute('aria-label', 'Open Font Playground');
  document.body.appendChild(launcher);

  // Create Bottom Dock
  const dock = document.createElement('div');
  dock.id = 'font-tester-dock';
  dock.innerHTML = `
    <div class="ft-topbar">
      <div class="ft-tabs">
        <button class="ft-tab is-active" data-target="page1">1. Opening</button>
        <button class="ft-tab" data-target="page2">2. Story</button>
        <button class="ft-tab" data-target="page3">3. Venue</button>
      </div>
      <div class="ft-topbar-actions">
        <button class="ft-icon-btn" id="ft-minimize-btn" title="Minimize / Expand">&#9662;</button>
        <button class="ft-icon-btn" id="ft-close-btn" title="Close Tester">&times;</button>
      </div>
    </div>

    <div class="ft-body">
      <div class="ft-subbar">
        <div class="ft-filter-group">
          <button class="ft-filter-chip is-active" data-filter="all">All</button>
          <button class="ft-filter-chip" data-filter="handwriting">Handwriting</button>
          <button class="ft-filter-chip" data-filter="serif">Serif</button>
        </div>
        <div class="ft-quick-stepper">
          <button class="ft-step-btn" id="ft-prev-btn">&larr;</button>
          <span id="ft-current-name">Ephesis</span>
          <button class="ft-step-btn" id="ft-next-btn">&rarr;</button>
        </div>
      </div>

      <div class="ft-carousel" id="ft-carousel"></div>
    </div>
  `;
  document.body.appendChild(dock);

  // Stop all touch and scroll propagation inside the dock so it NEVER affects the background page
  ['touchstart', 'touchmove', 'touchend', 'wheel', 'scroll', 'click'].forEach(evt => {
    dock.addEventListener(evt, (e) => {
      e.stopPropagation();
    }, { passive: evt === 'touchstart' || evt === 'touchmove' || evt === 'wheel' });
  });

  // Navigation Logic
  function navigateToTarget(targetKey) {
    currentTargetKey = targetKey;
    const cover = document.getElementById('opening-cover');

    if (targetKey === 'page1') {
      if (cover) {
        cover.style.display = 'flex';
        cover.classList.remove('dissolving');
        document.documentElement.classList.add('cover-locked');
        document.body.classList.add('cover-locked');
      }
      window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
    } else {
      if (cover) {
        cover.style.display = 'none';
        cover.classList.remove('dissolving');
        document.documentElement.classList.remove('cover-locked');
        document.body.classList.remove('cover-locked');
      }

      if (targetKey === 'page2') {
        const invSec = document.getElementById('invitation-section');
        if (invSec) {
          invSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      } else if (targetKey === 'page3') {
        const detSec = document.getElementById('details-section');
        if (detSec) {
          detSec.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
    }
  }

  // Target Tab Clicks
  dock.querySelectorAll('.ft-tab').forEach(tab => {
    tab.addEventListener('click', (e) => {
      e.preventDefault();
      dock.querySelectorAll('.ft-tab').forEach(t => t.classList.remove('is-active'));
      tab.classList.add('is-active');
      navigateToTarget(tab.dataset.target);
      renderCards();
    });
  });

  // Category Filter Clicks
  dock.querySelectorAll('.ft-filter-chip').forEach(chip => {
    chip.addEventListener('click', (e) => {
      e.preventDefault();
      dock.querySelectorAll('.ft-filter-chip').forEach(c => c.classList.remove('is-active'));
      chip.classList.add('is-active');
      currentCategory = chip.dataset.filter;
      renderCards();
    });
  });

  // Minimize / Expand
  const minBtn = dock.querySelector('#ft-minimize-btn');
  minBtn.addEventListener('click', (e) => {
    e.preventDefault();
    isMinimized = !isMinimized;
    if (isMinimized) {
      dock.classList.add('is-minimized');
      minBtn.innerHTML = '&#9652;';
      minBtn.title = 'Expand';
    } else {
      dock.classList.remove('is-minimized');
      minBtn.innerHTML = '&#9662;';
      minBtn.title = 'Minimize';
    }
  });

  // Close to Launcher
  dock.querySelector('#ft-close-btn').addEventListener('click', (e) => {
    e.preventDefault();
    dock.classList.add('is-hidden');
    launcher.classList.add('is-visible');
  });

  // Open from Launcher
  launcher.addEventListener('click', (e) => {
    e.preventDefault();
    dock.classList.remove('is-hidden');
    launcher.classList.remove('is-visible');
    renderCards();
  });

  // Stepper Previous / Next
  dock.querySelector('#ft-prev-btn').addEventListener('click', (e) => {
    e.preventDefault();
    stepFont(-1);
  });
  dock.querySelector('#ft-next-btn').addEventListener('click', (e) => {
    e.preventDefault();
    stepFont(1);
  });

  function stepFont(delta) {
    const activeFonts = FONTS.filter(f => currentCategory === 'all' || f.category === currentCategory);
    const targetConfig = TARGETS[currentTargetKey];
    let idx = activeFonts.findIndex(f => f.name === targetConfig.activeFont);
    if (idx === -1) idx = 0;
    let nextIdx = (idx + delta + activeFonts.length) % activeFonts.length;
    applyFont(activeFonts[nextIdx]);
  }

  // Apply Font
  function applyFont(fontObj) {
    const targetConfig = TARGETS[currentTargetKey];
    targetConfig.activeFont = fontObj.name;

    const els = document.querySelectorAll(targetConfig.selector);
    els.forEach(el => {
      el.style.fontFamily = `'${fontObj.name}', ${fontObj.style}`;
      if (fontObj.category === 'handwriting') {
        el.style.textTransform = 'none';
        if (currentTargetKey === 'page1') {
          el.style.fontSize = fontObj.size;
          const amp = el.querySelector('.opening-names-amp');
          if (amp) amp.style.fontFamily = `'${fontObj.name}', ${fontObj.style}`;
        }
      } else {
        if (currentTargetKey === 'page3' || currentTargetKey === 'page1') {
          el.style.textTransform = fontObj.transform;
          if (currentTargetKey === 'page1') {
            el.style.fontSize = fontObj.size;
            const amp = el.querySelector('.opening-names-amp');
            if (amp) amp.style.fontFamily = `'Cormorant Garamond', serif`;
          }
        }
      }
    });

    const nameDisplay = dock.querySelector('#ft-current-name');
    if (nameDisplay) nameDisplay.textContent = fontObj.name;

    renderCards();
  }

  // Render Horizontal Cards
  function renderCards() {
    const carousel = dock.querySelector('#ft-carousel');
    carousel.innerHTML = '';

    const targetConfig = TARGETS[currentTargetKey];
    const filteredFonts = FONTS.filter(f => currentCategory === 'all' || f.category === currentCategory);

    filteredFonts.forEach(fontObj => {
      const isActive = targetConfig.activeFont === fontObj.name;
      const card = document.createElement('div');
      card.className = `ft-card ${isActive ? 'is-active' : ''}`;

      card.innerHTML = `
        <span class="ft-card-name">${fontObj.name}</span>
        <span class="ft-card-sample" style="font-family: '${fontObj.name}', ${fontObj.style}; text-transform: ${fontObj.transform};">
          ${targetConfig.previewText}
        </span>
      `;

      card.addEventListener('click', (e) => {
        e.preventDefault();
        applyFont(fontObj);
      });

      carousel.appendChild(card);

      if (isActive) {
        setTimeout(() => {
          card.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        }, 50);
      }
    });

    const nameDisplay = dock.querySelector('#ft-current-name');
    if (nameDisplay) nameDisplay.textContent = targetConfig.activeFont;
  }

  renderCards();
})();
