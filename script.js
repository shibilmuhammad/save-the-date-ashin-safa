/**
 * Wedding Ceremony — Dr Ashin & Dr Alsafa
 * Smooth Dissolve Opening Screen, Falling Burgundy Petals & Leaves, Background Audio & Calendar Integration
 */

let triggerPetalShower = () => {};
let addPublicWish = () => {};

document.addEventListener('DOMContentLoaded', () => {
  // Enforce manual scroll restoration so page always starts at top
  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }
  window.scrollTo(0, 0);

  // Initialize music player immediately so audio loads and plays from the opening screen
  initMusicPlayer();
  initOpeningCover();
  initOpeningTilt();
  initPetalAnimation();
  initScrollTransitions();
  initNavigation();
  initCalendarAction();
  initRSVPForm();
  initWishesShowcase();
});

/* ==========================================================================
   3D PERSPECTIVE TILT ON OPENING CARD
   ========================================================================== */
function initOpeningTilt() {
  const card = document.querySelector('.opening-card');
  const cover = document.getElementById('opening-cover');
  if (!card || !cover) return;

  let isTouch = false;
  window.addEventListener('touchstart', () => { isTouch = true; }, { passive: true });

  cover.addEventListener('mousemove', (e) => {
    if (isTouch) return;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    const tiltX = (y / (rect.height / 2)) * -3.5;
    const tiltY = (x / (rect.width / 2)) * 3.5;
    card.style.transform = `perspective(1000px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg)`;
  });

  cover.addEventListener('mouseleave', () => {
    card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg)';
    card.style.transition = 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)';
  });

  cover.addEventListener('mouseenter', () => {
    card.style.transition = 'transform 0.1s ease-out';
  });
}

/* ==========================================================================
   1. EXCLUSIVE OPENING COVER — SMOOTH DISSOLVE TO INVITATION
   ========================================================================== */
function initOpeningCover() {
  const openingCover = document.getElementById('opening-cover');
  const bgAudio = document.getElementById('bg-audio');
  const musicBtn = document.getElementById('music-btn');
  if (!openingCover) return;

  let isCoverActive = true;
  let isDissolving = false;

  function dissolveCover() {
    if (isDissolving || !isCoverActive) return;
    isDissolving = true;

    // Pin viewport strictly to the top
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;

    // Trigger smooth CSS dissolve crossfade & celebratory petal shower
    openingCover.classList.add('dissolving');
    triggerPetalShower(22);

    // Softly start background music if not already playing
    if (bgAudio && musicBtn && bgAudio.paused) {
      bgAudio.volume = 0.55;
      bgAudio.play()
        .then(() => {
          musicBtn.classList.add('playing');
          musicBtn.setAttribute('aria-label', 'Pause background music');
        })
        .catch(() => {});
    }

    // Cleanly remove cover and unlock normal scrolling ONLY after the dissolve transition has completely finished
    setTimeout(() => {
      openingCover.style.display = 'none';
      document.documentElement.classList.remove('cover-locked');
      document.body.classList.remove('cover-locked');
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
      isCoverActive = false;
      isDissolving = false;
    }, 1200);
  }

  // Handle URL param for instant testing
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get('dissolve') === '1') {
    openingCover.style.display = 'none';
    document.documentElement.classList.remove('cover-locked');
    document.body.classList.remove('cover-locked');
    
    if (urlParams.get('test_view') === 'couple') {
      const invSec = document.getElementById('invitation-section');
      if (invSec) invSec.style.display = 'none';
    } else if (urlParams.get('test_view') === 'details') {
      const invSec = document.getElementById('invitation-section');
      const cplSec = document.getElementById('couple-section');
      if (invSec) invSec.style.display = 'none';
      if (cplSec) cplSec.style.display = 'none';
    }

    window.scrollTo(0, 0);
    isCoverActive = false;
  }

  // Trigger dissolve on click / tap anywhere on cover (ignore font tester tool)
  openingCover.addEventListener('click', (e) => {
    if (e.target && (e.target.closest('#font-tester-dock') || e.target.closest('#font-tester-btn') || e.target.closest('#font-tester-modal'))) return;
    e.preventDefault();
    dissolveCover();
  });

  // Prevent any background scroll while cover or dissolve is active, and trigger dissolve
  window.addEventListener('wheel', (e) => {
    if (e.target && (e.target.closest('#font-tester-dock') || e.target.closest('#font-tester-btn') || e.target.closest('#font-tester-modal'))) return;
    if (isCoverActive) {
      if (e.cancelable) e.preventDefault();
      dissolveCover();
    }
  }, { passive: false });

  // Prevent background scroll and trigger dissolve on touch swipe on mobile
  let touchStartY = 0;
  window.addEventListener('touchstart', (e) => {
    if (e.target && (e.target.closest('#font-tester-dock') || e.target.closest('#font-tester-btn') || e.target.closest('#font-tester-modal'))) return;
    if (isCoverActive && e.touches && e.touches.length > 0) {
      touchStartY = e.touches[0].clientY;
    }
  }, { passive: true });

  window.addEventListener('touchmove', (e) => {
    if (e.target && (e.target.closest('#font-tester-dock') || e.target.closest('#font-tester-btn') || e.target.closest('#font-tester-modal'))) return;
    if (isCoverActive) {
      if (e.cancelable) e.preventDefault();
      if (e.touches && e.touches.length > 0) {
        const currentY = e.touches[0].clientY;
        if (Math.abs(touchStartY - currentY) > 8) {
          dissolveCover();
        }
      }
    }
  }, { passive: false });

  // Trigger dissolve on keyboard navigation keys
  window.addEventListener('keydown', (e) => {
    if (isCoverActive && ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' ', 'Enter'].includes(e.key)) {
      if (e.cancelable) e.preventDefault();
      dissolveCover();
    }
  });
}

