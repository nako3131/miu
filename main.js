// Main Story State Machine, Daisy Zoom Engine & 10-Try Contract Logic for "MİU"

const CHAPTERS = [
  {
    id: 'meet',
    num: 'BÖLÜM I',
    phase: 'I. Tanışma',
    title: 'İlk Tanışma & Minik Yalan',
    caption: 'İkisi ilk kez tanıştı… ama Miu yaşını söylerken fena bir yalan attı.',
    sub: 'İlerlemek için aşağıdaki butona dokun ya da otomatik modu aç',
    duration: 10.5,
  },
  {
    id: 'chat',
    num: 'BÖLÜM II',
    phase: 'II. Muhabbet',
    title: 'Sabaha Kadar Muhabbet',
    caption: 'Muhabbet fena sardı — sabaha kadar güldüler, eğlendiler, zamanın nasıl geçtiğini anlamadılar.',
    sub: 'Ama saklanan o yaş yalanı hâlâ ortadaydı…',
    duration: 9.2,
  },
  {
    id: 'confess',
    num: 'BÖLÜM III',
    phase: 'III. İtiraf',
    title: 'Ertesi Gün: "Sana Yalan Attım"',
    caption: 'Ertesi gün Miu itiraf etti: "Yaşımı yanlış söyledim, özür dilerim ya…"',
    sub: 'Kıvırcık tam o an şoka girdi…',
    duration: 8.0,
  },
  {
    id: 'betrayal',
    num: 'BÖLÜM IV',
    phase: 'IV. Melek Doğuyor',
    title: 'Bıçaklama… ve Meleğe Dönüşüm!',
    caption: 'Erkek dayanamayıp kızı bıçakladı… ama Miu anında kanatlanıp MELEK oldu!',
    sub: 'Gökyüzünden intikam zamanı 😇⚡',
    duration: 8.8,
  },
  {
    id: 'revenge',
    num: 'BÖLÜM V',
    phase: 'V. İntikam',
    title: 'Meleğin İntikamı',
    caption: 'Melek olan Miu şimşeği çaktı ve erkeği de yanına melek olarak aldı!',
    sub: 'Ödeştiler — artık ikisinin de kanatları var ✨',
    duration: 8.8,
  },
  {
    id: 'heaven',
    num: 'BÖLÜM VI',
    phase: 'VI. İki Melek',
    title: 'Bulutlarda Kafa Dengi İki Melek',
    caption: 'Ve ikisi de melek olup bulutların üstünde keyifle takılmaya başladılar ☁️✨',
    sub: 'Sırada sana özel bir sürpriz var…',
    duration: 8.5,
  },
  {
    id: 'daisy',
    num: 'FİNAL · BÖLÜM VII',
    phase: 'VII. MİU Papatyası 🌼',
    title: 'MİU İçin Papatyalar',
    caption: 'Papatyaların içinde MİU yazıyor — yakınlaştırdığında içinden resmî zarf çıkacak 🌼',
    sub: 'Aşağıdaki butona bas veya iki parmağınla papatyayı yakınlaştır!',
    duration: 999,
  },
];

const DODGE_LINES = [
  'Hopp kaçtı, kabul et işte 😂 (1/10)',
  'İnatçı mısın ya? İmzala geç! (2/10)',
  'Bak melek kanatlarını sökerim ha 😤 (3/10)',
  'Yine mi reddediyorsun Miu?? (4/10)',
  'Cidden kabul etmicek misin ya? (5/10)',
  'Sabrım taşıyor bak!! (6/10)',
  'Son uyarılar geliyor ha!! (7/10)',
  'Geliyorum oraya, kaçamazsın! (8/10)',
  '1 deneme kaldı, son şansın!! (9/10)',
];

