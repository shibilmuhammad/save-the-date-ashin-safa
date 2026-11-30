/**
 * Temporary Font Playground Tool
 * Can be safely removed after choosing the desired fonts.
 */
(function initFontTester() {
  if (document.getElementById('font-tester-root')) return;

  const FONTS = [
    // Handwriting & Signature Scripts
    { name: 'Ephesis', category: 'handwriting', style: 'cursive', transform: 'none', size: '3.2rem', spacing: '0.02em' },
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
      label: 'Page 1: Ashin & Alsafa',
      selector: '.opening-names',
      scrollTarget: '#opening-screen',
      previewText: 'Ashin & Alsafa',
      activeFont: 'Ephesis'
    },
    page2: {
      label: 'Page 2: Dr Ashin & Dr Alsafa',
      selector: '.couple-name',
      scrollTarget: '#invitation-section',
      previewText: 'Dr Ashin & Dr Alsafa',
      activeFont: 'Cinzel'
    },
    page3: {
      label: 'Page 3: Venue Name',
      selector: '.venue-name',
      scrollTarget: '#details-section',
      previewText: 'AL-AMAN CONVENTION CENTRE',
      activeFont: 'Cinzel'
    }
  };

  let currentTargetKey = 'page1';
  let currentCategory = 'all';

  // Inject UI Styles
  const styleEl = document.createElement('style');
  styleEl.id = 'font-tester-styles';
  styleEl.textContent = `
    #font-tester-btn {
      position: fixed;
      bottom: 24px;
      left: 20px;
      z-index: 99999;
      background: linear-gradient(135deg, #4A0E1A, #7A2437);
      color: #FAF7F2;
      border: 1px solid rgba(212, 175, 55, 0.6);
      padding: 10px 18px;
      border-radius: 30px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      font-size: 14px;
      font-weight: 600;
      letter-spacing: 0.04em;
      cursor: pointer;
      box-shadow: 0 8px 24px rgba(74, 14, 26, 0.4), 0 0 12px rgba(212, 175, 55, 0.3);
      display: flex;
      align-items: center;
      gap: 8px;
      transition: all 0.25s ease;
    }
    #font-tester-btn:hover {
      transform: translateY(-2px) scale(1.03);
      box-shadow: 0 12px 28px rgba(74, 14, 26, 0.5), 0 0 16px rgba(212, 175, 55, 0.5);
    }
    #font-tester-btn span.badge {
      background: #B38E5A;
      color: #FFF;
      font-size: 10px;
      padding: 2px 6px;
      border-radius: 10px;
      text-transform: uppercase;
      font-weight: 700;
    }

    #font-tester-modal {
      display: none;
      position: fixed;
      bottom: 80px;
      left: 20px;
      width: calc(100vw - 40px);
      max-width: 440px;
      max-height: 75vh;
      background: rgba(255, 255, 255, 0.96);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      border: 1px solid rgba(179, 142, 90, 0.4);
      border-radius: 20px;
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.35);
      z-index: 100000;
      flex-direction: column;
      overflow: hidden;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      color: #333;
      animation: ftSlideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1);
    }
    #font-tester-modal.is-open {
      display: flex;
    }
    @keyframes ftSlideUp {
      from { opacity: 0; transform: translateY(16px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .ft-header {
      padding: 14px 18px;
      background: #FAF7F2;
      border-bottom: 1px solid rgba(0,0,0,0.08);
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .ft-title {
      font-size: 15px;
      font-weight: 700;
      color: #4A0E1A;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .ft-close {
      background: none;
      border: none;
      font-size: 20px;
      color: #777;
      cursor: pointer;
      padding: 0 6px;
      line-height: 1;
    }

    .ft-target-tabs {
      display: flex;
      background: #F3EFEA;
      padding: 4px;
      border-bottom: 1px solid rgba(0,0,0,0.06);
      gap: 4px;
    }
    .ft-tab {
      flex: 1;
      padding: 8px 4px;
      font-size: 12px;
      font-weight: 600;
      border: none;
      background: none;
      color: #666;
      border-radius: 8px;
      cursor: pointer;
      text-align: center;
      transition: all 0.2s;
    }
    .ft-tab.is-active {
      background: #FFF;
      color: #4A0E1A;
      box-shadow: 0 2px 6px rgba(0,0,0,0.08);
    }

    .ft-filter-bar {
      padding: 8px 14px;
      display: flex;
      gap: 6px;
      background: #FFF;
      border-bottom: 1px solid #EEE;
    }
    .ft-filter-btn {
      padding: 4px 10px;
      font-size: 11px;
      border: 1px solid #DDD;
      border-radius: 14px;
      background: #FFF;
      cursor: pointer;
      color: #555;
    }
    .ft-filter-btn.is-active {
      background: #4A0E1A;
      color: #FFF;
      border-color: #4A0E1A;
    }

    .ft-font-list {
      flex: 1;
      overflow-y: auto;
      padding: 10px 14px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .ft-font-card {
      padding: 10px 14px;
      background: #FAFAFA;
      border: 1px solid #E5E5E5;
      border-radius: 12px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: space-between;
      transition: all 0.18s ease;
    }
    .ft-font-card:hover {
      background: #FFF;
      border-color: #B38E5A;
      transform: translateX(3px);
    }
    .ft-font-card.is-selected {
      border-color: #4A0E1A;
      background: #FFF7F5;
      box-shadow: 0 2px 8px rgba(74, 14, 26, 0.12);
    }
    .ft-font-info {
      display: flex;
      flex-direction: column;
      gap: 2px;
      flex: 1;
    }
    .ft-font-name {
      font-size: 12px;
      font-weight: 700;
      color: #888;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .ft-font-preview {
      font-size: 24px;
      color: #4A0E1A;
      line-height: 1.25;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .ft-check-mark {
      color: #4A0E1A;
      font-weight: bold;
      font-size: 18px;
      display: none;
      padding-left: 10px;
    }
    .ft-font-card.is-selected .ft-check-mark {
      display: inline-block;
    }

    .ft-footer {
      padding: 12px 16px;
      background: #FAF7F2;
      border-top: 1px solid rgba(0,0,0,0.08);
      font-size: 12px;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .ft-current-summary {
      color: #4A0E1A;
      font-weight: 600;
      line-height: 1.3;
    }
    .ft-current-summary small {
      display: block;
      color: #888;
      font-weight: 400;
      font-size: 10px;
    }
    .ft-scroll-btn {
      padding: 6px 12px;
      background: #B38E5A;
      color: #FFF;
      border: none;
      border-radius: 8px;
      font-size: 11px;
      font-weight: 600;
      cursor: pointer;
    }
  `;
  document.head.appendChild(styleEl);

  // Create Button
  const btn = document.createElement('button');
  btn.id = 'font-tester-btn';
  btn.innerHTML = `🔤 Font Tester <span class="badge">Play</span>`;
  btn.setAttribute('aria-label', 'Open Font Playground');
  document.body.appendChild(btn);

  // Create Modal
  const modal = document.createElement('div');
  modal.id = 'font-tester-modal';
  modal.innerHTML = `
    <div class="ft-header">
      <div class="ft-title">🔤 Live Font Playground</div>
      <button class="ft-close" id="ft-close-btn" aria-label="Close">&times;</button>
    </div>

    <div class="ft-target-tabs">
      <button class="ft-tab is-active" data-target="page1">1. Opening Names</button>
      <button class="ft-tab" data-target="page2">2. Story Names</button>
      <button class="ft-tab" data-target="page3">3. Venue</button>
    </div>

    <div class="ft-filter-bar">
      <button class="ft-filter-btn is-active" data-filter="all">All (21)</button>
      <button class="ft-filter-btn" data-filter="handwriting">Handwriting (14)</button>
      <button class="ft-filter-btn" data-filter="serif">Luxury Serif (7)</button>
    </div>

    <div class="ft-font-list" id="ft-font-list"></div>

    <div class="ft-footer">
      <div class="ft-current-summary" id="ft-summary">
        Active: <span id="ft-active-name">Ephesis</span>
        <small>Click any font to preview instantly</small>
      </div>
      <button class="ft-scroll-btn" id="ft-scroll-btn">View On Page</button>
    </div>
  `;
  document.body.appendChild(modal);

  // Toggle Modal
  btn.addEventListener('click', () => {
    modal.classList.toggle('is-open');
    if (modal.classList.contains('is-open')) {
      renderFontList();
    }
  });

  modal.querySelector('#ft-close-btn').addEventListener('click', () => {
    modal.classList.remove('is-open');
  });

  // Target Tabs
  modal.querySelectorAll('.ft-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      modal.querySelectorAll('.ft-tab').forEach(t => t.classList.remove('is-active'));
      tab.classList.add('is-active');
      currentTargetKey = tab.dataset.target;
      renderFontList();
      scrollToCurrentTarget();
    });
  });

  // Category Filter
  modal.querySelectorAll('.ft-filter-btn').forEach(fBtn => {
    fBtn.addEventListener('click', () => {
      modal.querySelectorAll('.ft-filter-btn').forEach(b => b.classList.remove('is-active'));
      fBtn.classList.add('is-active');
      currentCategory = fBtn.dataset.filter;
      renderFontList();
    });
  });

  // Scroll Button
  modal.querySelector('#ft-scroll-btn').addEventListener('click', () => {
    scrollToCurrentTarget();
  });

  function scrollToCurrentTarget() {
    const targetConfig = TARGETS[currentTargetKey];
    if (currentTargetKey === 'page1') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      // If cover is locked, unlock it so user can see section 2 or 3
      if (document.body.classList.contains('cover-locked')) {
        document.body.classList.remove('cover-locked');
        document.documentElement.classList.remove('cover-locked');
      }
      const el = document.querySelector(targetConfig.scrollTarget);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  }

  // Apply Font to target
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

    const activeNameEl = modal.querySelector('#ft-active-name');
    if (activeNameEl) activeNameEl.textContent = `${fontObj.name} (${targetConfig.label.split(':')[0]})`;

    renderFontList();
  }

  // Render Font Cards
  function renderFontList() {
    const listEl = modal.querySelector('#ft-font-list');
    listEl.innerHTML = '';

    const targetConfig = TARGETS[currentTargetKey];
    const filteredFonts = FONTS.filter(f => currentCategory === 'all' || f.category === currentCategory);

    filteredFonts.forEach(fontObj => {
      const isSelected = targetConfig.activeFont === fontObj.name;
      const card = document.createElement('div');
      card.className = `ft-font-card ${isSelected ? 'is-selected' : ''}`;
      
      const sampleText = targetConfig.previewText;
      const previewTransform = fontObj.transform;

      card.innerHTML = `
        <div class="ft-font-info">
          <span class="ft-font-name">${fontObj.name} &bull; ${fontObj.category}</span>
          <span class="ft-font-preview" style="font-family: '${fontObj.name}', ${fontObj.style}; text-transform: ${previewTransform};">
            ${sampleText}
          </span>
        </div>
        <div class="ft-check-mark">&#10003;</div>
      `;

      card.addEventListener('click', () => {
        applyFont(fontObj);
      });

      listEl.appendChild(card);
    });

    const activeNameEl = modal.querySelector('#ft-active-name');
    if (activeNameEl) activeNameEl.textContent = `${targetConfig.activeFont}`;
  }

  // Initial list render
  renderFontList();
})();