/* ==========================================================================
   2. CONTINUOUS REALISTIC FALLING BURGUNDY PETAL & LEAF ANIMATION
      Features Dynamic Scroll Gusts & Flurries Between Pages
   ========================================================================== */
function initPetalAnimation() {
  const canvas = document.getElementById('petals-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const particleSrcs = [
    'images/petal_1.png',
    'images/petal_2.png',
    'images/petal_3.png',
    'images/petal_4.png',
    'images/petal_5.png',
    'images/leaf_silver_2.png'
  ];

  const particleImages = [];
  let imagesLoaded = 0;

  particleSrcs.forEach((src) => {
    const img = new Image();
    img.src = src;
    img.onload = () => {
      imagesLoaded++;
      if (imagesLoaded === particleSrcs.length) {
        startParticles();
      }
    };
    img.onerror = () => {
      imagesLoaded++;
      if (imagesLoaded === particleSrcs.length) {
        startParticles();
      }
    };
    particleImages.push(img);
  });

  let width = 0;
  let height = 0;
  let dpr = 1;

  function resizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);
  }

  window.addEventListener('resize', resizeCanvas, { passive: true });
  resizeCanvas();

  const isMobile = window.innerWidth < 768;
  const baseCount = isMobile ? 36 : 52;
  const maxCount = isMobile ? 85 : 125;
  const particles = [];
  let scrollBoost = 0;

  class Particle {
    constructor(initialSpawn = false, isShower = false) {
      this.reset(initialSpawn, isShower);
    }

    reset(initialSpawn = false, isShower = false) {
      this.img = particleImages[Math.floor(Math.random() * particleImages.length)];
      // Dainty, delicate size: 12px to 20px (matching original elegant proportions)
      this.size = Math.random() * 8 + 12;
      this.x = Math.random() * (width + 80) - 40;
      
      if (initialSpawn) {
        this.y = Math.random() * height;
      } else if (isShower) {
        this.y = -20 - Math.random() * 120;
      } else {
        this.y = -40 - Math.random() * 80;
      }

      this.speedY = Math.random() * 1.05 + 0.85; // 0.85 - 1.9 px/frame
      this.swayAngle = Math.random() * Math.PI * 2;
      this.swaySpeed = Math.random() * 0.018 + 0.009;
      this.swayWidth = Math.random() * 1.5 + 0.6;

      this.rotation = Math.random() * Math.PI * 2;
      this.rotationSpeed = (Math.random() - 0.5) * 0.032;

      this.flip = Math.random() * Math.PI * 2;
      this.flipSpeed = Math.random() * 0.032 + 0.016;

      this.opacity = Math.random() * 0.35 + 0.65; // 0.65 - 1.0
      this.speedFactor = Math.random() * 0.8 + 0.6;
    }

    update() {
      // Base falling speed plus dynamic scroll velocity boost
      const effectiveSpeed = this.speedY + (scrollBoost * this.speedFactor);
      this.y += effectiveSpeed;
      
      this.swayAngle += this.swaySpeed + (scrollBoost * 0.004);
      this.x += Math.sin(this.swayAngle) * (this.swayWidth + scrollBoost * 0.3);
      
      this.rotation += this.rotationSpeed + (scrollBoost * 0.007);
      this.flip += this.flipSpeed + (scrollBoost * 0.009);

      if (this.y > height + 60) {
        // Naturally prune burst particles until base count is reached
        if (particles.length > baseCount) {
          return false;
        }
        this.reset(false);
      }
      if (this.x < -80) this.x = width + 60;
      if (this.x > width + 80) this.x = -60;
      return true;
    }

    draw(context) {
      if (!this.img || !this.img.complete || !this.img.naturalWidth) return;

      context.save();
      context.translate(this.x, this.y);
      context.rotate(this.rotation);
      
      const scaleX = Math.cos(this.flip);
      context.scale(scaleX, 1);
      context.globalAlpha = this.opacity;

      const drawSize = this.size;
      context.drawImage(
        this.img,
        -drawSize / 2,
        -drawSize / 2,
        drawSize,
        drawSize
      );

      context.restore();
    }
  }

  // Connect global shower trigger for transitions
  triggerPetalShower = function(count = 24) {
    scrollBoost = Math.min(scrollBoost + 3.8, 6.2);
    const targetCount = Math.min(count, maxCount - particles.length);
    for (let i = 0; i < targetCount; i++) {
      particles.push(new Particle(false, true));
    }
  };

  // Scroll listener: generates dynamic flurries of falling leaves & petals when scrolling between pages
  let lastScrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
  let lastScrollTime = Date.now();
  let scrollThrottle = 0;

  window.addEventListener('scroll', () => {
    const now = Date.now();
    const currentY = window.pageYOffset || document.documentElement.scrollTop || 0;
    const deltaY = Math.abs(currentY - lastScrollY);
    const dt = Math.max(now - lastScrollTime, 16);
    
    // Speed in px per animation frame
    const speed = (deltaY / dt) * 16;
    scrollBoost = Math.min(scrollBoost + speed * 0.14, 6.5);

    // Burst extra leaves and petals as user scrolls between pages
    if (deltaY > 12 && now - scrollThrottle > 50 && particles.length < maxCount) {
      scrollThrottle = now;
      const countToSpawn = Math.min(Math.floor(deltaY / 18) + 2, 6);
      for (let i = 0; i < countToSpawn; i++) {
        particles.push(new Particle(false, true));
      }
    }

    lastScrollY = currentY;
    lastScrollTime = now;
  }, { passive: true });

  function startParticles() {
    for (let i = 0; i < baseCount; i++) {
      particles.push(new Particle(true));
    }

    function render() {
      ctx.clearRect(0, 0, width, height);

      // Smooth decay of scroll boost back to ambient drift
      if (scrollBoost > 0.01) {
        scrollBoost *= 0.94;
      } else {
        scrollBoost = 0;
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const alive = particles[i].update();
        if (!alive) {
          particles.splice(i, 1);
        } else {
          particles[i].draw(ctx);
        }
      }

      requestAnimationFrame(render);
    }

    render();
  }
}

