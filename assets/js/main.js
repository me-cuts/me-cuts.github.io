(() => {
  'use strict';

  const EMAIL = 'mecuts.work@gmail.com';

  const formatTime = (seconds) => {
    if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  /* ------------------------------------------------------------------------
     1. Connect Drawer, Copy Email, FAQ Accordion & Live Istanbul Clock
     ------------------------------------------------------------------------ */
  const drawer = document.getElementById('connectDrawer');
  const backdrop = document.getElementById('drawerBackdrop');
  let lastFocused = null;

  const openDrawer = () => {
    if (!drawer || !backdrop) return;
    lastFocused = document.activeElement;
    drawer.classList.add('is-open');
    backdrop.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    const closeBtn = drawer.querySelector('[data-close-connect]');
    if (closeBtn) closeBtn.focus();
  };

  const closeDrawer = () => {
    if (!drawer || !backdrop) return;
    drawer.classList.remove('is-open');
    backdrop.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  };

  document.querySelectorAll('[data-open-connect]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openDrawer();
    });
  });

  document.querySelectorAll('[data-close-connect]').forEach((btn) => {
    btn.addEventListener('click', closeDrawer);
  });

  if (backdrop) {
    backdrop.addEventListener('click', closeDrawer);
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer && drawer.classList.contains('is-open')) {
      closeDrawer();
    }
  });

  // Copy Email Button
  const copyBtn = document.getElementById('copyEmailBtn');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(EMAIL);
      } catch (_) {
        // Fallback when clipboard permissions are restricted
        const tmp = document.createElement('textarea');
        tmp.value = EMAIL;
        tmp.style.position = 'fixed';
        tmp.style.opacity = '0';
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand('copy');
        tmp.remove();
      }
      copyBtn.textContent = 'Copied';
      copyBtn.classList.add('is-active');
      window.setTimeout(() => {
        copyBtn.textContent = 'Copy';
        copyBtn.classList.remove('is-active');
      }, 1800);
    });
  }

  // FAQ Accordion
  document.querySelectorAll('.faq-trigger').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const item = trigger.closest('.faq-item');
      const pill = trigger.querySelector('.faq-pill');
      if (!item) return;
      const isOpen = item.classList.toggle('is-open');
      trigger.setAttribute('aria-expanded', String(isOpen));
      if (pill) pill.textContent = isOpen ? 'Close' : 'Open';
    });
  });

  // Live Analog + Digital Clock (Europe/Istanbul)
  const hourHand = document.getElementById('clockHour');
  const minHand = document.getElementById('clockMinute');
  const secHand = document.getElementById('clockSecond');
  const digitalClock = document.getElementById('digitalClock');

  const updateClock = () => {
    const now = new Date();
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Istanbul',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).formatToParts(now);

    const getPart = (type) => Number(parts.find((p) => p.type === type)?.value || 0);
    const h = getPart('hour');
    const m = getPart('minute');
    const s = getPart('second');

    if (digitalClock) {
      digitalClock.textContent = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')} TRT`;
    }

    const secDeg = s * 6;
    const minDeg = m * 6 + s * 0.1;
    const hourDeg = (h % 12) * 30 + m * 0.5;

    if (secHand) secHand.setAttribute('transform', `rotate(${secDeg} 20 20)`);
    if (minHand) minHand.setAttribute('transform', `rotate(${minDeg} 20 20)`);
    if (hourHand) hourHand.setAttribute('transform', `rotate(${hourDeg} 20 20)`);
  };

  if (digitalClock || secHand) {
    updateClock();
    window.setInterval(updateClock, 1000);
  }

  /* ------------------------------------------------------------------------
     2. Smart Multi-Video Audio & Playback Controller
     ------------------------------------------------------------------------ */
  const allVideos = Array.from(document.querySelectorAll('video'));

  const syncAllSoundButtons = () => {
    document.querySelectorAll('.reel-mat').forEach((mat) => {
      const video = mat.querySelector('video');
      const btn = mat.querySelector('[data-sound-toggle]');
      if (!video || !btn) return;
      const unmuted = !video.muted;
      btn.classList.toggle('is-unmuted', unmuted);
      btn.textContent = unmuted ? 'SOUND: ON' : 'SOUND: OFF';
      btn.setAttribute('aria-pressed', String(unmuted));
    });

    document.querySelectorAll('[data-case-player]').forEach((shell) => {
      const video = shell.querySelector('video');
      const soundBtn = shell.querySelector('[data-player-sound]');
      if (!video || !soundBtn) return;
      const unmuted = !video.muted;
      soundBtn.classList.toggle('is-active', unmuted);
      soundBtn.textContent = unmuted ? 'SOUND: ON' : 'SOUND: OFF';
      soundBtn.setAttribute('aria-pressed', String(unmuted));
    });
  };

  const muteEveryVideoExcept = (keepVideo) => {
    allVideos.forEach((vid) => {
      if (vid !== keepVideo) {
        vid.muted = true;
      }
    });
  };

  // Visibility-based autoplay for ambient / strip videos
  const ambientVideos = Array.from(document.querySelectorAll('video[data-autoplay-video]'));
  if (ambientVideos.length && 'IntersectionObserver' in window) {
    const vidObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const v = entry.target;
          if (entry.isIntersecting) {
            const playPromise = v.play();
            if (playPromise && typeof playPromise.catch === 'function') {
              playPromise.catch(() => {});
            }
          } else {
            v.pause();
            if (!v.muted) {
              v.muted = true;
              syncAllSoundButtons();
            }
          }
        });
      },
      { threshold: 0.2 }
    );
    ambientVideos.forEach((v) => vidObserver.observe(v));
  }

  // Reel-Mat Sound Toggle & Progress Bar
  document.querySelectorAll('.reel-mat').forEach((mat) => {
    const video = mat.querySelector('video');
    const soundBtn = mat.querySelector('[data-sound-toggle]');
    const progressFill = mat.querySelector('.reel-progress__fill');
    if (!video) return;

    if (progressFill) {
      video.addEventListener('timeupdate', () => {
        if (video.duration > 0) {
          progressFill.style.width = `${(video.currentTime / video.duration) * 100}%`;
        }
      });
    }

    if (soundBtn) {
      soundBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const willUnmute = video.muted;
        muteEveryVideoExcept(willUnmute ? video : null);
        video.muted = !willUnmute;
        if (willUnmute) {
          if (video.paused) video.play().catch(() => {});
        }
        syncAllSoundButtons();
      });
    }
  });

  // Case Study Interactive Full Player
  document.querySelectorAll('[data-case-player]').forEach((shell) => {
    const video = shell.querySelector('video');
    const playBtn = shell.querySelector('[data-player-play]');
    const soundBtn = shell.querySelector('[data-player-sound]');
    const fsBtn = shell.querySelector('[data-player-fs]');
    const scrub = shell.querySelector('[data-scrub]');
    const scrubFill = shell.querySelector('.scrub-bar__fill');
    const timeReadout = shell.querySelector('[data-time-readout]');
    if (!video) return;

    const updatePlayerUI = () => {
      if (playBtn) {
        playBtn.textContent = video.paused ? 'PLAY' : 'PAUSE';
      }
      if (timeReadout) {
        timeReadout.textContent = `${formatTime(video.currentTime)} / ${formatTime(video.duration)}`;
      }
      if (scrubFill && video.duration > 0) {
        scrubFill.style.width = `${(video.currentTime / video.duration) * 100}%`;
      }
    };

    video.addEventListener('loadedmetadata', updatePlayerUI);
    video.addEventListener('timeupdate', updatePlayerUI);
    video.addEventListener('play', updatePlayerUI);
    video.addEventListener('pause', updatePlayerUI);

    if (playBtn) {
      playBtn.addEventListener('click', () => {
        if (video.paused) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      });
    }

    video.addEventListener('click', () => {
      if (video.paused) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    });

    if (soundBtn) {
      soundBtn.addEventListener('click', () => {
        const willUnmute = video.muted;
        muteEveryVideoExcept(willUnmute ? video : null);
        video.muted = !willUnmute;
        if (willUnmute && video.paused) {
          video.play().catch(() => {});
        }
        syncAllSoundButtons();
      });
    }

    if (scrub) {
      scrub.addEventListener('click', (e) => {
        if (!video.duration) return;
        const rect = scrub.getBoundingClientRect();
        const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
        video.currentTime = ratio * video.duration;
        updatePlayerUI();
      });
    }

    if (fsBtn) {
      fsBtn.addEventListener('click', () => {
        if (video.requestFullscreen) {
          video.requestFullscreen().catch(() => {});
        } else if (video.webkitEnterFullscreen) {
          video.webkitEnterFullscreen();
        }
      });
    }

    updatePlayerUI();
  });

  /* ------------------------------------------------------------------------
     3. Homepage Featured Row Focus, Dark Header Contrast & Craft Cards
     ------------------------------------------------------------------------ */
  const featuredRows = Array.from(document.querySelectorAll('[data-featured-row]'));
  if (featuredRows.length && 'IntersectionObserver' in window) {
    const rowObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle('is-active', entry.isIntersecting);
        });
      },
      { rootMargin: '-25% 0px -25% 0px', threshold: 0.1 }
    );
    featuredRows.forEach((row) => rowObserver.observe(row));
  }

  // Header Theme Switcher over Dark Sections
  const siteHeader = document.querySelector('.site-header');
  const darkTriggerSection = document.querySelector('[data-dark-section]');
  if (siteHeader && darkTriggerSection) {
    const checkHeaderTheme = () => {
      const rect = darkTriggerSection.getBoundingClientRect();
      const isOverDark = rect.top <= 48 && rect.bottom > 48;
      siteHeader.setAttribute('data-header-theme', isOverDark ? 'dark' : 'light');
    };
    window.addEventListener('scroll', checkHeaderTheme, { passive: true });
    checkHeaderTheme();
  }

  // Craft Section Card & Headline Trigger Sync
  const craftTriggers = Array.from(document.querySelectorAll('[data-craft-trigger]'));
  const craftCards = Array.from(document.querySelectorAll('[data-craft-card]'));
  const craftPips = Array.from(document.querySelectorAll('[data-craft-pip]'));

  const setActiveCraft = (idx) => {
    craftTriggers.forEach((el) => {
      el.classList.toggle('is-active', el.dataset.craftTrigger === idx);
    });
    craftCards.forEach((el) => {
      el.classList.toggle('is-active', el.dataset.craftCard === idx);
    });
    craftPips.forEach((el) => {
      el.classList.toggle('is-active', el.dataset.craftPip === idx);
    });
  };

  craftTriggers.forEach((el) => {
    el.addEventListener('mouseenter', () => setActiveCraft(el.dataset.craftTrigger));
    el.addEventListener('click', () => setActiveCraft(el.dataset.craftTrigger));
  });

  craftCards.forEach((el) => {
    el.addEventListener('mouseenter', () => setActiveCraft(el.dataset.craftCard));
    el.addEventListener('click', () => setActiveCraft(el.dataset.craftCard));
  });

  craftPips.forEach((el) => {
    el.addEventListener('click', () => setActiveCraft(el.dataset.craftPip));
  });

  /* ------------------------------------------------------------------------
     4. Smooth Back-to-Top
     ------------------------------------------------------------------------ */
  document.querySelectorAll('[data-back-top]').forEach((btn) => {
    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
})();
