(() => {
  "use strict";

  const SFX_MANIFEST = {
    race_start: "assets/sfx/race_start.mp3",
    swap_morph: "assets/sfx/swap_morph.mp3",
    unlock_fanfare: "assets/sfx/unlock_fanfare.mp3",
    countdown_tick: "assets/sfx/countdown_tick.mp3",
    draw_pop: "assets/sfx/draw_pop.mp3",
    ui_click: "assets/sfx/ui_click.mp3",
    star_coin: "assets/sfx/star_coin.mp3",
    bounce_boing: "assets/sfx/bounce_boing.mp3",
    boost_pad: "assets/sfx/boost_pad.mp3",
    turbo_launch: "assets/sfx/turbo_launch.mp3",
    cheer_tap: "assets/sfx/cheer_tap.mp3",
    overtake: "assets/sfx/overtake.mp3",
    overtaken: "assets/sfx/overtaken.mp3",
    egg_crack: "assets/sfx/egg_crack.mp3",
    rocket_dash: "assets/sfx/rocket_dash.mp3",
    jumbo_power: "assets/sfx/jumbo_power.mp3",
    thunder_zap: "assets/sfx/thunder_zap.mp3",
    honey_splat: "assets/sfx/honey_splat.mp3",
    ice_slip: "assets/sfx/ice_slip.mp3",
    wind_gust: "assets/sfx/wind_gust.mp3",
    water_splash: "assets/sfx/water_splash.mp3",
    step_thump: "assets/sfx/step_thump.mp3",
    grunt_cute: "assets/sfx/grunt_cute.mp3",
    firework_pop: "assets/sfx/firework_pop.mp3",
    win_fanfare: "assets/sfx/win_fanfare.mp3",
    lose_aww: "assets/sfx/lose_aww.mp3",
  };

  let ctx = null;
  let masterGain = null;
  let compressor = null;
  let sparkleEQ = null;
  let enabled = true;
  let preloadStarted = false;

  const rawArrayBuffers = new Map();
  const decodedBuffers = new Map();
  const decodingKeys = new Set();
  const lastPlayedMs = new Map();

  function getContext() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();

      // Studio Mastering Bus: Glossy Sparkle High-Shelf -> Warm Dynamics Compressor -> Master Gain
      sparkleEQ = ctx.createBiquadFilter();
      sparkleEQ.type = "highshelf";
      sparkleEQ.frequency.value = 4800;
      sparkleEQ.gain.value = 2.2;

      compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -10;
      compressor.knee.value = 14;
      compressor.ratio.value = 4.5;
      compressor.attack.value = 0.004;
      compressor.release.value = 0.14;

      masterGain = ctx.createGain();
      masterGain.gain.value = enabled ? 0.92 : 0.0;

      sparkleEQ.connect(compressor);
      compressor.connect(masterGain);
      masterGain.connect(ctx.destination);
    }
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function decodeKey(key) {
    if (decodedBuffers.has(key) || decodingKeys.has(key)) return;
    const raw = rawArrayBuffers.get(key);
    const ac = getContext();
    if (!raw || !ac) return;
    decodingKeys.add(key);
    const copy = raw.slice(0);
    ac.decodeAudioData(copy)
      .then((audioBuf) => {
        decodedBuffers.set(key, audioBuf);
      })
      .catch(() => {})
      .finally(() => {
        decodingKeys.delete(key);
      });
  }

  function preloadAll() {
    if (preloadStarted) return;
    preloadStarted = true;
    const entries = Object.entries(SFX_MANIFEST);
    entries.forEach(([key, url]) => {
      fetch(url)
        .then((res) => (res.ok ? res.arrayBuffer() : null))
        .then((ab) => {
          if (!ab) return;
          rawArrayBuffers.set(key, ab);
          if (ctx) decodeKey(key);
        })
        .catch(() => {});
    });
  }

  function unlockAndDecodeAll() {
    const ac = getContext();
    if (!ac) return;
    if (!preloadStarted) preloadAll();
    rawArrayBuffers.forEach((_, key) => decodeKey(key));
  }

  // Auto-unlock Web Audio on first user gesture (critical for iOS Safari & mobile Chrome!)
  ["pointerdown", "touchstart", "keydown", "click"].forEach((ev) => {
    window.addEventListener(ev, unlockAndDecodeAll, { passive: true, once: false });
  });

  // Start lightweight background fetch right after load
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", preloadAll, { once: true });
  } else {
    preloadAll();
  }

  function setEnabled(flag) {
    enabled = Boolean(flag);
    if (masterGain && ctx) {
      masterGain.gain.setTargetAtTime(enabled ? 0.92 : 0.0, ctx.currentTime, 0.02);
    }
  }

  function isEnabled() {
    return enabled;
  }

  function play(key, opts = {}) {
    if (!enabled) return false;
    const ac = getContext();
    if (!ac) return false;

    const minIntervalMs = opts.minIntervalMs || 0;
    const nowMs = performance.now();
    if (minIntervalMs > 0) {
      const prev = lastPlayedMs.get(key) || 0;
      if (nowMs - prev < minIntervalMs) return true;
    }

    const buf = decodedBuffers.get(key);
    if (!buf) {
      decodeKey(key);
      return false;
    }

    lastPlayedMs.set(key, nowMs);

    const src = ac.createBufferSource();
    src.buffer = buf;

    const rate = Math.max(0.55, Math.min(1.9, opts.rate || 1.0));
    const jitter = opts.pitchJitter ? (Math.random() * 2 - 1) * opts.pitchJitter : 0;
    src.playbackRate.value = Math.max(0.55, Math.min(1.95, rate + jitter));

    const gainNode = ac.createGain();
    const vol = Math.max(0.01, Math.min(1.4, opts.vol !== undefined ? opts.vol : 0.72));
    const startAt = ac.currentTime + Math.max(0, opts.delay || 0);
    gainNode.gain.setValueAtTime(vol, startAt);

    let tail = gainNode;
    if (typeof opts.pan === "number" && typeof ac.createStereoPanner === "function") {
      const panner = ac.createStereoPanner();
      panner.pan.setValueAtTime(Math.max(-0.9, Math.min(0.9, opts.pan)), startAt);
      gainNode.connect(panner);
      tail = panner;
    }

    src.connect(gainNode);
    tail.connect(sparkleEQ || masterGain || ac.destination);
    src.start(startAt);
    return true;
  }

  function getStats() {
    return {
      total: Object.keys(SFX_MANIFEST).length,
      fetched: rawArrayBuffers.size,
      decoded: decodedBuffers.size,
      enabled,
      ctxState: ctx ? ctx.state : "uninitialized",
    };
  }

  window.KKORYONG_SFX = {
    play,
    setEnabled,
    isEnabled,
    unlock: unlockAndDecodeAll,
    preloadAll,
    getStats,
    keys: Object.keys(SFX_MANIFEST),
  };
})();