/* ==========================================================================
   3. SCROLL TRANSITIONS & FLORAL PARALLAX
   ========================================================================== */
function initScrollTransitions() {
  const animatedElements = document.querySelectorAll('.fade-in-up');

  const observerOptions = {
    root: null,
    rootMargin: '120px 0px 120px 0px',
    threshold: 0.1
  };

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      }
    });
  }, observerOptions);

  animatedElements.forEach((el) => {
    observer.observe(el);
  });
}

/* ==========================================================================
   4. FLOATING MUSIC PLAYER CONTROL & AUTOPLAY MANAGER
   ========================================================================== */
let globalPlayAudio = null;

function initMusicPlayer() {
  const musicBtn = document.getElementById('music-btn');
  const bgAudio = document.getElementById('bg-audio');
  if (!musicBtn || !bgAudio) return;

  let hasStartedOnce = false;

  function updatePlayState(playing) {
    if (playing) {
      musicBtn.classList.add('playing');
      musicBtn.setAttribute('aria-label', 'Pause background music');
    } else {
      musicBtn.classList.remove('playing');
      musicBtn.setAttribute('aria-label', 'Play background music');
    }
  }

  function playAudio() {
    bgAudio.volume = 0.55;
    if (!hasStartedOnce) {
      try {
        bgAudio.currentTime = 0;
      } catch (e) {}
    }

    const playPromise = bgAudio.play();
    if (playPromise !== undefined) {
      return playPromise
        .then(() => {
          hasStartedOnce = true;
          updatePlayState(true);
          cleanupAutoplayListeners();
          return true;
        })
        .catch(() => {
          updatePlayState(false);
          return false;
        });
    }
    return Promise.resolve(false);
  }

  globalPlayAudio = playAudio;

  function pauseAudio() {
    bgAudio.pause();
    updatePlayState(false);
  }

  function toggleAudio() {
    if (!bgAudio.paused) {
      pauseAudio();
    } else {
      playAudio();
    }
  }

  // Synchronize button visual state with audio element events
  bgAudio.addEventListener('play', () => updatePlayState(true));
  bgAudio.addEventListener('pause', () => updatePlayState(false));

  musicBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleAudio();
  });

  // 1. Immediately attempt autoplay on initial page load & window load
  playAudio();
  window.addEventListener('load', () => {
    if (bgAudio.paused) {
      playAudio();
    }
  });

  // 2. Seamless user interaction fallback:
  // Modern browsers restrict unmuted sound until the user interacts with the page.
  // The moment the user touches, scrolls, or clicks anywhere on the opening screen,
  // we immediately start playing the music from the very beginning.
  const interactionEvents = ['touchstart', 'touchend', 'pointerdown', 'mousedown', 'click', 'wheel', 'keydown', 'scroll'];

  function onFirstUserInteraction() {
    if (bgAudio.paused) {
      playAudio();
    }
  }

  function cleanupAutoplayListeners() {
    interactionEvents.forEach((evt) => {
      window.removeEventListener(evt, onFirstUserInteraction, { capture: true });
    });
  }

  interactionEvents.forEach((evt) => {
    window.addEventListener(evt, onFirstUserInteraction, { capture: true, passive: true });
  });
}