(function initApp() {
  const canvas = document.getElementById('stage');
  const renderer = new StoryRenderer(canvas);
  const audio = new StoryAudio();

  const elPhase = document.getElementById('phaseLabel');
  const elCount = document.getElementById('chapterCount');
  const elCaptionBox = document.getElementById('storyCaption');
  const elCaptionText = document.getElementById('captionText');
  const elCaptionSub = document.getElementById('captionSub');
  const elCurtain = document.getElementById('chapterCurtain');
  const elCurtainNum = document.getElementById('curtainNum');
  const elCurtainTitle = document.getElementById('curtainTitle');

  const elZoomDock = document.getElementById('zoomDock');
  const elZoomCta = document.getElementById('zoomCtaBtn');
  const elZoomSlider = document.getElementById('zoomSlider');
  const elZoomOut = document.getElementById('zoomOutBtn');
  const elZoomIn = document.getElementById('zoomInBtn');
  const zmNodes = Array.from(document.querySelectorAll('.zoom-milestones .zm'));

  const elBottomControls = document.getElementById('bottomControls');
  const btnPrev = document.getElementById('btnPrev');
  const btnNext = document.getElementById('btnNext');
  const btnReplay = document.getElementById('btnReplay');
  const btnAuto = document.getElementById('btnAuto');
  const btnAudio = document.getElementById('btnAudio');
  const btnRestart = document.getElementById('btnRestart');
  const progDots = Array.from(document.querySelectorAll('.prog-dot'));

  const elEnvOverlay = document.getElementById('envelopeOverlay');
  const elEnvClosed = document.getElementById('envelopeClosed');
  const elLetterCard = document.getElementById('letterCard');
  const elDodgeMsg = document.getElementById('dodgeMsg');
  const btnAccept = document.getElementById('acceptBtn');
  const btnReject = document.getElementById('rejectBtn');

  const elEndingBanner = document.getElementById('endingBanner');
  const elEndingStamp = document.getElementById('endingStamp');
  const elEndingSubtitle = document.getElementById('endingSubtitle');
  const btnEndingMagic = document.getElementById('btnEndingMagic');
  const btnEndingReplay = document.getElementById('btnEndingReplay');

  const state = {
    index: 0,
    sceneId: CHAPTERS[0].id,
    sceneTime: 0,
    autoPlay: false,
    transitioning: false,
    shake: 0,
    sfxFlags: {},
    // Daisy zoom state
    zoom: 0,
    targetZoom: 0,
    zoomSpeed: 1.35,
    envelopeShown: false,
    // Contract reject dodge counter
    rejectAttempts: 0,
    lastRejectAt: 0,
  };

  function resetContractUI() {
    state.envelopeShown = false;
    state.rejectAttempts = 0;
    state.lastRejectAt = 0;
    elEnvOverlay.classList.add('hidden');
    elEnvClosed.classList.remove('hidden');
    elLetterCard.classList.add('hidden');
    elDodgeMsg.classList.add('hidden');
    elDodgeMsg.textContent = '';
    btnReject.classList.remove('dodging');
    btnReject.style.left = '';
    btnReject.style.top = '';
    elEndingBanner.classList.add('hidden');
  }

  function updateZoomUI() {
    elZoomSlider.value = Math.round(state.zoom * 1000);
    zmNodes.forEach((n, i) => {
      const active = (i === 0 && state.zoom < 0.35)
        || (i === 1 && state.zoom >= 0.35 && state.zoom < 0.85)
        || (i === 2 && state.zoom >= 0.85);
      n.classList.toggle('active', active);
    });
    if (state.zoom < 0.42) {
      elZoomCta.textContent = '🔍 Papatyayı Yavaşça Yakınlaştır →';
    } else if (state.zoom < 0.88) {
      elZoomCta.textContent = '📜 MİU Pixellerine Yaklaş & Zarfı Aç →';
    } else {
      elZoomCta.textContent = '📜 Zarfı Aç →';
    }
  }

  function updateUI() {
    const isEnding = state.sceneId === 'accepted' || state.sceneId === 'forced';
    const isDaisy = state.sceneId === 'daisy';

    if (!isEnding) {
      const ch = CHAPTERS[state.index];
      elPhase.textContent = ch.phase;
      elCount.textContent = `${state.index + 1} / ${CHAPTERS.length}`;
      elCaptionText.textContent = ch.caption;
      elCaptionSub.textContent = ch.sub;

      progDots.forEach((dot, idx) => {
        dot.classList.toggle('active', idx === state.index);
        dot.classList.toggle('done', idx < state.index);
      });
    }

    elZoomDock.classList.toggle('hidden', !isDaisy || state.envelopeShown);
    elBottomControls.classList.toggle('hidden', isDaisy || isEnding);

    if (!isDaisy && !isEnding) {
      const isFirst = state.index === 0;
      btnPrev.classList.toggle('hidden', isFirst);
      btnNext.classList.remove('hidden');
      btnReplay.classList.add('hidden');

      const nextLabels = [
        'Muhabbete Geç →',
        'Ertesi Güne Geç →',
        'Ne Olacak? →',
        'İntikamı Gör ⚡ →',
        'Bulutlara Çık ☁️ →',
        'Papatyayı Aç 🌼 →',
      ];
      btnNext.textContent = nextLabels[state.index] || 'Devam Et →';
    }
  }

  function goToChapter(targetIdx, withCurtain = true) {
    if (state.transitioning) return;
    const idx = clamp(targetIdx, 0, CHAPTERS.length - 1);
    const ch = CHAPTERS[idx];

    const apply = () => {
      resetContractUI();
      state.index = idx;
      state.sceneId = ch.id;
      state.sceneTime = 0;
      state.shake = 0;
      state.sfxFlags = {};
      state.zoom = 0;
      state.targetZoom = 0;
      audio.setMood(ch.id === 'daisy' ? 'heaven' : ch.id);
      updateZoomUI();
      updateUI();
      if (ch.id === 'daisy') {
        audio.playSfx('angel');
        renderer.spawnDaisyBurst(renderer.w * 0.5, renderer.h * 0.45, 28);
      }
    };

    if (!withCurtain) {
      apply();
      return;
    }

    state.transitioning = true;
    elCurtainNum.textContent = ch.num;
    elCurtainTitle.textContent = ch.title;
    elCaptionBox.classList.add('fading');
    elCurtain.classList.add('show');

    setTimeout(() => {
      apply();
      audio.playSfx('pop');
    }, 400);

    setTimeout(() => {
      elCurtain.classList.remove('show');
      elCaptionBox.classList.remove('fading');
      state.transitioning = false;
    }, 960);
  }

  function showEnvelope() {
    if (state.envelopeShown) return;
    state.envelopeShown = true;
    elZoomDock.classList.add('hidden');
    elEnvOverlay.classList.remove('hidden');
    elEnvClosed.classList.remove('hidden');
    elLetterCard.classList.add('hidden');
    audio.playSfx('angel');
  }

  function triggerAcceptedEnding() {
    elEnvOverlay.classList.add('hidden');
    state.sceneId = 'accepted';
    state.sceneTime = 0;
    state.sfxFlags = {};
    elPhase.textContent = 'Sözleşme Onaylandı 🌼';
    elCaptionText.textContent = 'Sözleşme imzalandı! Artık yalan yok, samimi muhabbet sonsuza dek devam 🌼';
    elCaptionSub.textContent = 'Ekrana dokunarak papatya yağdırabilirsin ✨';
    elEndingStamp.textContent = '✓ SÖZLEŞME KABUL EDİLDİ!';
    elEndingSubtitle.textContent = 'MİU sözünü verdi — bir daha yaş uydurmak yok 😂🌼';
    elEndingBanner.classList.remove('hidden');
    updateUI();
    audio.playSfx('stamp');
    renderer.spawnDaisyBurst(renderer.w * 0.5, renderer.h * 0.45, 36);
  }

  function triggerForcedEnding() {
    elEnvOverlay.classList.add('hidden');
    btnReject.classList.remove('dodging');
    state.sceneId = 'forced';
    state.sceneTime = 0;
    state.sfxFlags = {};
    elPhase.textContent = 'Zorla İmzalandı 😂';
    elCaptionText.textContent = '10 kere reddedince Kıvırcık dayanamadı — Miu\'ya zorla kabul ettirdi 😂💥';
    elCaptionSub.textContent = 'İnatçılık buraya kadarmış Miu 🌼';
    elEndingStamp.textContent = '💥 ZORLA İMZALATILDI! (10/10)';
    elEndingSubtitle.textContent = 'Baştan kabul etseydin ya Miu 😂 Artık yalan yok!';
    elEndingBanner.classList.add('hidden');
    updateUI();
    audio.playSfx('bonk');
  }

  function dodgeRejectButton() {
    const now = performance.now();
    if (now - state.lastRejectAt < 320) return;
    state.lastRejectAt = now;
    state.rejectAttempts += 1;

    if (state.rejectAttempts >= 10) {
      triggerForcedEnding();
      return;
    }

    audio.playSfx('pop');
    elDodgeMsg.textContent = DODGE_LINES[state.rejectAttempts - 1] || `Kabul et artık! (${state.rejectAttempts}/10)`;
    elDodgeMsg.classList.remove('hidden');

    // Move Reject button to a safe random position NEVER overlapping Accept button!
    btnReject.classList.add('dodging');
    const acceptRect = btnAccept.getBoundingClientRect();
    const bw = Math.min(230, btnReject.offsetWidth || 210);
    const bh = btnReject.offsetHeight || 42;
    const pad = 16;

    let rx = pad;
    let ry = pad;
    for (let tries = 0; tries < 25; tries++) {
      rx = pad + Math.random() * Math.max(10, window.innerWidth - bw - pad * 2);
      ry = 86 + Math.random() * Math.max(10, window.innerHeight - bh - 120);
      const overlapsAccept = !(
        rx + bw < acceptRect.left - 14 ||
        rx > acceptRect.right + 14 ||
        ry + bh < acceptRect.top - 14 ||
        ry > acceptRect.bottom + 14
      );
      if (!overlapsAccept) break;
    }
    btnReject.style.left = `${Math.round(rx)}px`;
    btnReject.style.top = `${Math.round(ry)}px`;
  }

  function checkSceneEvents() {
    const t = state.sceneTime;
    const f = state.sfxFlags;

    if (state.sceneId === 'confess' && t >= 5.2 && !f.shock) {
      f.shock = true;
      state.shake = 0.65;
      audio.playSfx('shock');
    }

    if (state.sceneId === 'betrayal') {
      if (t >= 1.65 && !f.slash) {
        f.slash = true;
        state.shake = 1.0;
        audio.playSfx('slash');
      }
      if (t >= 3.4 && !f.angel1) {
        f.angel1 = true;
        audio.playSfx('angel');
        renderer.spawnDaisyBurst(renderer.w * 0.65, renderer.h * 0.55, 20);
      }
    }

    if (state.sceneId === 'revenge') {
      if (t >= 2.2 && !f.zap) {
        f.zap = true;
        state.shake = 1.0;
        audio.playSfx('zap');
      }
      if (t >= 4.3 && !f.angel2) {
        f.angel2 = true;
        audio.playSfx('angel');
        renderer.spawnDaisyBurst(renderer.w * 0.35, renderer.h * 0.55, 22);
      }
    }

    if (state.sceneId === 'forced') {
      if (t >= 1.2 && !f.bonk1) { f.bonk1 = true; state.shake = 0.9; audio.playSfx('bonk'); }
      if (t >= 1.9 && !f.bonk2) { f.bonk2 = true; state.shake = 0.85; audio.playSfx('bonk'); }
      if (t >= 2.6 && !f.bonk3) { f.bonk3 = true; state.shake = 0.8; audio.playSfx('bonk'); }
      if (t >= 4.7 && !f.press) {
        f.press = true;
        state.shake = 0.7;
        audio.playSfx('stamp');
        renderer.spawnDaisyBurst(renderer.w * 0.58, renderer.h * 0.62, 30);
      }
      if (t >= 5.3 && !f.banner) {
        f.banner = true;
        elEndingBanner.classList.remove('hidden');
        renderer.spawnDaisyBurst(renderer.w * 0.5, renderer.h * 0.4, 34);
      }
    }

    if (state.autoPlay && !state.transitioning && state.index < CHAPTERS.length - 1) {
      if (t >= CHAPTERS[state.index].duration) {
        goToChapter(state.index + 1, true);
      }
    }
  }

  // ── Zoom Controls (Slow Cinematic CTA + Manual Pinch / Wheel / Slider) ──
  elZoomCta.addEventListener('click', () => {
    state.zoomSpeed = 1.15; // smooth slow cinematic zoom!
    if (state.zoom < 0.46) {
      state.targetZoom = 0.56; // Glide cleanly into glowing pixel "MİU"
    } else if (state.zoom < 0.92) {
      state.targetZoom = 1.0;  // Glide into envelope portal
    } else {
      showEnvelope();
    }
  });

  zmNodes.forEach((n) => {
    n.addEventListener('click', () => {
      state.zoomSpeed = 1.3;
      state.targetZoom = parseFloat(n.dataset.z) || 0;
    });
  });

  elZoomSlider.addEventListener('input', () => {
    state.zoomSpeed = 7.5;
    state.targetZoom = parseInt(elZoomSlider.value, 10) / 1000;
  });

  elZoomIn.addEventListener('click', () => {
    state.zoomSpeed = 2.2;
    state.targetZoom = clamp(state.targetZoom + 0.22, 0, 1);
  });

  elZoomOut.addEventListener('click', () => {
    state.zoomSpeed = 2.2;
    state.targetZoom = clamp(state.targetZoom - 0.22, 0, 1);
  });

  // Mouse wheel zoom on Daisy chapter
  canvas.addEventListener('wheel', (e) => {
    if (state.sceneId !== 'daisy' || state.envelopeShown) return;
    e.preventDefault();
    state.zoomSpeed = 7.5;
    state.targetZoom = clamp(state.targetZoom - e.deltaY * 0.0008, 0, 1);
  }, { passive: false });

  // Two-finger touch pinch zoom on Daisy chapter!
  let pinchDist0 = null;
  let pinchZoom0 = 0;
  canvas.addEventListener('touchstart', (e) => {
    if (state.sceneId === 'daisy' && !state.envelopeShown && e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchDist0 = Math.hypot(dx, dy);
      pinchZoom0 = state.targetZoom;
    }
  }, { passive: true });

  canvas.addEventListener('touchmove', (e) => {
    if (state.sceneId === 'daisy' && !state.envelopeShown && e.touches.length === 2 && pinchDist0) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      state.zoomSpeed = 8.5;
      state.targetZoom = clamp(pinchZoom0 + (dist - pinchDist0) / 240, 0, 1);
    }
  }, { passive: true });

  canvas.addEventListener('touchend', () => {
    pinchDist0 = null;
  });

  // Envelope & Contract Button Listeners
  elEnvClosed.addEventListener('click', () => {
    elEnvClosed.classList.add('hidden');
    elLetterCard.classList.remove('hidden');
    audio.playSfx('pop');
  });

  btnAccept.addEventListener('click', () => triggerAcceptedEnding());

  // Dodge on hover (desktop) AND click/tap (mobile + desktop) with debounce!
  btnReject.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'mouse') dodgeRejectButton();
  });
  btnReject.addEventListener('click', (e) => {
    e.preventDefault();
    dodgeRejectButton();
  });

  // Navigation & Global Controls
  btnNext.addEventListener('click', () => goToChapter(state.index + 1, true));
  btnPrev.addEventListener('click', () => goToChapter(state.index - 1, true));
  btnReplay.addEventListener('click', () => goToChapter(0, true));
  btnRestart.addEventListener('click', () => goToChapter(0, true));
  btnEndingReplay.addEventListener('click', () => goToChapter(0, true));

  btnEndingMagic.addEventListener('click', () => {
    audio.playSfx('angel');
    renderer.spawnDaisyBurst(renderer.w * 0.5, renderer.h * 0.44, 30);
  });

  btnAuto.addEventListener('click', () => {
    state.autoPlay = !state.autoPlay;
    btnAuto.classList.toggle('active', state.autoPlay);
    btnAuto.textContent = state.autoPlay ? 'oto ✓' : 'oto';
  });

  btnAudio.addEventListener('click', () => {
    const on = audio.toggle();
    btnAudio.classList.toggle('active', on);
    btnAudio.textContent = on ? '♪ açık' : '♪';
    if (on) audio.setMood(state.sceneId === 'daisy' ? 'heaven' : state.sceneId);
  });

  progDots.forEach((dot, idx) => {
    dot.addEventListener('click', () => {
      if (idx !== state.index || state.sceneId === 'accepted' || state.sceneId === 'forced') {
        goToChapter(idx, true);
      }
    });
  });

  canvas.addEventListener('pointerdown', (e) => {
    if (state.sceneId === 'accepted' || state.sceneId === 'forced' || state.sceneId === 'heaven') {
      renderer.spawnDaisyBurst(e.clientX, e.clientY, 18);
      audio.playSfx('pop');
    }
  });

  window.addEventListener('keydown', (e) => {
    if (state.sceneId === 'daisy' || state.sceneId === 'accepted' || state.sceneId === 'forced') return;
    if (e.key === 'ArrowRight' || e.key === ' ') {
      if (state.index < CHAPTERS.length - 1) goToChapter(state.index + 1, true);
    } else if (e.key === 'ArrowLeft') {
      if (state.index > 0) goToChapter(state.index - 1, true);
    }
  });

  window.addEventListener('resize', () => renderer.resize());

  // Re-bake daisy petals once Google Fonts (Playfair Display & Cinzel) finish loading!
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => renderer.rebakeDaisies());
  }

  // Start on Chapter 1
  goToChapter(0, false);

  let lastTs = performance.now();
  function frame(now) {
    const dt = Math.min((now - lastTs) / 1000, 0.05);
    lastTs = now;

    if (!state.transitioning) {
      state.sceneTime += dt;
      checkSceneEvents();
    }

    if (state.sceneId === 'daisy') {
      const diff = state.targetZoom - state.zoom;
      if (Math.abs(diff) > 0.0005) {
        state.zoom += diff * Math.min(1, dt * state.zoomSpeed);
        updateZoomUI();
      }
      if (state.zoom >= 0.96 && !state.envelopeShown) {
        showEnvelope();
      }
    }

    if (state.shake > 0) {
      state.shake = Math.max(0, state.shake - dt * 2.4);
    }

    renderer.render(state, dt);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
