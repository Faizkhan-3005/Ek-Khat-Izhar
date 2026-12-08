/* ==========================================================================
   EK KHAT - IZHAR | APPLICATION SCRIPT
   ========================================================================== */

/**
 * 1. AUDIO SOURCE CONFIGURATION
 * Replace this path/URL with your desired MP3 file.
 */
const SONG_URL = './Sitaare Ikkis 320 Kbps.mp3';

/**
 * 2. PAGE ORDER CONFIGURATION
 * Default: ['letter', 'memories'] (Page 1: Letter, Page 2: Photos & Music)
 * Swap to ['memories', 'letter'] to show Photos first and Letter second.
 */
const PAGE_ORDER = ['letter', 'memories'];

/**
 * 3. 10-PHOTO MEMORY GALLERY CONFIGURATION
 * Add, remove, or reorder photos here. Each item supports `src`, `caption`,
 * and `tilt` (subtle polaroid angle in degrees).
 */
const PHOTOS = [
  { src: './1.jpg', caption: 'Chaand si muskurahat', tilt: -2.2 },
  { src: './2.jpg', caption: 'Woh pyaare lamhe', tilt: 1.8 },
  { src: './3.jpg', caption: 'Dil ka sukoon', tilt: -1.4 },
  { src: './4.jpg', caption: 'Sitare & shaam', tilt: 2.4 },
  { src: './5.jpg', caption: 'Khamosh baatein', tilt: -1.8 },
  { src: './6.jpg', caption: 'Tumhara saath', tilt: 1.5 },
  { src: './7.jpg', caption: 'Hamesha wala ehsaas', tilt: -2.0 },
  { src: './8.jpg', caption: 'Meri pasandida yaad', tilt: 2.1 },
  { src: './video.mp4', caption: 'Raat aur roshni', tilt: -1.2 },
  { src: './video1.mp4', caption: 'Hamesha tumhara', tilt: 1.7 },
];

function isVideoMedia(item) {
  return item.type === 'video' || /\.(mp4|webm|mov|m4v|ogg)(\?.*)?$/i.test(item.src);
}

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* --------------------------------------------------------------------------
   SVG FALLBACK FOR UNADDED SAMPLE PHOTO SLOTS (e.g., 9.jpg / 10.jpg)
   -------------------------------------------------------------------------- */