/* ==========================================================================
   5. NAVIGATION & SCROLL GUIDES
   ========================================================================== */
function initNavigation() {
  const invitationScrollBtn = document.getElementById('scroll-indicator-invitation');
  const coupleScrollBtn = document.getElementById('scroll-indicator-couple');
  const coupleSection = document.getElementById('couple-section');
  const detailsSection = document.getElementById('details-section');

  if (invitationScrollBtn && coupleSection) {
    invitationScrollBtn.addEventListener('click', () => {
      triggerPetalShower(24);
      coupleSection.scrollIntoView({ behavior: 'smooth' });
    });
    invitationScrollBtn.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        triggerPetalShower(24);
        coupleSection.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }

  if (coupleScrollBtn && detailsSection) {
    coupleScrollBtn.addEventListener('click', () => {
      triggerPetalShower(24);
      detailsSection.scrollIntoView({ behavior: 'smooth' });
    });
    coupleScrollBtn.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        triggerPetalShower(24);
        detailsSection.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }

  const detailsScrollBtn = document.getElementById('scroll-indicator-details');
  const rsvpSection = document.getElementById('rsvp-section');

  if (detailsScrollBtn && rsvpSection) {
    detailsScrollBtn.addEventListener('click', () => {
      triggerPetalShower(24);
      rsvpSection.scrollIntoView({ behavior: 'smooth' });
    });
    detailsScrollBtn.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        triggerPetalShower(24);
        rsvpSection.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }
}

/* ==========================================================================
   6. CALENDAR INTEGRATION (.ICS GENERATOR & GOOGLE CALENDAR)
   ========================================================================== */
function initCalendarAction() {
  const calendarBtn = document.getElementById('add-to-calendar-btn');
  if (!calendarBtn) return;

  calendarBtn.addEventListener('click', () => {
    const title = "Wedding Ceremony: Dr Ashin & Dr Alsafa";
    const description = "With hearts full of joy and gratitude, we cordially invite you to celebrate the Wedding Ceremony of Dr Ashin & Dr Alsafa.\\n\\nDate: Sunday, 24 January 2027\\nTime: 4:00 PM Onwards\\nVenue: AL-AMAN Convention Centre, Anchal, Kollam\\nLocation: https://maps.app.goo.gl/PmEyKTehCUngAZNAA";
    const location = "AL-AMAN Convention Centre Anchal, Kollam";
    
    // Date: 24 January 2027 at 4:00 PM IST (UTC+05:30) -> 10:30 UTC
    const startDate = "20270124T103000Z";
    const endDate = "20270124T153000Z";

    const icsContent = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Dr Ashin and Dr Alsafa Wedding Ceremony//Invitation//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      `UID:wedding-ashin-alsafa-20270124@savethedate.com`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").split(".")[0]}Z`,
      `DTSTART:${startDate}`,
      `DTEND:${endDate}`,
      `SUMMARY:${title}`,
      `DESCRIPTION:${description}`,
      `LOCATION:${location}`,
      "STATUS:CONFIRMED",
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n");

    const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
    const link = document.createElement("a");
    link.href = window.URL.createObjectURL(blob);
    link.setAttribute("download", "Wedding-Ceremony-Dr-Ashin-and-Dr-Alsafa.ics");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    const span = calendarBtn.querySelector('span');
    if (span) {
      const originalText = span.textContent;
      span.textContent = "Saved to Calendar!";
      setTimeout(() => {
        span.textContent = originalText;
      }, 2500);
    }
  });
}

/* Direct client email dispatcher (fallback when testing on file:// or offline) */
async function dispatchClientEmailNotification(payload) {
  try {
    const isAttending = payload.attendance === 'attending';
    const attendanceText = isAttending ? "I'll Be There! (Attending)" : "Sending My Love & Blessings";
    const guestCountText = isAttending ? `${payload.guestCount} guest(s)` : '0 (Blessings only)';
    const phoneText = payload.phone || 'Not provided';
    const wishesText = payload.wishes || 'No message provided';

    await fetch('https://formsubmit.co/ajax/shibilmuhammad6578@gmail.com', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        _captcha: 'false',
        _subject: isAttending 
          ? `🎉 RSVP: ${payload.name} is attending (${guestCountText})`
          : `💌 RSVP: ${payload.name} sent blessings`,
        _template: 'table',
        'Couple': 'Dr Ashin & Dr Alsafa',
        'Guest Name': payload.name,
        'Attendance': attendanceText,
        'Guest Count': guestCountText,
        'Phone Number': phoneText,
        'Wishes & Blessings': wishesText,
        'Submitted At': new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })
      })
    });
  } catch (e) {
    console.warn('Client email fallback failed:', e);
  }
}