function createPhotoFallbackSvg(index, caption) {
  const safeCaption = String(caption).replace(/[<>&"']/g, '');
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500">
      <defs>
        <radialGradient id="g" cx="50%" cy="40%" r="70%">
          <stop offset="0%" stop-color="#1d1810"/>
          <stop offset="100%" stop-color="#070708"/>
        </radialGradient>
      </defs>
      <rect width="400" height="500" fill="url(#g)"/>
      <circle cx="95" cy="110" r="1.8" fill="#f3d98b" opacity="0.8"/>
      <circle cx="310" cy="95" r="2.2" fill="#fff3c4" opacity="0.9"/>
      <circle cx="270" cy="185" r="1.4" fill="#f3d98b" opacity="0.6"/>
      <circle cx="130" cy="360" r="1.6" fill="#f3d98b" opacity="0.7"/>
      <circle cx="320" cy="390" r="2" fill="#d4af37" opacity="0.75"/>
      <text x="200" y="228" text-anchor="middle" fill="#f3d98b" font-family="Georgia, serif" font-size="38">✦</text>
      <text x="200" y="274" text-anchor="middle" fill="#f6efe2" font-family="Georgia, serif" font-size="22">Memory #${index + 1}</text>
      <text x="200" y="306" text-anchor="middle" fill="#d4af37" font-family="sans-serif" font-size="13" opacity="0.8">${safeCaption}</text>
    </svg>
  `.trim();
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

/* --------------------------------------------------------------------------
   APPLY CONFIGURABLE PAGE ORDER
   -------------------------------------------------------------------------- */
const mainScroller = document.getElementById('mainScroller');

function applyPageOrder() {
  const pageMap = {
    letter: document.getElementById('page-letter'),
    memories: document.getElementById('page-memories'),
  };
  PAGE_ORDER.forEach((key) => {
    if (pageMap[key]) {
      mainScroller.appendChild(pageMap[key]);
    }
  });
}

/* --------------------------------------------------------------------------
   GOLDEN BOKEH / FLOATING DUST FLAKES (SCOPED TO PAGE 1 ONLY)
   -------------------------------------------------------------------------- */
function initGoldenBokeh() {
  const pageLetter = document.getElementById('page-letter');
  const canvas = document.getElementById('bokehCanvas');
  if (!pageLetter || !canvas) return;

  const ctx = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  let flakes = [];
  const FLAKE_COUNT = 18;

  function createFlake(randomY = false) {
    const depth = Math.random(); // 0 = distant/soft, 1 = closer/brighter
    return {
      baseX: Math.random() * width,
      x: 0,
      y: randomY ? Math.random() * height : height + 20 + Math.random() * 40,
      radius: 4 + depth * 13,
      vy: 0.14 + depth * 0.22,
      swayAmp: 10 + Math.random() * 22,
      swaySpeed: 0.005 + Math.random() * 0.008,
      phase: Math.random() * Math.PI * 2,
      maxAlpha: 0.16 + depth * 0.34,
      pulseSpeed: 0.008 + Math.random() * 0.01,
      pulsePhase: Math.random() * Math.PI * 2,
      warmHue: Math.random() > 0.45 ? '255, 214, 118' : '212, 175, 55',
    };
  }

  function resize() {
    const rect = pageLetter.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width || window.innerWidth;
    height = rect.height || window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (flakes.length === 0) {
      flakes = Array.from({ length: FLAKE_COUNT }, () => createFlake(true));
    }
  }

  function renderFrame() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < flakes.length; i += 1) {
      const f = flakes[i];
      if (!prefersReducedMotion) {
        f.y -= f.vy;
        f.phase += f.swaySpeed;
        f.pulsePhase += f.pulseSpeed;
        if (f.y < -f.radius * 2) {
          flakes[i] = createFlake(false);
          continue;
        }
      }

      f.x = f.baseX + Math.sin(f.phase) * f.swayAmp;

      // Soft fade-in at bottom & fade-out near top + gentle breathing
      const edgeFade = Math.min(
        1,
        Math.max(0, f.y / (height * 0.16)),
        Math.max(0, (height - f.y) / (height * 0.14))
      );
      const pulse = prefersReducedMotion ? 0.85 : 0.65 + 0.35 * Math.sin(f.pulsePhase);
      const alpha = f.maxAlpha * edgeFade * pulse;

      if (alpha <= 0.01) continue;

      const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.radius);
      grad.addColorStop(0, `rgba(255, 243, 196, ${alpha})`);
      grad.addColorStop(0.35, `rgba(${f.warmHue}, ${alpha * 0.65})`);
      grad.addColorStop(1, `rgba(${f.warmHue}, 0)`);

      ctx.beginPath();
      ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
    }

    if (!prefersReducedMotion) {
      requestAnimationFrame(renderFrame);
    }
  }

  resize();
  window.addEventListener('resize', resize);
  renderFrame();
}

/* --------------------------------------------------------------------------
   PARTY POPPER & GOLDEN CONFETTI / SPARKLE BURST
   -------------------------------------------------------------------------- */
function launchGoldenConfetti(originX, originY) {
  if (prefersReducedMotion) return;

  const canvas = document.getElementById('confettiCanvas');
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = window.innerWidth;
  const height = window.innerHeight;
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const colors = ['#fff3c4', '#f3d98b', '#d4af37', '#ffcf67', '#f59e0b', '#ffffff'];
  const particles = Array.from({ length: 85 }, () => {
    const angle = Math.random() * Math.PI * 2;
    const velocity = Math.random() * 7.5 + 2.5;
    return {
      x: originX,
      y: originY,
      vx: Math.cos(angle) * velocity,
      vy: Math.sin(angle) * velocity - 3.2,
      size: Math.random() * 6 + 3,
      rotation: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.22,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 1,
      isSparkle: Math.random() > 0.55,
    };
  });

  let frame = 0;
  function step() {
    frame += 1;
    ctx.clearRect(0, 0, width, height);

    let alive = false;
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.14;
      p.vx *= 0.985;
      p.rotation += p.vr;
      if (frame > 42) p.alpha -= 0.022;

      if (p.alpha > 0.02) {
        alive = true;
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        if (p.isSparkle) {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
        }
        ctx.restore();
      }
    }

    if (alive) {
      requestAnimationFrame(step);
    } else {
      ctx.clearRect(0, 0, width, height);
    }
  }

  requestAnimationFrame(step);
}

/* --------------------------------------------------------------------------
   MUSIC PLAYER: INSTAGRAM-STYLE DISC + NEO-RETRO PIXEL RADIO
   -------------------------------------------------------------------------- */
const bgAudio = document.getElementById('bgAudio');
const musicDock = document.querySelector('.music-dock');
const vinylDisc = document.getElementById('vinylDisc');
const playBtn = document.getElementById('playBtn');
const pauseBtn = document.getElementById('pauseBtn');

let discSpinAnim = null;
if (!prefersReducedMotion && vinylDisc.animate) {
  discSpinAnim = vinylDisc.animate(
    [{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }],
    { duration: 3600, iterations: Infinity, easing: 'linear' }
  );
  discSpinAnim.pause();
}

function syncAudioUI(isPlaying) {
  musicDock.classList.toggle('is-playing', isPlaying);
  playBtn.classList.toggle('is-active', isPlaying);
  pauseBtn.classList.toggle('is-active', !isPlaying);
  playBtn.setAttribute('aria-pressed', String(isPlaying));
  pauseBtn.setAttribute('aria-pressed', String(!isPlaying));

  if (discSpinAnim) {
    if (isPlaying) {
      discSpinAnim.playbackRate = 1;
      discSpinAnim.play();
    } else {
      // Smooth deceleration before pausing
      discSpinAnim.playbackRate = 0.25;
      setTimeout(() => {
        if (bgAudio.paused) discSpinAnim.pause();
      }, 220);
    }
  }
}

async function playSong() {
  if (!bgAudio.src) {
    bgAudio.src = SONG_URL;
  }
  try {
    await bgAudio.play();
    syncAudioUI(true);
  } catch {
    // Autoplay blocked if not triggered by user gesture
    syncAudioUI(false);
  }
}

function pauseSong() {
  bgAudio.pause();
  syncAudioUI(false);
}

function initAudioControls() {
  bgAudio.src = SONG_URL;
  playBtn.addEventListener('click', playSong);
  pauseBtn.addEventListener('click', pauseSong);
  bgAudio.addEventListener('play', () => syncAudioUI(true));
  bgAudio.addEventListener('pause', () => syncAudioUI(false));
}

/* --------------------------------------------------------------------------
   PAGE 1: ENVELOPE INTERACTION & LETTER REVEAL
   -------------------------------------------------------------------------- */
function initEnvelope() {
  const envelope = document.getElementById('envelopeTrigger');
  const letterPaper = document.getElementById('letterPaper');
  const refoldBtn = document.getElementById('refoldLetterBtn');
  const scrollDownPrompt = document.getElementById('scrollDownPrompt');
  let hasAutoPlayed = false;

  envelope.addEventListener('click', () => {
    const rect = envelope.getBoundingClientRect();
    launchGoldenConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2);

    envelope.classList.add('is-opened');
    envelope.setAttribute('aria-expanded', 'true');

    // Auto-start "Sitare" on envelope click (user gesture)
    if (!hasAutoPlayed) {
      hasAutoPlayed = true;
      playSong();
    }

    setTimeout(() => {
      envelope.classList.add('is-hidden');
      letterPaper.classList.add('is-visible');
      letterPaper.setAttribute('aria-hidden', 'false');
      letterPaper.focus({ preventScroll: true });
    }, prefersReducedMotion ? 50 : 420);
  });

  refoldBtn.addEventListener('click', () => {
    letterPaper.classList.remove('is-visible');
    letterPaper.setAttribute('aria-hidden', 'true');

    setTimeout(() => {
      envelope.classList.remove('is-hidden', 'is-opened');
      envelope.setAttribute('aria-expanded', 'false');
      envelope.focus({ preventScroll: true });
    }, prefersReducedMotion ? 50 : 280);
  });

  scrollDownPrompt.addEventListener('click', () => {
    const memoriesPage = document.getElementById('page-memories');
    memoriesPage.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  });
}

/* --------------------------------------------------------------------------
   PAGE 2: 10-PHOTO COLLAGE & LIGHTBOX MODAL
   -------------------------------------------------------------------------- */
function initGalleryAndLightbox() {
  const grid = document.getElementById('photoGrid');
  const dialog = document.getElementById('photoLightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxVideo = document.getElementById('lightboxVideo');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxCounter = document.getElementById('lightboxCounter');
  const closeBtn = document.getElementById('lightboxClose');
  const prevBtn = document.getElementById('lightboxPrev');
  const nextBtn = document.getElementById('lightboxNext');

  let currentIndex = 0;

  // Render 10-memory collage (images + videos) from PHOTOS config
  const cards = PHOTOS.map((photo, index) => {
    const isVideo = isVideoMedia(photo);

    const item = document.createElement('article');
    item.className = 'photo-card';
    item.setAttribute('role', 'listitem');
    item.style.setProperty('--tilt', `${photo.tilt ?? 0}deg`);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'photo-card__btn';
    btn.setAttribute(
      'aria-label',
      `Open ${isVideo ? 'video' : 'photo'} ${index + 1}: ${photo.caption}`
    );

    const frame = document.createElement('div');
    frame.className = 'photo-card__frame';

    if (isVideo) {
      const video = document.createElement('video');
      video.className = 'photo-card__img';
      video.src = photo.src;
      video.playsInline = true;
      video.muted = true;
      video.loop = true;
      video.autoplay = true;
      video.preload = 'metadata';
      video.setAttribute('aria-label', photo.caption);
      frame.appendChild(video);

      const badge = document.createElement('span');
      badge.className = 'photo-card__video-badge';
      badge.setAttribute('aria-hidden', 'true');
      badge.textContent = '▶';
      frame.appendChild(badge);
    } else {
      const img = document.createElement('img');
      img.className = 'photo-card__img';
      img.src = photo.src;
      img.alt = photo.caption;
      img.loading = 'lazy';
      img.addEventListener('error', () => {
        if (!img.dataset.fallbackApplied) {
          img.dataset.fallbackApplied = 'true';
          img.src = createPhotoFallbackSvg(index, photo.caption);
        }
      });
      frame.appendChild(img);
    }

    const meta = document.createElement('div');
    meta.className = 'photo-card__meta';

    const captionEl = document.createElement('span');
    captionEl.className = 'photo-card__caption';
    captionEl.textContent = photo.caption;

    const numEl = document.createElement('span');
    numEl.className = 'photo-card__num';
    numEl.textContent = String(index + 1).padStart(2, '0');

    meta.append(captionEl, numEl);
    btn.append(frame, meta);
    item.appendChild(btn);

    btn.addEventListener('click', () => openLightbox(index));
    grid.appendChild(item);
    return item;
  });

  // Scroll-reveal observer for photo cards
  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            obs.unobserve(entry.target);
          }
        });
      },
      { root: mainScroller, threshold: 0.12 }
    );
    cards.forEach((card) => revealObserver.observe(card));
  } else {
    cards.forEach((card) => card.classList.add('is-revealed'));
  }

  function updateLightbox(index) {
    currentIndex = (index + PHOTOS.length) % PHOTOS.length;
    const item = PHOTOS[currentIndex];
    const isVideo = isVideoMedia(item);

    lightboxVideo.pause();

    if (isVideo) {
      lightboxImg.hidden = true;
      lightboxImg.removeAttribute('src');
      lightboxVideo.hidden = false;
      lightboxVideo.src = item.src;
      lightboxVideo.play().catch(() => {});
    } else {
      lightboxVideo.hidden = true;
      lightboxVideo.removeAttribute('src');
      lightboxVideo.load();
      const cardImg = cards[currentIndex].querySelector('img');
      lightboxImg.hidden = false;
      lightboxImg.src = cardImg ? cardImg.src : item.src;
      lightboxImg.alt = item.caption;
    }

    lightboxCaption.textContent = item.caption;
    lightboxCounter.textContent = `${currentIndex + 1} / ${PHOTOS.length}`;
  }

  function openLightbox(index) {
    updateLightbox(index);
    dialog.showModal();
  }

  dialog.addEventListener('close', () => {
    lightboxVideo.pause();
    lightboxVideo.removeAttribute('src');
    lightboxVideo.load();
  });

  closeBtn.addEventListener('click', () => dialog.close());
  prevBtn.addEventListener('click', () => updateLightbox(currentIndex - 1));
  nextBtn.addEventListener('click', () => updateLightbox(currentIndex + 1));

  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      updateLightbox(currentIndex - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      updateLightbox(currentIndex + 1);
    }
  });

  // Fallback light-dismiss for browsers without <dialog closedby="any"> (e.g. Safari)
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const inside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!inside) dialog.close();
    });
  }
}

/* --------------------------------------------------------------------------
   QUICK-NAV PILL & SCROLL-SNAP STATE SYNC
   -------------------------------------------------------------------------- */
function initQuickNav() {
  const navButtons = Array.from(document.querySelectorAll('.quick-nav__btn'));
  const pages = Array.from(mainScroller.querySelectorAll('.page'));

  function setActiveNav(pageId) {
    navButtons.forEach((btn) => {
      if (btn.dataset.target === pageId) {
        btn.setAttribute('aria-current', 'location');
      } else {
        btn.removeAttribute('aria-current');
      }
    });
  }

  navButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.target);
      if (target) {
        target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }
    });
  });

  if ('onscrollsnapchange' in HTMLElement.prototype) {
    mainScroller.addEventListener('scrollsnapchange', (event) => {
      if (event.snapTargetBlock && event.snapTargetBlock.id) {
        setActiveNav(event.snapTargetBlock.id);
      }
    });
  } else if ('IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id);
          }
        });
      },
      { root: mainScroller, threshold: 0.55 }
    );
    pages.forEach((page) => navObserver.observe(page));
  }
}

/* --------------------------------------------------------------------------
   BOOT
   -------------------------------------------------------------------------- */
applyPageOrder();
initGoldenBokeh();
initAudioControls();
initEnvelope();
initGalleryAndLightbox();
initQuickNav();