/* ==========================================================================
   7. INTERACTIVE RSVP & GUEST WISHES EXPERIENCE
   ========================================================================== */
function initRSVPForm() {
  const form = document.getElementById('rsvp-form');
  const successCard = document.getElementById('rsvp-success-card');
  const dynamicMessage = document.getElementById('success-dynamic-message');
  const resetBtn = document.getElementById('rsvp-reset-btn');
  const guestCountWrapper = document.getElementById('guest-count-wrapper');
  const guestCountInput = document.getElementById('guest-count');
  const counterDecrement = document.getElementById('counter-decrement');
  const counterIncrement = document.getElementById('counter-increment');
  const submitBtn = document.getElementById('rsvp-submit-btn');
  const feedbackEl = document.getElementById('rsvp-form-feedback');
  const nameInput = document.getElementById('rsvp-name');
  const nameError = document.getElementById('name-error');
  const attendanceRadios = document.querySelectorAll('input[name="attendance"]');

  if (!form) return;

  // 1. Toggle Guest Count Field depending on Attendance Selection
  function updateAttendanceView() {
    const selected = document.querySelector('input[name="attendance"]:checked');
    if (!selected) return;

    if (selected.value === 'attending') {
      guestCountWrapper.style.display = 'block';
    } else {
      guestCountWrapper.style.display = 'none';
    }
  }

  attendanceRadios.forEach(radio => {
    radio.addEventListener('change', updateAttendanceView);
  });
  updateAttendanceView();

  // 2. Guest Count Counter (+/-)
  let currentGuestCount = 1;
  const MIN_GUESTS = 1;
  const MAX_GUESTS = 10;

  function updateCounterButtons() {
    if (counterDecrement) counterDecrement.disabled = currentGuestCount <= MIN_GUESTS;
    if (counterIncrement) counterIncrement.disabled = currentGuestCount >= MAX_GUESTS;
    if (guestCountInput) guestCountInput.value = currentGuestCount;
  }

  if (counterDecrement) {
    counterDecrement.addEventListener('click', () => {
      if (currentGuestCount > MIN_GUESTS) {
        currentGuestCount--;
        updateCounterButtons();
      }
    });
  }

  if (counterIncrement) {
    counterIncrement.addEventListener('click', () => {
      if (currentGuestCount < MAX_GUESTS) {
        currentGuestCount++;
        updateCounterButtons();
      }
    });
  }
  updateCounterButtons();

  // 3. Clear name error on input
  if (nameInput) {
    nameInput.addEventListener('input', () => {
      if (nameError) {
        nameError.classList.remove('is-visible');
        nameError.textContent = '';
      }
      nameInput.style.borderColor = '';
    });
  }

  // 4. Form Submission
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (feedbackEl) {
      feedbackEl.classList.remove('is-error');
      feedbackEl.style.display = 'none';
      feedbackEl.textContent = '';
    }

    const guestName = (nameInput?.value || '').trim();
    if (!guestName) {
      if (nameError) {
        nameError.textContent = 'Please enter your name so the couples know who this is from.';
        nameError.classList.add('is-visible');
      }
      nameInput?.focus();
      return;
    }

    const selectedAttendance = document.querySelector('input[name="attendance"]:checked')?.value || 'attending';
    const guestPhone = (document.getElementById('rsvp-phone')?.value || '').trim();
    const guestWishes = (document.getElementById('rsvp-wishes')?.value || '').trim();
    const guests = selectedAttendance === 'attending' ? currentGuestCount : 0;

    const payload = {
      weddingSlug: 'ashin-safa',
      name: guestName,
      phone: guestPhone,
      attendance: selectedAttendance,
      guestCount: guests,
      wishes: guestWishes,
      timestamp: new Date().toISOString()
    };

    // Loading State
    submitBtn.classList.add('is-loading');
    submitBtn.disabled = true;

    try {
      const response = await fetch('/api/rsvp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok && !result.success) {
        throw new Error(result.error || 'Unable to save your RSVP right now.');
      }

      // Success Display
      if (guestWishes) {
        addPublicWish({
          name: guestName,
          wishes: guestWishes,
          attendance: selectedAttendance,
          created_at: payload.timestamp
        });
      }
      showSuccessState(selectedAttendance, guestName);
      try {
        localStorage.setItem('ashin_safa_rsvp_submitted', JSON.stringify({
          name: guestName,
          attendance: selectedAttendance,
          timestamp: payload.timestamp
        }));
      } catch (err) {}

    } catch (err) {
      console.warn('Backend endpoint unreachable (local file or serverless offline), saving to client cache:', err);
      
      // Dispatch direct email fallback (works even on local file:// test)
      dispatchClientEmailNotification(payload);

      if (guestWishes) {
        addPublicWish({
          name: guestName,
          wishes: guestWishes,
          attendance: selectedAttendance,
          created_at: payload.timestamp
        });
      }

      // Fallback: save to client storage so the user experience is never blocked
      try {
        const offlineQueue = JSON.parse(localStorage.getItem('ashin_safa_rsvp_offline') || '[]');
        offlineQueue.push(payload);
        localStorage.setItem('ashin_safa_rsvp_offline', JSON.stringify(offlineQueue));
        localStorage.setItem('ashin_safa_rsvp_submitted', JSON.stringify({
          name: guestName,
          attendance: selectedAttendance,
          timestamp: payload.timestamp
        }));
        showSuccessState(selectedAttendance, guestName);
      } catch (e) {
        if (feedbackEl) {
          feedbackEl.textContent = 'There was a temporary issue saving your response. Please try again.';
          feedbackEl.classList.add('is-error');
          feedbackEl.style.display = 'block';
        }
      }
    } finally {
      submitBtn.classList.remove('is-loading');
      submitBtn.disabled = false;
    }
  });

  function showSuccessState(attendance, name) {
    if (dynamicMessage) {
      if (attendance === 'attending') {
        dynamicMessage.textContent = 'Wonderful! We can’t wait to celebrate with you.';
      } else {
        dynamicMessage.textContent = 'Thank you for your love and blessings. They’ll mean so much to the couples.';
      }
    }
    form.style.display = 'none';
    if (successCard) {
      successCard.style.display = 'block';
    }
    // Celebrate with petals flurry
    if (typeof triggerPetalShower === 'function') {
      triggerPetalShower(36);
    }
    // Scroll into view gently
    successCard?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  // 5. Send Another Note handler
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      form.reset();
      currentGuestCount = 1;
      updateCounterButtons();
      updateAttendanceView();
      if (nameError) {
        nameError.classList.remove('is-visible');
        nameError.textContent = '';
      }
      if (successCard) successCard.style.display = 'none';
      form.style.display = 'block';
      form.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }
}

/* ==========================================================================
   8. GUEST WISHES TESTIMONIAL WALL
   ========================================================================== */
function initWishesShowcase() {
  const showcase = document.getElementById('wishes-showcase');
  const track = document.getElementById('wishes-track');
  const controls = document.getElementById('wishes-controls');
  const prevBtn = document.getElementById('wishes-prev');
  const nextBtn = document.getElementById('wishes-next');
  const counterEl = document.getElementById('wishes-counter');
  if (!showcase || !track) return;

  const STORAGE_KEY = 'ashin_safa_public_wishes';
  let currentWishes = [];

  function readLocalWishes() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return Array.isArray(saved) ? saved : [];
    } catch (e) {
      return [];
    }
  }

  function saveLocalWishes(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, 30)));
    } catch (e) {}
  }

  function mergeAndDedupe(primary, secondary) {
    const seen = new Set();
    const merged = [];
    [...primary, ...secondary].forEach((item) => {
      const name = String(item?.name || '').trim();
      const wishes = String(item?.wishes || '').trim();
      if (!name || !wishes) return;
      const key = `${name.toLowerCase()}|${wishes.toLowerCase()}`;
      if (seen.has(key)) return;
      seen.add(key);
      merged.push({
        name,
        wishes,
        attendance: item.attendance === 'blessings' ? 'blessings' : 'attending',
        created_at: item.created_at || null
      });
    });
    return merged.slice(0, 30);
  }

  function updateCounter() {
    if (!counterEl || currentWishes.length === 0) return;
    const stride = (track.clientWidth || 1) + 10;
    const activeIndex = Math.max(0, Math.min(currentWishes.length - 1, Math.round(track.scrollLeft / stride)));
    counterEl.textContent = `${activeIndex + 1} / ${currentWishes.length}`;
  }

  function renderWishes(list) {
    currentWishes = list;
    track.innerHTML = '';

    if (currentWishes.length === 0) {
      showcase.style.display = 'none';
      if (controls) controls.style.display = 'none';
      return;
    }

    showcase.style.display = 'block';
    currentWishes.forEach((entry) => {
      const card = document.createElement('article');
      card.className = 'wish-card';

      const quoteMark = document.createElement('div');
      quoteMark.className = 'wish-quote-mark';
      quoteMark.setAttribute('aria-hidden', 'true');
      quoteMark.textContent = '“';

      const quoteText = document.createElement('p');
      quoteText.className = 'wish-text';
      quoteText.textContent = entry.wishes;

      const footer = document.createElement('div');
      footer.className = 'wish-footer';

      const author = document.createElement('span');
      author.className = 'wish-author';
      author.textContent = `— ${entry.name}`;

      const badge = document.createElement('span');
      const isBlessings = entry.attendance === 'blessings';
      badge.className = `wish-badge ${isBlessings ? 'is-blessings' : 'is-attending'}`;
      badge.textContent = isBlessings ? 'Sending Blessings' : 'Attending';

      footer.appendChild(author);
      footer.appendChild(badge);
      card.appendChild(quoteMark);
      card.appendChild(quoteText);
      card.appendChild(footer);
      track.appendChild(card);
    });

    if (controls) {
      controls.style.display = currentWishes.length > 1 ? 'flex' : 'none';
    }
    track.scrollLeft = 0;
    updateCounter();
  }

  addPublicWish = (entry) => {
    const updated = mergeAndDedupe([entry], currentWishes);
    saveLocalWishes(mergeAndDedupe([entry], readLocalWishes()));
    renderWishes(updated);
  };

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      const step = track.clientWidth + 10;
      if (track.scrollLeft <= 5) {
        track.scrollTo({ left: track.scrollWidth, behavior: 'smooth' });
      } else {
        track.scrollBy({ left: -step, behavior: 'smooth' });
      }
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      const step = track.clientWidth + 10;
      if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 5) {
        track.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        track.scrollBy({ left: step, behavior: 'smooth' });
      }
    });
  }

  let scrollTimer = null;
  track.addEventListener('scroll', () => {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(updateCounter, 60);
  }, { passive: true });

  // Render any cached wishes immediately, then sync from backend
  const cached = mergeAndDedupe(readLocalWishes(), []);
  if (cached.length > 0) {
    renderWishes(cached);
  }

  fetch('/api/wishes', { headers: { 'Accept': 'application/json' } })
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      if (data && data.success && Array.isArray(data.wishes)) {
        const merged = mergeAndDedupe(data.wishes, readLocalWishes());
        renderWishes(merged);
      }
    })
    .catch(() => {});
}