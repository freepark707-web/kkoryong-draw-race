(function () {
  "use strict";

  const { Engine, World, Bodies, Body, Composite, Constraint, Events, Vector } = window.Matter;

  // ===== CHARACTERS (100% Official Master Assets — Rule 16 & Rule 17) =====
  const CHARS = {
    kkoryong:   { id: "kkoryong",   ko: "꼬룡이", vi: "Kkoryong",   color: "#10b981", legColor: "#34d399", src: "assets/chars/kkoryong.png" },
    ttungryong: { id: "ttungryong", ko: "뚱룡이", vi: "Ttungryong", color: "#ec4899", legColor: "#f472b6", src: "assets/chars/ttungryong.png" },
    gwiryeong:  { id: "gwiryeong",  ko: "귀룡이", vi: "Gwiryeong",  color: "#3b82f6", legColor: "#60a5fa", src: "assets/chars/gwiryeong.png" },
    naryong:    { id: "naryong",    ko: "나룡이", vi: "Naryong",    color: "#f59e0b", legColor: "#fbbf24", src: "assets/chars/naryong.png" },
  };
  const CHAR_IDS = ["kkoryong", "ttungryong", "gwiryeong", "naryong"];
  const charImages = {};
  for (const id of CHAR_IDS) {
    const img = new Image();
    img.src = CHARS[id].src;
    charImages[id] = img;
  }

  // ===== I18N (한·베 / 한국어 / Tiếng Việt) =====
  let lang = "both";
  try {
    const saved = localStorage.getItem("kkoryong-draw-lang");
    if (["both", "ko", "vi"].includes(saved)) lang = saved;
  } catch (_) {}

  const I18N = {
    both: {
      title: "꼬룡이 그려서 달린다!",
      sub: "손으로 다리를 그려 장애물을 넘어라! · Vẽ chân chạy đua!",
      c0: "🌈 1. 무지개 언덕",
      c1: "🍩 2. 도넛 터널",
      c2: "👑 3. 전설 코스",
      slowmo: "⏱️ 다리 변신 중! · Đang vẽ chân...",
      hintStart: "👇 아래 네모에 다리를 쓱 그려보세요! · Vẽ chân ở ô bên dưới!",
      hintLow: "💡 낮아요! 작게 그려봐! · Thấp quá! Vẽ nhỏ lại!",
      hintStairs: "🪝 계단! 갈고리처럼 그려봐! · Cầu thang! Vẽ móc nhé!",
      padTitle: "✏️ 다리를 여러 번 그린 뒤 [출발!] 누르세요!",
      padLockedTitle: "🔒 달리는 중! 새 다리는 [처음부터]로!",
      padWater: "여러 선 그리기 가능!",
      padLockedWater: "🏁 끝까지 파이팅!",
      clearLbl: "지우기 · Xóa",
      goStartLbl: "출발! · Chạy!",
      goLockedLbl: "달리는 중 · Đang đua!",
      goSwapLbl: "변신! · Đổi chân!",
      presetLbl: "원터치 모양 · Mẫu nhanh",
      pWheel: "바퀴", pHook: "긴다리", pSpider: "6발", pZig: "스프링",
      charLbl: "캐릭터 · Nhân vật",
      restartLbl: "처음부터 · Chơi lại",
      winBadge: "🏆 1등 대우승!! · VÔ ĐỊCH!!",
      loseBadge: "🥈 아깝다 2등! · VỀ NHÌ!",
      legLbl: "내 전설의 다리 · Chân đã vẽ",
      fmTime: "기록 · Giờ", fmStars: "별 · Sao", fmSwaps: "변신 · Đổi",
      newBest: "🎉 신기록 달성! · Kỷ lục mới!",
      nextBtn: "다음 코스 · Màn tiếp →",
      retryBtn: "🔄 다시 달리기 · Chơi lại",
    },
    ko: {
      title: "꼬룡이 그려서 달린다!",
      sub: "손으로 다리를 그려 장애물을 넘어라!",
      c0: "🌈 1. 무지개 언덕",
      c1: "🍩 2. 도넛 터널",
      c2: "👑 3. 전설 코스",
      slowmo: "⏱️ 슬로우모션! 새 다리 그리는 중...",
      hintStart: "👇 아래 네모에 다리를 쓱 그려서 출발하세요!",
      hintLow: "💡 천장이 낮아요! 다리를 작게 그려봐요!",
      hintStairs: "🪝 계단 등장! 갈고리 모양이 잘 올라가요!",
      padTitle: "✏️ 다리를 여러 번 그린 뒤 [출발!] 누르세요!",
      padLockedTitle: "🔒 달리는 중! 새 다리는 [처음부터]로!",
      padWater: "여러 선 그리기 가능!",
      padLockedWater: "🏁 끝까지 파이팅!",
      clearLbl: "지우기",
      goStartLbl: "출발!",
      goLockedLbl: "달리는 중!",
      goSwapLbl: "변신!",
      presetLbl: "원터치 모양",
      pWheel: "바퀴", pHook: "긴다리", pSpider: "6발", pZig: "스프링",
      charLbl: "꼬룡이 친구들",
      restartLbl: "처음부터",
      winBadge: "🏆 1등 대우승!!",
      loseBadge: "🥈 아깝다 2등!",
      legLbl: "내가 그린 다리",
      fmTime: "기록", fmStars: "별", fmSwaps: "변신",
      newBest: "🎉 코스 신기록 달성!",
      nextBtn: "다음 코스 →",
      retryBtn: "🔄 다시 달리기",
    },
    vi: {
      title: "Vẽ Chân Chạy Đua!",
      sub: "Tự vẽ chân cho Kkoryong vượt chướng ngại vật!",
      c0: "🌈 1. Đồi Cầu Vồng",
      c1: "🍩 2. Đường Hầm",
      c2: "👑 3. Đường Vô Địch",
      slowmo: "⏱️ Quay chậm! Đang vẽ chân mới...",
      hintStart: "👇 Hãy vẽ hình đôi chân ở ô bên dưới để chạy!",
      hintLow: "💡 Trần thấp quá! Hãy vẽ chân nhỏ lại nhé!",
      hintStairs: "🪝 Cầu thang kìa! Vẽ hình móc leo siêu nhanh!",
      padTitle: "✏️ Vẽ nhiều nét xong bấm [Chạy!] nhé!",
      padLockedTitle: "🔒 Đang đua! Bấm [Chơi lại] để vẽ chân mới!",
      padWater: "Vẽ được nhiều nét!",
      padLockedWater: "🏁 Cố lên nào!",
      clearLbl: "Xóa",
      goStartLbl: "Chạy!",
      goLockedLbl: "Đang đua!",
      goSwapLbl: "Đổi chân!",
      presetLbl: "Mẫu vẽ nhanh",
      pWheel: "Bánh xe", pHook: "Chân dài", pSpider: "6 chân", pZig: "Lò xo",
      charLbl: "Nhân vật",
      restartLbl: "Chơi lại",
      winBadge: "🏆 VÔ ĐỊCH!!",
      loseBadge: "🥈 VỀ NHÌ! THỬ LẠI NHÉ!",
      legLbl: "Đôi chân bạn đã vẽ",
      fmTime: "Thời gian", fmStars: "Sao", fmSwaps: "Đổi chân",
      newBest: "🎉 Kỷ lục mới cho màn này!",
      nextBtn: "Màn tiếp theo →",
      retryBtn: "🔄 Chơi lại",
    },
  };
  const tr = (k) => (I18N[lang] && I18N[lang][k]) || I18N.both[k] || k;

  // ===== V29 LUXURY STUDIO AUDIO ENGINE (ElevenLabs Mastered SFX + Web Audio Studio Bus) =====
  let soundOn = true;
  try {
    if (localStorage.getItem("kkoryong-draw-sound") === "0") soundOn = false;
  } catch (_) {}
  if (window.KKORYONG_SFX) window.KKORYONG_SFX.setEnabled(soundOn);
  let audioCtx = null;

  function ensureCtx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function playStudio(key, opts) {
    if (!soundOn) return false;
    return Boolean(window.KKORYONG_SFX && window.KKORYONG_SFX.play(key, opts));
  }

  function tone(freq, dur = 0.12, type = "sine", vol = 0.13, delay = 0, slide = null) {
    if (!soundOn) return;
    const ctx = ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slide) osc.frequency.exponentialRampToValueAtTime(slide, now + dur);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function sfxUiClick(rate = 1.0) {
    if (playStudio("ui_click", { vol: 0.48, rate, pitchJitter: 0.04, minIntervalMs: 40 })) return;
    tone(520 * rate, 0.05, "triangle", 0.08, 0, 680 * rate);
  }
  function sfxDrawPop() {
    if (playStudio("draw_pop", { vol: 0.44, rate: 1.0, pitchJitter: 0.08, minIntervalMs: 60 })) return;
    tone(480, 0.05, "sine", 0.08, 0, 640);
  }
  function sfxCountdownTick(remainSec = 3) {
    const rate = remainSec <= 1 ? 1.18 : remainSec === 2 ? 1.08 : 0.98;
    if (playStudio("countdown_tick", { vol: 0.65, rate, minIntervalMs: 250 })) return;
    tone(660 * rate, 0.08, "triangle", 0.12);
  }
  function sfxUnlockFanfare() {
    if (playStudio("unlock_fanfare", { vol: 0.88, rate: 1.0 })) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.18, "triangle", 0.12, i * 0.06));
  }
  function sfxSwap(shapeHint = null) {
    const rateMap = { wheel: 0.96, hook: 1.02, spider: 1.10, spring: 1.16, star: 1.22, square: 0.90 };
    const rate = rateMap[shapeHint || currentShapeKind] || 1.0;
    if (playStudio("swap_morph", { vol: 0.72, rate, pitchJitter: 0.03, minIntervalMs: 70 })) return;
    tone(360, 0.1, "triangle", 0.14, 0, 740);
    tone(660, 0.12, "sine", 0.1, 0.05, 990);
  }
  function sfxStar(n) {
    const rates = [1.0, 1.06, 1.12, 1.19, 1.26, 1.33, 1.41, 1.50];
    const rate = rates[(n || 0) % rates.length];
    if (playStudio("star_coin", { vol: 0.66, rate, minIntervalMs: 45 })) return;
    const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66];
    const f = scale[n % scale.length];
    tone(f, 0.14, "sine", 0.14, 0, f * 1.15);
    tone(f * 1.5, 0.14, "triangle", 0.08, 0.04);
  }
  function sfxBounce() {
    if (playStudio("bounce_boing", { vol: 0.68, rate: 1.0, pitchJitter: 0.06, minIntervalMs: 110 })) return;
    tone(220, 0.22, "sine", 0.16, 0, 680);
  }
  function sfxBoost() {
    if (playStudio("boost_pad", { vol: 0.74, rate: 1.0, pitchJitter: 0.04, minIntervalMs: 160 })) return;
    tone(420, 0.25, "sawtooth", 0.08, 0, 1120);
  }
  function sfxGrunt(intensity = 0.5) {
    if (playStudio("grunt_cute", { vol: 0.42 + intensity * 0.16, rate: 0.92 + intensity * 0.18, minIntervalMs: 420 })) return;
    const base = 170 + intensity * 45;
    tone(base, 0.16, "triangle", 0.11, 0, base * 0.84);
    tone(base * 1.18, 0.14, "sine", 0.07, 0.07, base * 1.32);
  }
  function sfxEggCrack() {
    if (playStudio("egg_crack", { vol: 0.78, rate: 1.0, minIntervalMs: 120 })) return;
    tone(520, 0.08, "triangle", 0.16, 0, 880);
    tone(780, 0.11, "sine", 0.14, 0.05, 1240);
    tone(1046, 0.14, "sine", 0.12, 0.11, 1480);
  }
  function sfxJumbo() {
    if (playStudio("jumbo_power", { vol: 0.80, rate: 1.0, minIntervalMs: 150 })) return;
    tone(180, 0.18, "sawtooth", 0.12, 0, 440);
    tone(260, 0.22, "triangle", 0.14, 0.08, 660);
  }
  function sfxRocket() {
    if (playStudio("rocket_dash", { vol: 0.78, rate: 1.0, minIntervalMs: 180 })) return;
    tone(320, 0.28, "sawtooth", 0.09, 0, 1280);
    tone(640, 0.22, "sine", 0.11, 0.06, 1520);
  }
  function sfxThunder() {
    if (playStudio("thunder_zap", { vol: 0.76, rate: 1.0, pitchJitter: 0.05, minIntervalMs: 180 })) return;
    tone(240, 0.12, "sawtooth", 0.13, 0, 95);
    tone(880, 0.08, "square", 0.09, 0.04, 320);
    tone(150, 0.22, "triangle", 0.12, 0.09, 68);
  }
  function sfxHoneyDrop() {
    if (playStudio("honey_splat", { vol: 0.64, rate: 0.92, pitchJitter: 0.06, minIntervalMs: 180 })) return;
    tone(420, 0.14, "sine", 0.13, 0, 220);
    tone(260, 0.16, "triangle", 0.11, 0.07, 190);
  }
  function sfxFirework(delay = 0) {
    if (!soundOn) return;
    const pan = (Math.random() - 0.5) * 1.1;
    if (playStudio("firework_pop", { vol: 0.66, rate: 1.0, pitchJitter: 0.14, delay, pan })) return;
    const ctx = ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const dur = 0.22;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.055));
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filt = ctx.createBiquadFilter();
    filt.type = "bandpass";
    filt.frequency.setValueAtTime(1100 + Math.random() * 600, now);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(filt);
    filt.connect(g);
    g.connect(ctx.destination);
    src.start(now);
    src.stop(now + dur + 0.02);
  }

  function sfxWin() {
    if (playStudio("win_fanfare", { vol: 0.92, rate: 1.0 })) {
      sfxFirework(0.32);
      sfxFirework(0.85);
      sfxFirework(1.45);
      return;
    }
    const melody = [
      { f: 523.25, t: 0.00, d: 0.14 },
      { f: 659.25, t: 0.12, d: 0.14 },
      { f: 783.99, t: 0.24, d: 0.14 },
      { f: 1046.5, t: 0.36, d: 0.30 },
      { f: 783.99, t: 0.64, d: 0.14 },
      { f: 1046.5, t: 0.78, d: 0.62 },
    ];
    for (const n of melody) tone(n.f, n.d, "triangle", 0.16, n.t);
    sfxFirework(0.18);
    sfxFirework(0.55);
    sfxFirework(0.95);
  }
  function sfxLose() {
    if (playStudio("lose_aww", { vol: 0.80, rate: 1.0 })) return;
    [440, 392, 330, 293.66].forEach((f, i) => tone(f, 0.2, "sine", 0.11, i * 0.1));
  }
  function sfxCheerTap(pct = 50) {
    const rate = 0.86 + Math.min(100, Math.max(0, pct)) * 0.0052;
    if (playStudio("cheer_tap", { vol: 0.56, rate, minIntervalMs: 55 })) return;
    const f = 360 + pct * 4.2;
    tone(f, 0.08, "triangle", 0.09, 0, f * 1.18);
  }
  function sfxTurboLaunch() {
    if (playStudio("turbo_launch", { vol: 0.84, rate: 1.0, minIntervalMs: 250 })) return;
    tone(320, 0.34, "sawtooth", 0.09, 0, 1180);
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.18, "triangle", 0.11, i * 0.045));
  }
  function sfxOvertaken() {
    if (playStudio("overtaken", { vol: 0.62, rate: 1.0, minIntervalMs: 450 })) return;
    tone(520, 0.11, "square", 0.06, 0, 390);
    tone(390, 0.14, "square", 0.06, 0.12, 310);
  }
  function sfxOvertake() {
    if (playStudio("overtake", { vol: 0.76, rate: 1.0, pitchJitter: 0.04, minIntervalMs: 380 })) return;
    tone(587.33, 0.11, "triangle", 0.12, 0, 880);
    tone(880, 0.16, "sine", 0.11, 0.09, 1174.66);
  }
  function sfxHeartbeat() {
    tone(92, 0.09, "sine", 0.11, 0, 58);
    tone(84, 0.11, "sine", 0.09, 0.14, 52);
  }
  function sfxSticky() {
    if (playStudio("honey_splat", { vol: 0.62, rate: 1.04, pitchJitter: 0.07, minIntervalMs: 360 })) return;
    tone(190, 0.12, "triangle", 0.10, 0, 95);
    tone(120, 0.10, "sine", 0.08, 0.08, 240);
  }
  function sfxSlip() {
    if (playStudio("ice_slip", { vol: 0.66, rate: 1.0, pitchJitter: 0.06, minIntervalMs: 420 })) return;
    tone(420, 0.14, "sine", 0.10, 0, 980);
    tone(980, 0.14, "sine", 0.08, 0.13, 360);
  }
  function sfxWind() {
    if (playStudio("wind_gust", { vol: 0.56, rate: 1.0, pitchJitter: 0.06, minIntervalMs: 550 })) return;
    tone(260, 0.22, "sine", 0.06, 0, 175);
  }
  function sfxRaceStart() {
    if (playStudio("race_start", { vol: 0.86, rate: 1.0 })) return;
    tone(523.25, 0.08, "triangle", 0.13, 0.00);
    tone(659.25, 0.08, "triangle", 0.13, 0.08);
    tone(1046.5, 0.20, "sine", 0.16, 0.16, 1174.66);
  }
  function sfxSplash() {
    if (playStudio("water_splash", { vol: 0.58, rate: 1.0, pitchJitter: 0.09, minIntervalMs: 260 })) return;
    tone(320, 0.09, "sine", 0.09, 0.00, 560);
    tone(480, 0.10, "triangle", 0.07, 0.04, 240);
  }

  // ===== MOVEMENT MODE CONFIG (Relaxed comedic pace — watch every obstacle reaction clearly!) =====
  const MODE_CONFIG = {
    wheel: {
      id: "wheel",
      icon: "⭕",
      color: "#0ea5e9",
      label: { both: "⭕ 바퀴! · Bánh xe!", ko: "⭕ 바퀴!", vi: "⭕ Bánh xe!" },
      speed: 2.1,
      motorOmega: 0.088,
      traction: 0.0024,
      restitution: 0.0,
      friction: 0.96,
      jumpImpulse: 0,
      jumpIntervalMs: 0,
      strideForce: 0,
      strideIntervalMs: 0,
      strideLift: 0,
    },
    spring: {
      id: "spring",
      icon: "🌀",
      color: "#a855f7",
      label: { both: "🌀 스프링! · Lò xo!", ko: "🌀 스프링!", vi: "🌀 Lò xo!" },
      speed: 1.95,
      motorOmega: 0.03,
      traction: 0.0017,
      restitution: 0.42,
      friction: 0.72,
      jumpImpulse: 6.9,
      jumpIntervalMs: 1020,
      strideForce: 0,
      strideIntervalMs: 0,
      strideLift: 0,
    },
    legs: {
      id: "legs",
      icon: "🦵",
      color: "#10b981",
      label: { both: "🦵 다리! · Đôi chân!", ko: "🦵 다리!", vi: "🦵 Đôi chân!" },
      speed: 2.0,
      motorOmega: 0.08,
      traction: 0.0028,
      restitution: 0.0,
      friction: 0.16,
      jumpImpulse: 0,
      jumpIntervalMs: 0,
      strideForce: 0.0036,
      strideIntervalMs: 420,
      strideLift: 0,
    },
    chaos: {
      id: "chaos",
      icon: "💥",
      color: "#f97316",
      label: { both: "💥 카오스! · Hỗn loạn!", ko: "💥 카오스!", vi: "💥 Hỗn loạn!" },
      speed: 1.7,
      motorOmega: 0.105,
      traction: 0.0015,
      restitution: 0.0,
      friction: 0.95,
      jumpImpulse: 0,
      jumpIntervalMs: 0,
      strideForce: 0,
      strideIntervalMs: 0,
      strideLift: 0,
    },
  };

  // ===== RIVAL AI CONFIG (Randomly uses ALL 4 modes so player can genuinely WIN or LOSE!) =====
  const RIVAL_CONFIG = {
    modes: ["wheel", "spring", "legs", "chaos"],
    swapMinSec: 3.0,
    swapMaxSec: 5.5,
    modeSpeedMult: {
      wheel: 1.24,
      spring: 1.06,
      legs: 0.98,
      chaos: 0.66,
    },
    chaosShape: [
      { x: -34, y: -14 }, { x: -4, y: 26 }, { x: 24, y: -22 }, { x: 38, y: 18 },
    ],
    legsShape: [
      { x: -24, y: 30 }, { x: -10, y: 0 }, { x: 10, y: 0 }, { x: 24, y: 30 },
    ],
    // 🔥 V23 Competitive Pack-Racing + Fair Sprint: keeps pack thrillingly close, NEVER throws 1st place for free!
    packRacing: {
      enabled: true,
      catchUpGapPx: 170,     // Rivals >170px behind push hard to keep race neck-and-neck
      maxCatchUpMult: 1.56,
      easeAheadGapPx: 420,   // Leading rival only eases slightly if way ahead (>420px), still beats lazy player!
      minEaseMult: 0.90,
      disableFinalPct: 0.80, // Pure fair no-mercy sprint in the final 20% to finish line!
    },
  };

  // Explicit mapping for the 6 quick-template shape-shifter buttons
  const PRESET_MODE_MAP = {
    wheel: "wheel",
    hook: "legs",
    spider: "legs",
    zigzag: "spring",
    star: "legs",
    square: "chaos",
  };
  const PRESET_SHAPE_MAP = {
    wheel: "wheel",
    hook: "longleg",
    spider: "spider",
    zigzag: "spring",
    star: "star",
    square: "square",
  };

  // ===== PRESET LEG SHAPES (Wheel, 180° Hook, 6-Leg Spider, Spring Zigzag, Spiky Star Saw, Tank Square) =====
  const PRESETS = {
    wheel: (() => {
      const pts = [];
      for (let i = 0; i <= 14; i += 1) {
        const a = (Math.PI * 2 * i) / 14;
        pts.push({ x: Math.cos(a) * 44, y: Math.sin(a) * 44 });
      }
      return pts;
    })(),
    hook: [
      { x: 0, y: 0 }, { x: 4, y: 18 }, { x: 6, y: 38 },
      { x: 20, y: 48 }, { x: 28, y: 42 },
    ],
    // 6-Leg Spider / Gear (3 crossing radial spokes = 6 crisp alternating feet!)
    spider: (() => {
      const r = 44;
      return [0, 60, 120].map((deg) => {
        const rad = (deg * Math.PI) / 180;
        return [
          { x: -Math.cos(rad) * r, y: -Math.sin(rad) * r },
          { x: 0, y: 0 },
          { x: Math.cos(rad) * r, y: Math.sin(rad) * r },
        ];
      });
    })(),
    zigzag: [
      { x: -16, y: -44 }, { x: 20, y: -22 }, { x: -20, y: 0 },
      { x: 20, y: 22 }, { x: -16, y: 44 },
    ],
    // ⭐ Spiky 5-Point Star Saw (Ice-gripping spikes!)
    star: (() => {
      const pts = [];
      for (let k = 0; k <= 10; k += 1) {
        const rad = k % 2 === 0 ? 45 : 22;
        const a = -Math.PI / 2 + (k * Math.PI) / 5;
        pts.push({ x: Math.cos(a) * rad, y: Math.sin(a) * rad });
      }
      return pts;
    })(),
    // 🔲 Heavy Armored Tank Square (Cuts straight through headwind!)
    square: [
      { x: -34, y: -34 }, { x: 34, y: -34 }, { x: 34, y: 34 },
      { x: -34, y: 34 }, { x: -34, y: -34 },
    ],
  };

  // ===== ⑦ V20 PURE 180° DUAL-MOTOR RIGID-BODY PHYSICS CONFIG (Draw Climber Authentic Core!) =====
  const PURE_MOTOR_CONFIG = {
    motorGain: 0.34,          // Soft proportional torque convergence (prevents Matter.js floor-jam explosions!)
    maxAngularAccel: 0.048,   // Smooth max angular acceleration per frame
    twinPhaseGain: 0.09,      // Keeps Leg B smoothly 180° opposite Leg A after bumps
    // Base target angular speed (rad/frame) per shape geometry
    omega: {
      wheel: 0.094,           // Smooth steady roll
      triangle: 0.090,        // Rhythmic 3-beat clunky thump!
      square: 0.095,          // Sturdy armored tank clack!
      star: 0.104,            // Spiky ice-saw spin!
      spider: 0.112,          // Rapid 6-leg patter-patter crawl!
      longleg: 0.096,         // Proud 180° alternating long strides!
      hook: 0.098,            // 180° alternating hook climbing!
      chaos: 0.090,           // Wild tumbling doodle
    },
    // Rotational-to-linear traction efficiency per shape geometry
    flatGrip: {
      wheel: 0.78,            // Highest flat efficiency (no bouncing energy loss)
      triangle: 0.56,         // Energy lost to 3-corner bouncing (funnier & slower on flat)
      square: 0.68,           // Heavy tank forward push (immune to wind!)
      star: 0.72,             // Spiky star grip (king of ice!)
      spider: 0.74,           // Continuous 6-tip contact (zero dead zone!)
      longleg: 0.70,          // Big 180° alternating stride
      hook: 0.68,
      chaos: 0.60,
    },
    // Uphill speed caps per shape geometry (cozy kids watchability!)
    uphillMaxVx: {
      longleg: 2.15,          // Fastest uphill climber (~110-122 px/s)
      hook: 2.10,             // Great stair/slope climber (~106-118 px/s)
      spider: 1.98,           // Steady 6-leg all-terrain climber (~100-112 px/s)
      star: 1.92,             // Spiky star bites into slopes & ice!
      square: 1.82,           // Corner-biting blocky climb (~82-92 px/s)
      triangle: 1.66,         // Clunky 3-beat climb (~72-84 px/s)
      chaos: 1.48,
      wheel: 1.38,            // Smooth wheel rolls steadily (~62-70 px/s), slower than legs/spider
    },
    // Downhill speed caps per shape geometry
    downhillMaxVx: {
      wheel: 2.75,            // Fastest silky downhill roll (~165-175 px/s)
      star: 2.25,             // Spiky fast roll
      spider: 2.15,           // Brisk steady 6-leg descent (~125 px/s)
      square: 2.02,           // Heavy tank downhill momentum
      triangle: 1.88,         // Bouncy 3-beat downhill (~108 px/s)
      chaos: 1.85,
      longleg: 1.48,          // Careful 180° downhill strides (~88 px/s)
      hook: 1.45,
    },
    maxFlatVx: 2.25,          // Cozy flat-ground speed cap (prevents start-line bursts)
    maxAntiTeleportVx: 3.4,   // Hard anti-teleport safety net for non-item rotating motion
  };

  const SHAPE_LABELS = {
    wheel:    { icon: "⭕", color: "#0ea5e9", both: "⭕ 동그라미 바퀴! · Bánh xe tròn!", ko: "⭕ 동그라미 바퀴!", vi: "⭕ Bánh xe tròn!" },
    triangle: { icon: "△",  color: "#f59e0b", both: "△ 삼각 바퀴! · Tam giác lăn!",   ko: "△ 쿵쿵 삼각 바퀴!", vi: "△ Tam giác lăn!" },
    square:   { icon: "🔲", color: "#ec4899", both: "🔲 네모 탱크! · Xe tăng vuông!",  ko: "🔲 네모 탱크! (맞바람 돌파!)", vi: "🔲 Xe tăng chống gió!" },
    star:     { icon: "⭐", color: "#eab308", both: "⭐ 톱니별 스파이크! · Sao bám băng!", ko: "⭐ 톱니별! (얼음판 그립!)", vi: "⭐ Ngôi sao bám băng!" },
    spider:   { icon: "🕷️", color: "#10b981", both: "🕷️ 6발 거미! · Nhện 6 chân!",   ko: "🕷️ 타다닥 6발 거미!", vi: "🕷️ Nhện 6 chân!" },
    longleg:  { icon: "🦵", color: "#10b981", both: "🦵 긴 다리! (180° 교대 보행!)",  ko: "🦵 180° 긴 다리 걷기!", vi: "🦵 Chân dài bước đôi!" },
    hook:     { icon: "🪝", color: "#10b981", both: "🪝 갈고리 다리! · Chân móc!",    ko: "🪝 180° 갈고리 등반!", vi: "🪝 Chân móc leo dốc!" },
    spring:   { icon: "🌀", color: "#8b5cf6", both: "🌀 스프링 점프! · Nhảy lò xo!",  ko: "🌀 스프링 점프!", vi: "🌀 Nhảy lò xo!" },
    chaos:    { icon: "💥", color: "#f97316", both: "💥 카오스 도형! · Siêu dị!",     ko: "💥 카오스 도형!", vi: "💥 Hình siêu dị!" },
  };

  // ===== ① LEG ZONE & SIZE-INDEPENDENT CLIMB / VISIBILITY CONFIG =====
  const LEG_ZONE_CONFIG = {
    hubOffsetY: 6,         // Natural hip/waist pivot for legs & spring
    wheelHubOffsetY: 8,    // Natural center-body axle for rotating wheel & chaos polygons
    maxWidth: 96,          // Generous horizontal span for drawn legs/spring
    maxHeight: 62,         // Generous vertical span for drawn legs/spring
    wheelRadiusMax: 44,    // Full-size bold circular wheel
    chaosRadiusMax: 44,    // Full-size bold rotating triangle/square/chaos polygon
  };

  // ① Climb power decoupled from drawn leg size (normal/small legs climb stairs effortlessly!)
  const CLIMB_CONFIG = {
    stepHeightPx: 14,       // Step height tuned to normal-size legs (14px x 2 steps)
    wallHeightPx: 44,       // Toy wall height tuned for fair climbing
    legClimbReachPx: 54,    // Reach distance for legs/hook stair climbing (independent of leg size!)
    legClimbTorqueY: -3.8,  // Upward climb lift when legs/hook engage a step
    legClimbForwardX: 2.1,  // Forward push when legs/hook climb over a step
    wheelStepAssistY: -2.7, // Gentle climb assist so normal/small wheels & polygons also clear stairs
    climbCooldownSec: 0.24, // Smooth rhythmic step-by-step climbing cadence
  };

  // ② Character visibility config: character ALWAYS renders ON TOP with crisp outline; legs semi-transparent behind!
  const LEG_RENDER_CONFIG = {
    charAlwaysOnTop: true,  // Character sprite ALWAYS renders above drawn legs/wheels
    legAlpha: 0.72,         // Drawn leg/wheel opacity so character & background stay crystal clear
    legBackAlpha: 0.56,     // Back leg opacity for natural depth
    rivalLegAlpha: 0.72,    // Rival leg opacity behind rival sprite
    charOutlineWidth: 3.2,  // Crisp sticker outline thickness around character sprite
    charOutlineColor: "rgba(255, 255, 255, 0.96)",
    charShadowColor: "rgba(15, 23, 42, 0.28)",
    charShadowBlur: 6,
  };

  // ③ Cinema Camera Zoom & Full-Viewport Stage Config (stage expands BIG when draw pad hides during race!)
  const CAMERA_CONFIG = {
    preRaceWorldW: 540,
    preRaceWorldH: 360,
    racingMinWorldW: 255,     // Narrow mobile portrait sees ~255 world units -> Kkoryong ~2.1x BIGGER!
    racingMinWorldH: 265,     // Widescreen desktop sees ~265 world units tall -> Kkoryong ~1.9x BIGGER!
    racingMaxZoom: 2.1,       // Crisp cap so character & obstacles stay razor-sharp
    playerAnchorXRatio: 0.30, // Keep player left-of-center so 70% ahead shows obstacles & rivals
    playerAnchorYRatio: 0.64, // Desktop widescreen framing
    portraitAnchorYRatio: 0.74, // Mobile portrait framing (rich sky/rainbow above + sleek ground band below)
    zoomLerp: 0.14,
  };

  // ===== ② CHARACTER STRAIN ("끙끙 상태") CONFIG =====
  const STRAIN_CONFIG = {
    triggerSec: 0.45,      // Blocked/slow duration before entering 끙끙 state
    speedThreshold: 0.85,  // Forward vx below this counts as struggling
    rampSec: 0.95,         // Fast visible ramp to full crimson blush & shiver
    recoverRate: 2.6,      // Recovery speed once moving forward again
    shakeAmpPx: 5.5,       // Clearly visible cute body shiver
    shakeFreqHz: 28,       // Shiver frequency
    minBlushAlpha: 0.34,   // Immediately noticeable rosy flush on entry
    maxBlushAlpha: 0.78,   // Vivid comic crimson face tint at peak strain!
    sweatIntervalMs: 210,  // Flying blue sweat droplets + steam puffs
    gruntIntervalMs: 740,  // Cute WebAudio "끙~!" interval
    autoHopSec: 2.2,       // Kid-safe guaranteed "영차!" climb hop after funny 끙끙 so EVERY shape finishes!
  };

  // ④ 100% Kkoryong-Original Magic Dragon Egg Items (Copyright-clean original 4-Brother items!)
  const ITEM_CONFIG = {
    eggRadius: 21,
    pickupDist: 50,
    jumbo: {
      id: "jumbo",
      icon: "🍩",
      ko: "🍩 뚱룡이 왕도넛! 점보 거대화!!",
      vi: "🍩 Bánh Donut Khổng Lồ!!",
      both: "🍩 왕도넛 거대화!! · Donut Khổng Lồ!!",
      color: "#ec4899",
      durationSec: 3.5,
      scale: 1.62,
      speedMult: 1.48,
    },
    rocket: {
      id: "rocket",
      icon: "🫧",
      ko: "🫧 꼬룡이 무지개 버블 로켓!!",
      vi: "🫧 Tên Lửa Bong Bóng Cầu Vồng!!",
      both: "🫧 무지개 버블 로켓!! · Tên Lửa Cầu Vồng!!",
      color: "#0ea5e9",
      durationSec: 2.5,
      speedMult: 1.68,
      hoverHeight: 42,
    },
    cloud: {
      id: "cloud",
      icon: "🌩️",
      ko: "🌩️ 장난꾸러기 먹구름! 1등 찌릿!!",
      vi: "🌩️ Mây Sấm Nghịch Ngợm! Giật Hạng 1!!",
      both: "🌩️ 먹구름 찌릿!! · Mây Sấm Giật Hạng 1!!",
      color: "#8b5cf6",
      durationSec: 2.0,
      stunSec: 2.0,
    },
    honey: {
      id: "honey",
      icon: "🍯",
      ko: "🍯 꿀단지 투척! 뒤따르는 친구 끈끈이!",
      vi: "🍯 Thả Hũ Mật Ong! Bẫy Bạn Phía Sau!",
      both: "🍯 꿀단지 함정 투척! · Thả Bẫy Mật Ong!",
      color: "#f59e0b",
      durationSec: 1.4,
      puddleW: 115,
      rivalSlowSec: 2.4,
    },
  };

  // ===== ③ OBSTACLE / TRAP CONFIG (9 kid-friendly types, tuned for fun visible reactions!) =====
  const OBSTACLE_CONFIG = {
    step:   { ko: "턱",         vi: "Bậc",       fill: "#fb923c", stroke: "#ea580c", friction: 0.98, restitution: 0.02 },
    slope:  { ko: "경사",       vi: "Dốc",       fill: "#34d399", stroke: "#059669", friction: 0.95, restitution: 0.02 },
    wall:   { ko: "벽",         vi: "Tường",     fill: "#f472b6", stroke: "#db2777", friction: 0.95, restitution: 0.02 },
    gap:    { ko: "틈",         vi: "Hố nhỏ",    fill: "#c084fc", stroke: "#9333ea", cushionBoostY: -8.6 },
    ice:    { ko: "미끄럼",     vi: "Trượt băng",fill: "#7dd3fc", stroke: "#0284c7", friction: 0.015, wheelSpinMult: 1.95, wheelGripMult: 0.44, legGripMult: 0.92 },
    sticky: { ko: "끈끈이",     vi: "Dính",      fill: "#f59e0b", stroke: "#b45309", dampingX: 0.68, maxSpeed: 0.42, omegaMult: 0.26 },
    bounce: { ko: "통통이",     vi: "Nhún",      fill: "#10b981", stroke: "#047857", boostY: -10.8 },
    wind:   { ko: "바람",       vi: "Gió",       fill: "#38bdf8", stroke: "#0369a1", defaultForceX: -0.0028, wheelPush: 0.048, springAirPush: 0.11, legPush: 0.018 },
    moving: { ko: "움직이는블록", vi: "Khối chạy", fill: "#a78bfa", stroke: "#6d28d9", friction: 0.98 },
  };

  // ===== ⑤ LEVEL SEGMENT & CHASE STORM CLOUD CONFIG (Course 1: Cozy Kids Pace! Uphill -> Gap -> Downhill!) =====
  const SEGMENT_CONFIG = {
    uphill: {
      ko: "⛰️ 1/3 오르막 · 긴 다리 유리!",
      vi: "⛰️ 1/3 Lên dốc · Chân dài lợi thế!",
      recommendedMode: "legs",
      legsBaseMult: 1.0,          // Cozy kids climb speed (never rockets!)
      longLegRadiusPx: 36,        // Long legs (radius >= 36px) get gentle climb edge
      longLegBonusMult: 1.22,     // Long legs ~115-125 px/s vs short legs ~95 px/s
      maxLegUphillVx: 2.15,       // Strict cozy cap for long legs uphill (~110-120 px/s — silky upright stride, zero teleport!)
      maxShortLegUphillVx: 1.75,  // Strict cozy cap for short legs uphill (~88-98 px/s)
      wheelPenaltyMult: 0.68,     // Wheels still roll uphill steadily (~55-68 px/s), slower than long legs so player wants to swap!
      maxWheelUphillVx: 1.38,     // Steady uphill roll cap for wheels
      minWheelUphillVx: 0.92,     // Guarantees circle ALWAYS rolls up the slope (never stalls!)
      springPenaltyMult: 0.76,    // Springs bounce slowly uphill
      chaosPenaltyMult: 0.68,
      slopeGravityDrag: 0.0005,   // Gentle slope drag so wheels roll slowly rather than stopping
    },
    gap: {
      ko: "🕳️ 2/3 절벽 틈 · 스프링 점프!",
      vi: "🕳️ 2/3 Vực thẳm · Nhảy lò xo!",
      recommendedMode: "spring",
      springJumpBoostX: 6.2,      // Smooth high parabolic arc that reliably clears the 165px cliff chasm
      springJumpBoostY: -12.2,
      fallKnockbackPx: 140,       // Kid-safe: falling into cliff pushes back to takeoff ledge (NO game over!)
      fallSlowSec: 1.0,           // Brief dizzy slow before retrying
      fallResetLiftY: 74,
      cliffDropThresholdPx: 64,   // Depth below cliff lip that triggers gap fall recovery
    },
    downhill: {
      ko: "🎢 3/3 내리막 · 바퀴 초고속!",
      vi: "🎢 3/3 Xuống dốc · Bánh xe siêu nhanh!",
      recommendedMode: "wheel",
      wheelAccelMult: 1.25,       // Fun cozy wheel momentum downhill (~155-170 px/s, watchable for kids!)
      wheelMaxSpeedBonus: 0.65,   // Gentle extra downhill speed (NO bullet-train rocket!)
      maxWheelDownhillVx: 2.75,   // Strict cozy max speed for wheel downhill (~165 px/s)
      maxLegsDownhillVx: 1.42,    // Careful cozy footsteps for legs downhill (~85 px/s)
      maxOtherDownhillVx: 1.85,   // Spring/Chaos cozy downhill cap (~110 px/s)
      legsDownhillMult: 0.78,
      springDownhillMult: 0.85,
      chaosDownhillMult: 1.0,
      gravityAssistForce: 0.0014, // Smooth downhill gravity boost without runaway speed
    },
  };

  const CHASE_CLOUD_CONFIG = {
    enabledOnSegmented: true,    // Active on segmented courses (Course 1 rainbow)
    startOffsetX: 270,           // Starts behind player at start line
    graceSec: 4.5,               // Initial grace seconds before cloud starts chasing
    lingerTriggerSec: 4.0,       // Lingering >= X sec in one segment makes cloud surge!
    baseSpeedPxSec: 42,          // Calm kid-watchable background pursuit speed
    lingerSurgeSpeedPxSec: 104,  // Outpaces wheel uphill (~66 px/s) to create swap tension, while Long Legs (~111 px/s) escape!
    maxBehindPx: 320,            // Keeps cloud visible near left side of stage for tension
    catchDistancePx: 42,         // Distance at which cloud boops player
    pushBackPx: 70,              // Gentle kid-safe knockback (NEVER game over!)
    slowSec: 1.6,                // Temporary slow duration when caught
    slowSpeedMult: 0.52,         // Speed multiplier during slow-down
    retreatAfterHitPx: 220,      // Cloud backs off after booping so player isn't loop-trapped
    hitCooldownSec: 2.4,         // Brief recovery immunity after hit
  };

  // ===== ⑥ HIGH-IMPACT RACE DISPLAY & TENSION HUD CONFIG (All 4 Upgrades Exposed!) =====
  const HUD_IMPACT_CONFIG = {
    // ① Left/Right Edge Proximity Radar (Chasing Rival + Chase Cloud + Ahead Rival Target)
    rivalBehindAlertPx: 420,     // Show left-edge alert when chasing rival is within 420px behind
    rivalBehindDangerPx: 145,    // Red pulsing danger + jitter when rival is within 145px behind!
    rivalAheadTargetPx: 540,     // Show right-edge target when rival ahead is within 540px
    cloudAlertPx: 270,           // Show left-edge storm cloud warning when cloud is within 270px!
    // ② Live Elevation + Storm Cloud Race Radar Bar (drawn inside top of race stage)
    radarEnabled: true,
    radarHeightFull: 38,
    radarHeightCompact: 28,
    // ③ Overtake / Overtaken 1s Comic Cut-In + Big Rank Pop
    overtakeCutinSec: 1.05,
    overtakeShakeSec: 0.24,
    // ④ Segment / Cliff Telegraph Warning + Swap Button Urgency + Manga Speed Lines
    cliffTelegraphStartPx: 420,  // Warn player 420px before cliff lip if not in Spring mode!
    cliffTelegraphEndPx: 25,
    uphillCloudTelegraphPx: 230, // Warn to swap to Long Legs on uphill when cloud approaches
    speedLineMinVx: 2.35,        // Trigger comic speed lines during downhill wheel / turbo / rocket
  };

  // Declarative course definitions (V27: ~90-Second Diverse 3D Multi-Biome + Rich Obstacle Grand Prix, ZERO Cliffs!)
  const COURSE_DATA = [
    {
      id: "rainbow",
      finishX: 15600,
      floorY: 340,
      skyTop: "#7dd3fc",
      skyBot: "#fef9c3",
      groundTop: "#34d399",
      groundBody: "#059669",
      flatTheme: "asphalt",
      rivalSpeed: 124,
      startFlatLength: 520,
      segments: [
        // Stage 1: Mountain 1 -> Water 1 -> Coaster 1 -> Obstacle Plaza 1 (Ice + Wall)
        { id: "r-up1",   type: "uphill",   length: 1080, height: 195, difficulty: 1.0,  labelKo: "🪜 1차 무지개 오르막!", labelVi: "🪜 Lên dốc 1!" },
        { id: "r-wat1",  type: "water",    length: 760,               difficulty: 1.0,  labelKo: "🌊 1차 스카이 물길!",   labelVi: "🌊 Bơi sông 1!" },
        { id: "r-dn1",   type: "downhill", length: 1040, height: 195, difficulty: 1.0,  labelKo: "🎢 1차 부스트 내리막!", labelVi: "🎢 Xuống dốc 1!" },
        { id: "r-plz1",  type: "flat",     length: 1080,              difficulty: 1.0,  labelKo: "🧊 얼음 & 허들 구간!",  labelVi: "🧊 Băng & Tường!" },
        // Stage 2: Mountain 2 -> Water 2 -> Coaster 2 -> Obstacle Plaza 2 (Sticky + Wind + Bounce)
        { id: "r-up2",   type: "uphill",   length: 1080, height: 215, difficulty: 1.04, labelKo: "🪜 2차 구름 오르막!",   labelVi: "🪜 Lên dốc 2!" },
        { id: "r-wat2",  type: "water",    length: 760,               difficulty: 1.04, labelKo: "🌊 2차 급류 수영!",     labelVi: "🌊 Bơi sông 2!" },
        { id: "r-dn2",   type: "downhill", length: 1040, height: 215, difficulty: 1.04, labelKo: "🎢 2차 롤러코스터!",    labelVi: "🎢 Xuống dốc 2!" },
        { id: "r-plz2",  type: "flat",     length: 1140,              difficulty: 1.04, labelKo: "🍯 꿀 & 강풍 터널!",    labelVi: "🍯 Mật & Gió mạnh!" },
        // Stage 3: Mountain 3 -> Water 3 -> Coaster 3 -> Obstacle Plaza 3 (Stairs + Ice + Sticky)
        { id: "r-up3",   type: "uphill",   length: 1080, height: 225, difficulty: 1.07, labelKo: "🪜 3차 하늘 오르막!",   labelVi: "🪜 Lên dốc 3!" },
        { id: "r-wat3",  type: "water",    length: 760,               difficulty: 1.07, labelKo: "🌊 3차 파도 물길!",     labelVi: "🌊 Bơi sông 3!" },
        { id: "r-dn3",   type: "downhill", length: 1040, height: 225, difficulty: 1.07, labelKo: "🎢 3차 하이퍼 내리막!", labelVi: "🎢 Xuống dốc 3!" },
        { id: "r-plz3",  type: "flat",     length: 1180,              difficulty: 1.07, labelKo: "🧱 계단 & 장애물 파크!", labelVi: "🧱 Cầu thang & Băng!" },
        // Stage 4: Final Championship Summit -> Final Sky-Water -> Mega Sprint Coaster!
        { id: "r-up4",   type: "uphill",   length: 1040, height: 235, difficulty: 1.1,  labelKo: "🪜 파이널 정상 등반!",  labelVi: "🪜 Đỉnh dốc cuối!" },
        { id: "r-wat4",  type: "water",    length: 700,               difficulty: 1.1,  labelKo: "🌊 파이널 물길 질주!",  labelVi: "🌊 Bơi sông cuối!" },
        { id: "r-dn4",   type: "downhill", length: 1040, height: 235, difficulty: 1.1,  labelKo: "🎢 파이널 메가 스프린트!", labelVi: "🎢 Nước rút cuối!" },
      ],
      obstacles: [
        // Plaza 1 (x: 3400..4480)
        { type: "ice",    x: 3680, w: 320, h: 14 },
        { type: "wall",   x: 4160, w: 46,  h: CLIMB_CONFIG.wallHeightPx },
        // Plaza 2 (x: 7360..8500)
        { type: "sticky", x: 7640, w: 280, h: 14 },
        { type: "wind",   x: 8060, w: 340, h: 150, forceX: -0.0028 },
        { type: "bounce", x: 8380, w: 94,  h: 18 },
        // Plaza 3 (x: 11380..12560)
        { type: "step",   x: 11620, w: 72, h: CLIMB_CONFIG.stepHeightPx, steps: 3 },
        { type: "ice",    x: 12080, w: 300, h: 14 },
        { type: "sticky", x: 12400, w: 220, h: 14 },
        // Final sprint bonus right before finish (x: 15340..15600)
        { type: "bounce", x: 15420, w: 94, h: 18 },
      ],
      stars: [
        [920, -70], [1980, -56], [2920, -68], [3680, -65], [4160, -108],
        [4980, -70], [5960, -56], [6900, -68], [7640, -70], [8060, -72],
        [9040, -70], [9980, -56], [10920, -68], [11740, -118], [12080, -65],
        [13080, -70], [13940, -56], [14840, -68], [15420, -110],
      ],
      eggs: [
        [1420, -52], [3920, -52], [6340, -52], [8260, -52],
        [10360, -52], [12260, -52], [14220, -52],
      ],
    },
    {
      id: "donut",
      finishX: 16400,
      floorY: 340,
      skyTop: "#fbcfe8",
      skyBot: "#fef3c7",
      groundTop: "#f472b6",
      groundBody: "#db2777",
      flatTheme: "donut",
      rivalSpeed: 128,
      startFlatLength: 520,
      segments: [
        // Stage 1: Candy Obstacle Plaza 1 -> Donut Mountain 1 -> Cream River 1 -> Candy Coaster 1
        { id: "d-plz1",  type: "flat",     length: 1280,              difficulty: 1.0,  labelKo: "🍩 도넛 꿀 & 계단!",     labelVi: "🍩 Mật & Cầu thang!" },
        { id: "d-up1",   type: "uphill",   length: 1120, height: 195, difficulty: 1.02, labelKo: "🪜 1차 크림 언덕!",      labelVi: "🪜 Dốc kem 1!" },
        { id: "d-wat1",  type: "water",    length: 780,               difficulty: 1.02, labelKo: "🌊 딸기 우유 물길!",     labelVi: "🌊 Sông sữa dâu!" },
        { id: "d-dn1",   type: "downhill", length: 1080, height: 195, difficulty: 1.02, labelKo: "🎢 캔디 슬라이드 1!",    labelVi: "🎢 Trượt kẹo 1!" },
        // Stage 2: Candy Plaza 2 -> Donut Mountain 2 -> Cream River 2 -> Candy Coaster 2
        { id: "d-plz2",  type: "flat",     length: 1420,              difficulty: 1.05, labelKo: "🌬️ 강풍 & 와플 벽!",     labelVi: "🌬️ Gió & Tường bánh!" },
        { id: "d-up2",   type: "uphill",   length: 1140, height: 220, difficulty: 1.05, labelKo: "🪜 2차 초코 언덕!",      labelVi: "🪜 Dốc sôcôla 2!" },
        { id: "d-wat2",  type: "water",    length: 800,               difficulty: 1.05, labelKo: "🌊 시럽 물길 수영!",     labelVi: "🌊 Bơi sông siro!" },
        { id: "d-dn2",   type: "downhill", length: 1080, height: 220, difficulty: 1.05, labelKo: "🎢 캔디 슬라이드 2!",    labelVi: "🎢 Trượt kẹo 2!" },
        // Stage 3: Candy Plaza 3 -> Donut Summit 3 -> Cream River 3 -> Final Coaster 3
        { id: "d-plz3",  type: "flat",     length: 1460,              difficulty: 1.08, labelKo: "🧊 아이스크림 & 점프!",  labelVi: "🧊 Kem băng & Nhảy!" },
        { id: "d-up3",   type: "uphill",   length: 1120, height: 235, difficulty: 1.08, labelKo: "🪜 파이널 도넛 산!",     labelVi: "🪜 Đỉnh bánh Donut!" },
        { id: "d-wat3",  type: "water",    length: 760,               difficulty: 1.08, labelKo: "🌊 파이널 크림 수영!",   labelVi: "🌊 Bơi kem cuối!" },
        { id: "d-dn3",   type: "downhill", length: 1080, height: 235, difficulty: 1.08, labelKo: "🎢 도넛 부스트 질주!",   labelVi: "🎢 Tăng tốc Donut!" },
        // Stage 4: Grand Candy Finale Plaza (x: 13640..16400)
        { id: "d-plz4",  type: "flat",     length: 2520,              difficulty: 1.1,  labelKo: "🎪 파이널 장애물 랠리!", labelVi: "🎪 Chướng ngại cuối!" },
      ],
      obstacles: [
        // Plaza 1 (520..1800)
        { type: "sticky", x: 860,  w: 280, h: 14 },
        { type: "step",   x: 1380, w: 72,  h: CLIMB_CONFIG.stepHeightPx, steps: 2 },
        // Plaza 2 (4780..6200)
        { type: "wind",   x: 5120, w: 350, h: 150, forceX: -0.0029 },
        { type: "wall",   x: 5620, w: 46,  h: CLIMB_CONFIG.wallHeightPx },
        { type: "moving", x: 5980, w: 130, h: 20, axis: "y", range: 26, speedHz: 0.45 },
        // Plaza 3 (9220..10680)
        { type: "ice",    x: 9540, w: 340, h: 14 },
        { type: "sticky", x: 10040, w: 260, h: 14 },
        { type: "bounce", x: 10460, w: 94,  h: 18 },
        // Finale Plaza 4 (13640..16160)
        { type: "step",   x: 13960, w: 72, h: CLIMB_CONFIG.stepHeightPx, steps: 3 },
        { type: "wind",   x: 14560, w: 360, h: 150, forceX: -0.0030 },
        { type: "ice",    x: 15160, w: 340, h: 14 },
        { type: "wall",   x: 15680, w: 46, h: CLIMB_CONFIG.wallHeightPx },
        { type: "bounce", x: 16020, w: 94, h: 18 },
      ],
      stars: [
        [860, -68], [1480, -110], [2380, -68], [3320, -56], [4260, -68],
        [5120, -72], [5620, -108], [6780, -68], [7740, -56], [8680, -68],
        [9540, -65], [10040, -68], [11240, -68], [12180, -56], [13100, -68],
        [14080, -118], [14560, -72], [15160, -65], [16020, -112],
      ],
      eggs: [
        [1140, -52], [3520, -52], [5380, -52], [7940, -52],
        [10280, -52], [12380, -52], [14880, -52], [15860, -52],
      ],
    },
    {
      id: "legend",
      finishX: 17200,
      floorY: 340,
      skyTop: "#a5b4fc",
      skyBot: "#fde68a",
      groundTop: "#8b5cf6",
      groundBody: "#6d28d9",
      flatTheme: "legend",
      rivalSpeed: 133,
      startFlatLength: 520,
      segments: [
        // Stage 1: Royal Gauntlet 1 -> Peak 1 -> Sky River 1 -> Neon Coaster 1
        { id: "l-plz1",  type: "flat",     length: 1320,              difficulty: 1.04, labelKo: "👑 얼음 & 강풍 관문!",   labelVi: "👑 Băng & Gió!" },
        { id: "l-up1",   type: "uphill",   length: 1140, height: 220, difficulty: 1.05, labelKo: "🪜 1차 전설 산맥!",      labelVi: "🪜 Núi huyền thoại 1!" },
        { id: "l-wat1",  type: "water",    length: 800,               difficulty: 1.05, labelKo: "🌊 1차 은하수 물길!",    labelVi: "🌊 Sông ngân hà 1!" },
        { id: "l-dn1",   type: "downhill", length: 1100, height: 220, difficulty: 1.05, labelKo: "🎢 1차 네온 코스터!",    labelVi: "🎢 Trượt Neon 1!" },
        // Stage 2: Royal Gauntlet 2 -> Peak 2 -> Sky River 2 -> Neon Coaster 2
        { id: "l-plz2",  type: "flat",     length: 1460,              difficulty: 1.08, labelKo: "🧱 계단·꿀·벽 콤보!",    labelVi: "🧱 Thang·Mật·Tường!" },
        { id: "l-up2",   type: "uphill",   length: 1160, height: 235, difficulty: 1.08, labelKo: "🪜 2차 별빛 오르막!",    labelVi: "🪜 Dốc ánh sao 2!" },
        { id: "l-wat2",  type: "water",    length: 800,               difficulty: 1.08, labelKo: "🌊 2차 은하수 수영!",    labelVi: "🌊 Bơi ngân hà 2!" },
        { id: "l-dn2",   type: "downhill", length: 1100, height: 235, difficulty: 1.08, labelKo: "🎢 2차 네온 급강하!",    labelVi: "🎢 Trượt Neon 2!" },
        // Stage 3: Royal Gauntlet 3 -> Peak 3 -> Sky River 3 -> Neon Coaster 3
        { id: "l-plz3",  type: "flat",     length: 1520,              difficulty: 1.1,  labelKo: "⚡ 초고속 장애물 랠리!", labelVi: "⚡ Chuỗi chướng ngại!" },
        { id: "l-up3",   type: "uphill",   length: 1160, height: 245, difficulty: 1.1,  labelKo: "🪜 3차 왕관 정상!",      labelVi: "🪜 Đỉnh vương miện!" },
        { id: "l-wat3",  type: "water",    length: 820,               difficulty: 1.1,  labelKo: "🌊 3차 하늘 강물!",      labelVi: "🌊 Sông trên mây 3!" },
        { id: "l-dn3",   type: "downhill", length: 1120, height: 245, difficulty: 1.1,  labelKo: "🎢 파이널 네온 질주!",   labelVi: "🎢 Nước rút Neon!" },
        // Stage 4: Championship Royal Finale (14020..17200)
        { id: "l-plz4",  type: "flat",     length: 2920,              difficulty: 1.12, labelKo: "🏆 전설의 피니시 랠리!", labelVi: "🏆 Đích huyền thoại!" },
      ],
      obstacles: [
        // Gauntlet 1 (520..1840)
        { type: "ice",    x: 860,  w: 340, h: 14 },
        { type: "wind",   x: 1420, w: 360, h: 150, forceX: -0.0031 },
        // Gauntlet 2 (4880..6340)
        { type: "step",   x: 5140, w: 72,  h: CLIMB_CONFIG.stepHeightPx, steps: 3 },
        { type: "sticky", x: 5640, w: 280, h: 14 },
        { type: "wall",   x: 6100, w: 48,  h: CLIMB_CONFIG.wallHeightPx + 2 },
        // Gauntlet 3 (9400..10920)
        { type: "moving", x: 9680, w: 130, h: 20, axis: "x", range: 56, speedHz: 0.45 },
        { type: "ice",    x: 10120, w: 340, h: 14 },
        { type: "wind",   x: 10620, w: 340, h: 150, forceX: -0.0032 },
        // Championship Finale (14020..16940)
        { type: "sticky", x: 14340, w: 280, h: 14 },
        { type: "step",   x: 14840, w: 72,  h: CLIMB_CONFIG.stepHeightPx, steps: 3 },
        { type: "ice",    x: 15440, w: 340, h: 14 },
        { type: "wind",   x: 15980, w: 360, h: 150, forceX: -0.0032 },
        { type: "wall",   x: 16480, w: 48,  h: CLIMB_CONFIG.wallHeightPx + 2 },
        { type: "bounce", x: 16820, w: 94,  h: 18 },
      ],
      stars: [
        [860, -66], [1420, -72], [2400, -70], [3380, -56], [4340, -70],
        [5240, -118], [5640, -70], [6100, -110], [6920, -70], [7900, -56],
        [8860, -70], [9680, -96], [10120, -66], [10620, -72], [11520, -70],
        [12500, -56], [13460, -70], [14340, -70], [14960, -118], [15440, -66], [16820, -112],
      ],
      eggs: [
        [1140, -52], [3580, -52], [5880, -52], [8100, -52],
        [10380, -52], [12720, -52], [15180, -52], [16260, -52],
      ],
    },
  ];

  // ===== COURSES ENGINE BUILDER (Builds physics & visuals directly from COURSE_DATA!) =====
  const CAT_GROUND = 0x0001;
  const CAT_PLAYER = 0x0002;
  const CAT_OBSTACLE = 0x0004;

  // Track geometry containers
  let staticVisuals = [];
  let seesawBodies = [];
  let movingBlocks = [];

  function buildCourseFromData(course, world, items) {
    const baseY = course.floorY || 320;
    let cursorX = -160;
    let curY = baseY;

    const courseTheme = course.flatTheme || (course.id === "donut" ? "donut" : course.id === "legend" ? "legend" : "asphalt");
    // Helper to query exact built terrain Y at any X so obstacles/stars/eggs sit 100% flush on slopes & plazas!
    const sampleBuiltY = (tx) => {
      for (const v of staticVisuals) {
        if (v.type === "slope" && !v.isPitFloor && tx >= v.x1 - 2 && tx <= v.x2 + 2) {
          const t = Math.max(0, Math.min(1, (tx - v.x1) / Math.max(1, v.x2 - v.x1)));
          return v.y1 + (v.y2 - v.y1) * t;
        }
      }
      return baseY;
    };

    // ① Segmented Real-Elevation Builder (ALL 3 Courses: Multi-Biome 3D Sky-Track + Obstacle Plazas!)
    if (course.segments && course.segments.length) {
      const startEnd = course.startFlatLength || 360;
      addSlope(world, cursorX, curY, startEnd, curY, courseTheme);
      items.biomeGates.push({ x: 42, y: curY, theme: "start", color: course.groundTop || "#0ea5e9", labelKo: "🏁 출발!", labelVi: "🏁 XUẤT PHÁT!" });
      cursorX = startEnd;

      course.segments.forEach((seg, idx) => {
        const segStartX = cursorX;
        const segLen = Math.max(240, seg.length || 900);
        const segEndX = segStartX + segLen;
        const diff = seg.difficulty || 1.0;

        if (seg.type === "uphill") {
          const rise = Math.max(40, (seg.height || 180) * diff);
          const endY = curY - rise;
          items.biomeGates.push({ x: segStartX + 16, y: curY, theme: "uphill", color: "#f59e0b", labelKo: "🪜 오르막!", labelVi: "🪜 LEO DỐC!" });
          // Build smooth multi-piece rising slope (subdivided for extra crisp Matter.js contact!)
          const steps = 4;
          for (let k = 0; k < steps; k += 1) {
            const x1 = segStartX + (segLen * k) / steps;
            const x2 = segStartX + (segLen * (k + 1)) / steps;
            const y1 = curY + (endY - curY) * (k / steps);
            const y2 = curY + (endY - curY) * ((k + 1) / steps);
            addSlope(world, x1, y1, x2, y2, "uphill");
          }
          items.segments.push({
            id: seg.id || `seg-${idx}`,
            index: idx,
            type: "uphill",
            x1: segStartX,
            x2: segEndX,
            startY: curY,
            endY,
            height: rise,
            difficulty: diff,
            labelKo: seg.labelKo || "⛰️ 오르막",
            labelVi: seg.labelVi || "⛰️ Lên dốc",
          });
          curY = endY;
          cursorX = segEndX;
        } else if (seg.type === "gap") {
          const gapW = Math.max(95, (seg.gapWidth || 160) * diff);
          const dropDepth = Math.max(90, seg.height || 150);
          const approachLen = Math.max(180, Math.round((segLen - gapW) * 0.42));
          const gapLeft = segStartX + approachLen;
          const gapRight = gapLeft + gapW;
          items.biomeGates.push({ x: segStartX + 35, y: curY, theme: "cliff", color: "#8b5cf6", labelKo: "⚡ 절벽 점프!", labelVi: "⚡ NHẢY VỰC!" });
          // Approach takeoff ledge
          addSlope(world, segStartX, curY, gapLeft, curY, "cliff");
          // True open cliff chasm (NO bridge across! Only deep safety cloud floor below)
          const pitY = curY + dropDepth + 45;
          addSlope(world, gapLeft - 10, pitY, gapRight + 10, pitY, "cliff", true);
          // Landing deck + Shimmering Scribble-Rider Swimming Water Pool right after cliff!
          const waterStart = Math.min(segEndX - 90, gapRight + 55);
          const waterEnd = Math.max(waterStart + 240, segEndX - 30);
          if (waterEnd < segEndX - 10 && waterEnd - waterStart >= 200) {
            addSlope(world, gapRight, curY, waterStart, curY, "asphalt");
            addSlope(world, waterStart, curY, waterEnd, curY, "water");
            addSlope(world, waterEnd, curY, segEndX, curY, "asphalt");
            items.waters.push({ x1: waterStart, x2: waterEnd, y: curY });
            items.biomeGates.push({ x: waterStart + 6, y: curY, theme: "water", color: "#06b6d4", labelKo: "🌊 물길 수영!", labelVi: "🌊 BƠI QUA SÔNG!" });
          } else {
            addSlope(world, gapRight, curY, segEndX, curY, "asphalt");
          }

          const cliffObj = {
            left: gapLeft,
            right: gapRight,
            lipY: curY,
            pitY,
            width: gapW,
            depth: dropDepth,
            difficulty: diff,
            cooldown: 0,
            springBoostCooldown: 0,
          };
          items.cliffGaps.push(cliffObj);
          staticVisuals.push({ type: "cliffGap", left: gapLeft, right: gapRight, lipY: curY, depth: dropDepth });
          items.segments.push({
            id: seg.id || `seg-${idx}`,
            index: idx,
            type: "gap",
            x1: segStartX,
            x2: segEndX,
            startY: curY,
            endY: curY,
            gapLeft,
            gapRight,
            gapWidth: gapW,
            height: dropDepth,
            difficulty: diff,
            labelKo: seg.labelKo || "🕳️ 절벽 틈",
            labelVi: seg.labelVi || "🕳️ Vực thẳm",
          });
          cursorX = segEndX;
        } else if (seg.type === "water") {
          // Dedicated Scribble-Rider 3D Sky-Pool Swimming Biome (zero cliff drops!)
          items.biomeGates.push({ x: segStartX + 18, y: curY, theme: "water", color: "#06b6d4", labelKo: "🌊 물길 수영!", labelVi: "🌊 BƠI SÔNG!" });
          addSlope(world, segStartX, curY, segEndX, curY, "water");
          items.waters.push({ x1: segStartX + 12, x2: segEndX - 12, y: curY });
          items.segments.push({
            id: seg.id || `seg-${idx}`,
            index: idx,
            type: "water",
            x1: segStartX,
            x2: segEndX,
            startY: curY,
            endY: curY,
            height: 0,
            difficulty: diff,
            labelKo: seg.labelKo || "🌊 물길 수영",
            labelVi: seg.labelVi || "🌊 Bơi sông",
          });
          cursorX = segEndX;
        } else if (seg.type === "downhill") {
          const drop = Math.max(40, (seg.height || 200) * diff);
          const endY = curY + drop;
          items.biomeGates.push({ x: segStartX + 10, y: curY, theme: "downhill", color: "#0ea5e9", labelKo: "🎢 부스트 내리막!", labelVi: "🎢 XUỐNG DỐC!" });
          const steps = 4;
          for (let k = 0; k < steps; k += 1) {
            const x1 = segStartX + (segLen * k) / steps;
            const x2 = segStartX + (segLen * (k + 1)) / steps;
            const y1 = curY + (endY - curY) * (k / steps);
            const y2 = curY + (endY - curY) * ((k + 1) / steps);
            addSlope(world, x1, y1, x2, y2, "downhill");
          }
          items.segments.push({
            id: seg.id || `seg-${idx}`,
            index: idx,
            type: "downhill",
            x1: segStartX,
            x2: segEndX,
            startY: curY,
            endY,
            height: drop,
            difficulty: diff,
            labelKo: seg.labelKo || "🎢 내리막",
            labelVi: seg.labelVi || "🎢 Xuống dốc",
          });
          curY = endY;
          cursorX = segEndX;
        } else {
          addSlope(world, segStartX, curY, segEndX, curY, courseTheme);
          items.biomeGates.push({ x: segStartX + 18, y: curY, theme: courseTheme, color: course.groundTop || "#ec4899", labelKo: seg.labelKo || "🎪 장애물 구간!", labelVi: seg.labelVi || "🎪 Chướng ngại!" });
          items.segments.push({
            id: seg.id || `seg-${idx}`,
            index: idx,
            type: "flat",
            x1: segStartX,
            x2: segEndX,
            startY: curY,
            endY: curY,
            height: 0,
            difficulty: diff,
            labelKo: seg.labelKo || "🏁 평지",
            labelVi: seg.labelVi || "🏁 Đường bằng",
          });
          cursorX = segEndX;
        }
      });

      // Final runway past finish line at final elevation
      addSlope(world, cursorX, curY, Math.max(course.finishX + 360, cursorX + 360), curY, courseTheme);
    }

    // ② Place ALL Physical 3D Obstacles (Works BOTH on Segmented 3D Courses AND Legacy Courses!)
    const hasSegments = Boolean(course.segments && course.segments.length);
    if (!hasSegments) {
      items.biomeGates.push({ x: 42, y: curY, theme: "start", color: course.groundTop || "#ec4899", labelKo: "🏁 출발!", labelVi: "🏁 XUẤT PHÁT!" });
    }
    const obsList = (course.obstacles || []).slice().sort((a, b) => a.x - b.x);
    for (const ob of obsList) {
      if (!hasSegments && ob.type === "slope") {
        const startX = ob.x - ob.w / 2;
        if (startX > cursorX) addSlope(world, cursorX, curY, startX, curY, courseTheme);
        const endY = curY - (ob.rise || 70);
        addSlope(world, startX, curY, startX + ob.w, endY, courseTheme);
        const flatW = ob.flatAfter || 220;
        addSlope(world, startX + ob.w, endY, startX + ob.w + flatW, endY, courseTheme);
        addSlope(world, startX + ob.w + flatW, endY, startX + ob.w + flatW + 220, baseY, courseTheme);
        cursorX = startX + ob.w + flatW + 220;
        curY = baseY;
      } else {
        if (!hasSegments) {
          const neededEnd = ob.x + (ob.w || 100) + 120;
          if (neededEnd > cursorX) {
            addSlope(world, cursorX, curY, neededEnd, curY, courseTheme);
            cursorX = neededEnd;
          }
        }
        const yFloor = hasSegments ? sampleBuiltY(ob.x) : curY;
        if (ob.type === "step") {
          const count = ob.steps || 2;
          const stepW = ob.w || 64;
          const stepH = ob.h || CLIMB_CONFIG.stepHeightPx;
          for (let i = 0; i < count; i += 1) {
            const h = stepH * (i + 1);
            const sx = ob.x + i * (stepW - 4);
            const sy = yFloor - h / 2;
            addBox(world, sx, sy, stepW, h, OBSTACLE_CONFIG.step.fill, OBSTACLE_CONFIG.step.stroke, "stairs");
            items.steps.push({ x: sx, y: sy, w: stepW, h, topY: yFloor - h, tag: "stairs" });
          }
          items.zones.push({ x1: ob.x - 60, x2: ob.x + count * stepW + 40, type: "stairs" });
        } else if (ob.type === "wall") {
          const w = ob.w || 46;
          const h = ob.h || CLIMB_CONFIG.wallHeightPx;
          addBox(world, ob.x, yFloor - h / 2, w, h, OBSTACLE_CONFIG.wall.fill, OBSTACLE_CONFIG.wall.stroke, "wallBlock");
          items.steps.push({ x: ob.x, y: yFloor - h / 2, w, h, topY: yFloor - h, tag: "wallBlock" });
          items.zones.push({ x1: ob.x - 90, x2: ob.x + 60, type: "wall" });
        } else if (ob.type === "ice") {
          const w = ob.w || 280;
          const h = ob.h || 14;
          const body = Bodies.rectangle(ob.x, yFloor - h / 2 + 2, w, h, {
            isStatic: true,
            friction: OBSTACLE_CONFIG.ice.friction,
            restitution: 0.04,
            label: "ice",
            collisionFilter: { category: CAT_GROUND },
          });
          World.add(world, body);
          items.ices.push({ x: ob.x, y: yFloor, w, h });
          staticVisuals.push({ type: "ice", x: ob.x, y: yFloor - h / 2 + 2, w, h });
        } else if (ob.type === "sticky") {
          const w = ob.w || 220;
          const h = ob.h || 14;
          items.stickies.push({ x: ob.x, y: yFloor, w, h });
          staticVisuals.push({ type: "sticky", x: ob.x, y: yFloor - h / 2 + 2, w, h });
        } else if (ob.type === "bounce") {
          addTrampoline(world, ob.x, yFloor - 9, ob.w || 84, ob.h || 18, items);
        } else if (ob.type === "wind") {
          const w = ob.w || 280;
          const h = ob.h || 150;
          items.winds.push({
            x: ob.x,
            y: yFloor - h / 2,
            w,
            h,
            forceX: ob.forceX !== undefined ? ob.forceX : OBSTACLE_CONFIG.wind.defaultForceX,
          });
          staticVisuals.push({ type: "wind", x: ob.x, y: yFloor - h / 2, w, h, forceX: ob.forceX ?? OBSTACLE_CONFIG.wind.defaultForceX });
        } else if (ob.type === "moving") {
          const w = ob.w || 120;
          const h = ob.h || 20;
          const basePosY = ob.axis === "y" ? yFloor - 54 : yFloor - 36;
          const body = Bodies.rectangle(ob.x, basePosY, w, h, {
            isStatic: true,
            friction: OBSTACLE_CONFIG.moving.friction,
            restitution: 0.05,
            label: "moving",
            collisionFilter: { category: CAT_GROUND },
          });
          World.add(world, body);
          movingBlocks.push({
            body,
            baseX: ob.x,
            baseY: basePosY,
            w,
            h,
            axis: ob.axis || "y",
            range: ob.range || 36,
            speedHz: ob.speedHz || 0.55,
          });
        }
      }
    }
    if (!hasSegments) {
      addSlope(world, cursorX, curY, course.finishX + 360, curY, courseTheme);
    }

    // Collectible stars from course data (negative sy = offset above built terrain!)
    for (const [sx, sy] of (course.stars || [])) {
      const actualY = sy < 0 ? (sampleBuiltY(sx) + sy) : sy;
      items.stars.push({ x: sx, y: actualY, r: 15, taken: false });
    }
    // 100% Kkoryong-Original Magic Dragon Eggs along the track!
    for (const [ex, ey] of (course.eggs || [])) {
      const actualY = ey < 0 ? (sampleBuiltY(ex) + ey) : ey;
      items.eggs.push({ x: ex, y: actualY, r: ITEM_CONFIG.eggRadius, taken: false, phase: Math.random() * Math.PI * 2 });
    }
  }

  const COURSES = COURSE_DATA;

  function addSlope(world, x1, y1, x2, y2, theme = "asphalt", isPitFloor = false) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    const ang = Math.atan2(dy, dx);
    const thick = 44;
    const mx = (x1 + x2) / 2 - Math.sin(ang) * (thick / 2);
    const my = (y1 + y2) / 2 + Math.cos(ang) * (thick / 2);
    const body = Bodies.rectangle(mx, my, len + 8, thick, {
      isStatic: true,
      angle: ang,
      friction: theme === "water" ? 0.55 : 0.96,
      restitution: 0.06,
      label: "ground",
      collisionFilter: { category: CAT_GROUND },
    });
    World.add(world, body);
    staticVisuals.push({ type: "slope", x1, y1, x2, y2, ang, len, body, theme, isPitFloor });
  }

  function addBump(world, x, floorY, r) {
    const body = Bodies.circle(x, floorY + r * 0.35, r, {
      isStatic: true,
      friction: 0.95,
      restitution: 0.08,
      label: "ground",
      collisionFilter: { category: CAT_GROUND },
    });
    World.add(world, body);
    staticVisuals.push({ type: "bump", x, y: floorY + r * 0.35, r });
  }

  function addBox(world, x, y, w, h, fill, stroke, tag = "box") {
    const bevel = (tag === "stairs" || tag === "wallBlock") ? Math.min(7, Math.floor(Math.min(w, h) * 0.28)) : 0;
    const body = Bodies.rectangle(x, y, w, h, {
      isStatic: true,
      friction: 0.98,
      restitution: 0.02,
      label: tag,
      chamfer: bevel > 0 ? { radius: bevel } : undefined,
      collisionFilter: { category: CAT_GROUND },
    });
    World.add(world, body);
    staticVisuals.push({ type: "box", x, y, w, h, fill, stroke });
  }

  function addCeiling(world, x, y, w, h, items) {
    const body = Bodies.rectangle(x, y, w, h, {
      isStatic: true,
      friction: 0.35,
      restitution: 0.2,
      label: "ceiling",
      collisionFilter: { category: CAT_OBSTACLE },
    });
    World.add(world, body);
    staticVisuals.push({ type: "ceiling", x, y, w, h });
    items.ceilings.push({ x, y, w, h });
  }

  function addTrampoline(world, x, y, w, h, items) {
    const body = Bodies.rectangle(x, y, w, h, {
      isStatic: true,
      friction: 0.8,
      restitution: 0.4,
      label: "trampoline",
      collisionFilter: { category: CAT_OBSTACLE },
    });
    World.add(world, body);
    items.trampolines.push({ x, y, w, h, cooldown: 0 });
    staticVisuals.push({ type: "trampoline", x, y, w, h });
  }

  function addBooster(world, x, y, w, h, items) {
    items.boosters.push({ x, y, w, h, cooldown: 0 });
    staticVisuals.push({ type: "booster", x, y, w, h });
  }

  function addSeesaw(world, x, y, w, h, items) {
    const plank = Bodies.rectangle(x, y, w, h, {
      density: 0.0022,
      friction: 0.95,
      restitution: 0.05,
      label: "seesaw",
      collisionFilter: { category: CAT_GROUND },
    });
    const pivot = Constraint.create({
      pointA: { x, y },
      bodyB: plank,
      pointB: { x: 0, y: 0 },
      stiffness: 1,
      length: 0,
    });
    World.add(world, [plank, pivot]);
    seesawBodies.push({ body: plank, w, h, px: x, py: y });
  }

  // ===== DOM REFS =====
  const appEl = document.querySelector(".arcade-shell");
  const raceCanvas = document.getElementById("race-canvas");
  const rctx = raceCanvas.getContext("2d");
  const drawCanvas = document.getElementById("draw-canvas");
  const dctx = drawCanvas.getContext("2d");
  const winLegCanvas = document.getElementById("win-leg-preview");
  const wctx = winLegCanvas.getContext("2d");
  const winFxCanvas = document.getElementById("win-fx-canvas");
  const fxctx = winFxCanvas ? winFxCanvas.getContext("2d") : null;
  const winStreakPill = document.getElementById("win-streak-pill");

  const slowmoBadge = document.getElementById("slowmo-badge");
  const modeBanner = document.getElementById("mode-banner");
  const hintBanner = document.getElementById("hint-banner");
  const tensionVignette = document.getElementById("tension-vignette");
  const rankHud = document.getElementById("rank-hud");
  const rankBadge = document.getElementById("rank-badge");
  const rankGap = document.getElementById("rank-gap");
  const segmentHud = document.getElementById("segment-hud");
  const spurtBadge = document.getElementById("spurt-badge");
  const overtakeCutinEl = document.getElementById("overtake-cutin");
  const telegraphBannerEl = document.getElementById("telegraph-banner");
  const itemBanner = document.getElementById("item-banner");
  const ghostBanner = document.getElementById("ghost-challenge-banner");
  const ghostBannerText = document.getElementById("ghost-banner-text");
  const btnClearGhost = document.getElementById("btn-clear-ghost");
  const finishLegTitleEl = document.getElementById("finish-leg-title");
  const btnShareGhost = document.getElementById("btn-share-ghost");
  const btnSaveCard = document.getElementById("btn-save-card");
  const shareToast = document.getElementById("share-toast");
  const finishOverlay = document.getElementById("finish-overlay");
  const progressFill = document.getElementById("progress-fill");
  const minimapPlayer = document.getElementById("minimap-player");
  const minimapRivals = [
    document.getElementById("minimap-rival-0"),
    document.getElementById("minimap-rival-1"),
    document.getElementById("minimap-rival-2"),
  ];
  const standingSlots = [
    document.getElementById("standing-slot-0"),
    document.getElementById("standing-slot-1"),
    document.getElementById("standing-slot-2"),
    document.getElementById("standing-slot-3"),
  ];
  const finishStandingsEl = document.getElementById("finish-standings");
  const timerVal = document.getElementById("timer-val");
  const starsVal = document.getElementById("stars-val");
  const bestVal = document.getElementById("best-val");
  const soundBtn = document.getElementById("sound-btn");
  const padActionsDraw = document.getElementById("pad-actions-draw");
  const turboDock = document.getElementById("turbo-dock");
  const turboBarFill = document.getElementById("turbo-bar-fill");
  const btnTurbo = document.getElementById("btn-turbo");
  const turboBtnLbl = document.getElementById("turbo-btn-lbl");
  const btnSwapLeg = document.getElementById("btn-swap-leg");
  const swapLegLbl = document.getElementById("swap-leg-lbl");
  const btnRestartRace = document.getElementById("btn-restart-race");
  const redrawLbl = document.getElementById("redraw-lbl");
  const btnClearPad = document.getElementById("btn-clear-pad");
  const btnGoPad = document.getElementById("btn-go-pad");
  const clearLbl = document.getElementById("clear-lbl");
  const goLbl = document.getElementById("go-lbl");

  // ===== GAME STATE =====
  let engine = null;
  let world = null;
  let chassis = null;
  let legA = null;
  let legB = null;
  let pinA = null;
  let pinB = null;

  let courseIdx = 0;
  let playerCharId = "kkoryong";
  let rivalCharId = "ttungryong";

  let currentLegPts = [];     // First normalized stroke (legacy compat)
  let currentLegStrokes = []; // All normalized strokes currently attached
  let legAStrokes = [];       // Strokes rendered & driven on Leg A
  let legBStrokes = [];       // Strokes rendered & driven on Leg B
  let legBSplitMode = false;  // True when user drew 2+ separate legs (no 180deg flip needed)
  let currentLegRadius = 0;
  let currentHubOffsetY = LEG_ZONE_CONFIG.hubOffsetY;
  let currentMode = "chaos";
  let currentShapeKind = "chaos"; // "wheel"|"triangle"|"square"|"spider"|"longleg"|"hook"|"spring"|"chaos"
  let legBPhaseOffset = Math.PI;  // Exact phase angle baked into legB (Math.PI = 180° opposite legA!)
  let lastFeatures = null;
  let modeBannerTimer = 0;
  let springTimerMs = 0;
  let springSquash = 0;
  let springJumpCount = 0;
  let strideTimerMs = 0;
  let stridePhase = 0;        // Alternates +1 / -1 for left/right walking steps
  let legStepCount = 0;
  let chaosRattleTimer = 0;

  // ② Strain ("끙끙 상태") state
  let strainBlockedSec = 0;
  let strainIntensity = 0;    // 0..1 progressive redness + shiver
  let isStraining = false;
  let sweatTimerMs = 0;
  let gruntTimerMs = 0;
  let gruntCount = 0;

  // Reusable tiny offscreen canvas for silhouette-clipped rosy face tint (zero square-box artifact!)
  const tintCanvas = document.createElement("canvas");
  tintCanvas.width = 96;
  tintCanvas.height = 96;
  const tctx = tintCanvas.getContext("2d");

  let hasDrawnOnce = false;
  let raceStarted = false;
  let raceFinished = false;
  let playerWon = false;
  let winCeremonySec = 0;
  let winFlashAlpha = 0;
  let winOverlayShown = false;
  let winFireworkTimer = 0;
  let winFireworkCount = 0;
  let winStreak = 0;
  let winConfetti = [];
  let elapsedSec = 0;
  let starsCollected = 0;
  let swapCount = 0;
  let legContactFrames = 0;
  let stuckTimer = 0;
  let lastProgressX = 110;
  let launchGraceTimer = 0;
  let wheelRoundnessMult = 1.0;
  let turboCharge = 0;        // 0..100 (fills 2x faster when trailing!)
  let turboActiveSec = 0;     // Active rainbow boost remaining seconds
  let turboCount = 0;
  let lastCheerMs = 0;
  let wasBehind = false;
  let isBehind = false;
  let finalSpurtActive = false;
  let heartbeatTimer = 0;
  let activeHazard = null;      // "sticky" | "ice" | "wind" | "water" | null (real terrain handicap!)
  let inWater = false;
  let waterSplashSfxCd = 0;
  let activeStickyFloorY = 320;
  let hazardSfxCooldown = 0;
  let iceSlipPhase = 0;
  let climbAssistCooldown = 0;
  let climbAssistCount = 0;
  let activeItemType = null;   // "jumbo" | "rocket" | "cloud" | "honey" | null
  let activeItemSec = 0;       // Remaining seconds of active Magic Dragon Egg item
  let itemBannerTimer = 0;
  let itemsCollected = 0;
  let itemHistory = [];
  let activeGhost = null;      // Friend Ghost Challenge payload from ?ghost=...
  let lastLegTitle = { grade: "S", ko: "전설의 감자바퀴", vi: "Bánh xe khoai tây" };
  let activeSegment = null;    // Current segment object on segmented courses
  let currentSegmentIdx = -1;
  let segmentLingerSec = 0;    // Seconds spent lingering inside the same segment
  let gapFallCount = 0;
  let gapFallSlowSec = 0;
  let chaseCloud = {
    active: false,
    x: -180,
    y: 260,
    surging: false,
    slowSec: 0,
    hitCooldownSec: 0,
    hitCount: 0,
  };
  let speechBubble = { text: "", timer: 0 };
  let overtakeCutin = { text: "", kind: "gain", timer: 0 };
  let overtakeCutinCount = 0;
  let activeTelegraph = null; // { type: "gap"|"downhill"|"uphill", text: string } | null
  let edgeRadarState = { behindRival: null, aheadRival: null, cloudDistPx: null };
  let speedLinesActive = false;
  let radarRendered = false;

  let courseItems = { stars: [], eggs: [], droppedHoneys: [], segments: [], cliffGaps: [], trampolines: [], boosters: [], ceilings: [], zones: [] };
  let particles = [];
  let rivals = [];          // All 3 other Dragon Brothers (each with a STRICTLY DISTINCT leg mode!)
  let rivalState = { x: 110, y: 270, angle: 0, mode: "wheel" }; // Alias to leading rival
  let playerRank = 1;       // Live 1..4 Grand Prix standing!
  let prevPlayerRank = 1;
  let playerFinishTime = null;
  let camX = 0;
  let camY = 0;
  let stageW = 540;
  let stageH = 360;
  let stageDpr = 1;
  let currentZoom = 1;
  let shakeTime = 0;

  function getTargetCameraZoom() {
    if (!raceStarted) {
      return Math.max(0.55, Math.min(stageW / CAMERA_CONFIG.preRaceWorldW, stageH / CAMERA_CONFIG.preRaceWorldH));
    }
    const maxZoomW = stageW / CAMERA_CONFIG.racingMinWorldW;
    const maxZoomH = stageH / CAMERA_CONFIG.racingMinWorldH;
    return Math.max(0.75, Math.min(maxZoomW, maxZoomH, CAMERA_CONFIG.racingMaxZoom));
  }

  function syncStageCanvasSize() {
    if (!raceCanvas) return;
    const w = Math.max(240, Math.round(raceCanvas.clientWidth || 540));
    const h = Math.max(180, Math.round(raceCanvas.clientHeight || 360));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const backingW = Math.round(w * dpr);
    const backingH = Math.round(h * dpr);
    stageW = w;
    stageH = h;
    stageDpr = dpr;
    if (raceCanvas.width !== backingW || raceCanvas.height !== backingH) {
      raceCanvas.width = backingW;
      raceCanvas.height = backingH;
    }
    if (winFxCanvas && (winFxCanvas.width !== backingW || winFxCanvas.height !== backingH)) {
      winFxCanvas.width = backingW;
      winFxCanvas.height = backingH;
    }
    if (currentZoom <= 0) currentZoom = getTargetCameraZoom();
  }
  window.addEventListener("resize", syncStageCanvasSize);

  // Drawing pad state (supports multiple strokes before tapping Go/Transform!)
  let isDrawing = false;
  let midRaceSwapOpen = false;
  let rawStroke = [];
  let pendingStrokes = [];

  const MOTOR_OMEGA = 0.165;
  const CHASSIS_W = 46;
  const CHASSIS_H = 42;
  const LEG_HUB_OFFSET_Y = 10;

  function bestKey(idx) {
    return `kkoryong-draw-best-c${idx}`;
  }
  function getBest(idx) {
    try {
      const v = parseFloat(localStorage.getItem(bestKey(idx)));
      return Number.isFinite(v) && v > 0 ? v : null;
    } catch (_) {
      return null;
    }
  }
  function saveBest(idx, sec) {
    const prev = getBest(idx);
    if (prev === null || sec < prev) {
      try { localStorage.setItem(bestKey(idx), sec.toFixed(2)); } catch (_) {}
      return true;
    }
    return false;
  }

  function pickRival(pId) {
    const others = CHAR_IDS.filter((c) => c !== pId);
    return others[courseIdx % others.length];
  }

  function shuffleArray(arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  // ===== V28 FIRST-20-SECOND PURE HAND-DRAW MODE (ALL 4 DRAGON BROTHERS!) =====
  const HAND_DRAW_ONLY_SEC = 20.0;
  let presetButtonsUnlocked = false;
  let lastLockCountdownText = "";
  let lastLockCountdownTick = -1;

  function jitterStroke(pts, amp = 2.6) {
    return pts.map((p) => ({
      x: Math.round((p.x + (Math.random() - 0.5) * amp * 2) * 10) / 10,
      y: Math.round((p.y + (Math.random() - 0.5) * amp * 2) * 10) / 10,
    }));
  }

  // 10 authentic quirky kid hand-drawn scribble leg shapes for the 3 rivals during the first 20s!
  const RIVAL_HAND_DOODLES = [
    { id: "doodle-boot",     mode: "legs",  twin: true,  color: "#f97316", strokes: [[{ x: 0, y: 0 }, { x: -4, y: 12 }, { x: 4, y: 24 }, { x: 18, y: 28 }, { x: 24, y: 22 }]] },
    { id: "doodle-crab",     mode: "legs",  twin: false, color: "#ec4899", strokes: [[{ x: -24, y: -12 }, { x: -4, y: 2 }, { x: 22, y: -16 }], [{ x: -22, y: 18 }, { x: 2, y: -2 }, { x: 24, y: 16 }]] },
    { id: "doodle-potato",   mode: "wheel", twin: false, color: "#06b6d4", strokes: [[{ x: -18, y: -14 }, { x: 4, y: -22 }, { x: 22, y: -8 }, { x: 19, y: 14 }, { x: -4, y: 21 }, { x: -23, y: 8 }, { x: -18, y: -14 }]] },
    { id: "doodle-zleg",     mode: "legs",  twin: true,  color: "#8b5cf6", strokes: [[{ x: 0, y: 0 }, { x: 12, y: 9 }, { x: -6, y: 20 }, { x: 16, y: 30 }]] },
    { id: "doodle-wobbly3",  mode: "chaos", twin: false, color: "#f59e0b", strokes: [[{ x: -2, y: -24 }, { x: 24, y: 14 }, { x: -22, y: 19 }, { x: -2, y: -24 }]] },
    { id: "doodle-sworm",    mode: "legs",  twin: true,  color: "#10b981", strokes: [[{ x: 0, y: 0 }, { x: -10, y: 10 }, { x: 10, y: 20 }, { x: -4, y: 31 }]] },
    { id: "doodle-cloud",    mode: "wheel", twin: false, color: "#3b82f6", strokes: [[{ x: -20, y: 0 }, { x: -14, y: -18 }, { x: 2, y: -14 }, { x: 16, y: -20 }, { x: 22, y: 2 }, { x: 10, y: 20 }, { x: -12, y: 18 }, { x: -20, y: 0 }]] },
    { id: "doodle-fork",     mode: "legs",  twin: false, color: "#14b8a6", strokes: [[{ x: 0, y: -22 }, { x: 2, y: 24 }], [{ x: -22, y: -6 }, { x: 22, y: 8 }], [{ x: -18, y: 16 }, { x: 16, y: -16 }]] },
    { id: "doodle-spiral",   mode: "chaos", twin: false, color: "#ef4444", strokes: [[{ x: 0, y: 0 }, { x: 12, y: -6 }, { x: 14, y: 12 }, { x: -12, y: 16 }, { x: -20, y: -10 }, { x: 4, y: -22 }, { x: 24, y: -6 }]] },
    { id: "doodle-crookedL", mode: "legs",  twin: true,  color: "#eab308", strokes: [[{ x: 0, y: 0 }, { x: 6, y: 15 }, { x: -2, y: 29 }, { x: 16, y: 26 }]] },
  ];

  function pickRivalDoodle(excludeId) {
    const pool = RIVAL_HAND_DOODLES.filter((d) => d.id !== excludeId);
    const tpl = pool[Math.floor(Math.random() * pool.length)] || RIVAL_HAND_DOODLES[0];
    return {
      id: tpl.id,
      mode: tpl.mode,
      twin: tpl.twin,
      color: tpl.color,
      strokes: tpl.strokes.map((s) => jitterStroke(s, 2.2)),
    };
  }

  function isHandDrawOnlyPhase() {
    return !raceStarted || elapsedSec < HAND_DRAW_ONLY_SEC;
  }

  function updatePresetLockUI() {
    const locked = isHandDrawOnlyPhase();
    const remain = raceStarted ? Math.max(0, Math.ceil(HAND_DRAW_ONLY_SEC - elapsedSec)) : Math.ceil(HAND_DRAW_ONLY_SEC);
    document.querySelectorAll(".preset-btn").forEach((b) => {
      b.disabled = locked;
      b.classList.toggle("is-draw-locked", locked);
    });
    const lbl = document.getElementById("preset-lbl");
    if (lbl) {
      let nextTxt = "";
      if (!raceStarted) {
        nextTxt = lang === "vi"
          ? "✏️ 20s đầu CHỈ VẼ TAY! Hãy tự vẽ chân!"
          : lang === "ko"
            ? "✏️ 처음 20초는 손그림 전용! 직접 그려서 출발!"
            : "✏️ 처음 20초 손그림 전용! · 20s đầu chỉ vẽ tay!";
      } else if (locked) {
        nextTxt = lang === "vi"
          ? `🔒 Chỉ vẽ tay! Mở 6 nút sau ${remain}s`
          : lang === "ko"
            ? `🔒 손그림 타임! ${remain}초 뒤 원터치 변신 오픈!`
            : `🔒 손그림 타임 (${remain}s) · Mở nút sau ${remain}s`;
      } else {
        nextTxt = lang === "vi"
          ? "🔓 Đã mở 6 hình nhanh! Bấm đổi ngay!"
          : lang === "ko"
            ? "🔓 원터치 변신 6종 오픈! 눌러서 변신!"
            : "🔓 원터치 변신 오픈! · Bấm đổi hình!";
      }
      if (nextTxt !== lastLockCountdownText) {
        lastLockCountdownText = nextTxt;
        lbl.textContent = nextTxt;
        lbl.classList.toggle("is-hand-lock", locked);
      }
    }
    // Crisp Nintendo countdown pip on the final 3, 2, 1 seconds before 6-shape unlock!
    if (raceStarted && !raceFinished && locked && remain >= 1 && remain <= 3 && remain !== lastLockCountdownTick) {
      lastLockCountdownTick = remain;
      sfxCountdownTick(remain);
    }
    // Fire ONE-TIME unlock celebration right at 20.0s!
    if (raceStarted && !raceFinished && !locked && !presetButtonsUnlocked) {
      presetButtonsUnlocked = true;
      sfxUnlockFanfare();
      if (chassis) spawnParticles(chassis.position.x, chassis.position.y - 16, "#f59e0b", 22);
      showSpeech(
        lang === "vi" ? "🔓 MỞ KHÓA 6 HÌNH BIẾN HÌNH!!" : lang === "ko" ? "🔓 원터치 변신 6종 오픈!!" : "🔓 원터치 변신 오픈!! · MỞ 6 HÌNH!!",
        2.2
      );
    }
  }

  function buildThreeRivals(pId) {
    const others = CHAR_IDS.filter((c) => c !== pId);
    // V28: All 3 rivals START on 3 strictly distinct authentic HAND-DRAWN DOODLES during the first 20s!
    const pickedDoodles = shuffleArray(RIVAL_HAND_DOODLES).slice(0, others.length);
    const chaosVariants = [
      // Triangle △
      [{ x: 0, y: -36 }, { x: -34, y: 28 }, { x: 34, y: 28 }, { x: 0, y: -36 }],
      // Square □
      [{ x: -30, y: -30 }, { x: 30, y: -30 }, { x: 30, y: 30 }, { x: -30, y: 30 }, { x: -30, y: -30 }],
      // 5-Point Star ☆
      Array.from({ length: 11 }, (_, k) => {
        const rad = k % 2 === 0 ? 38 : 17;
        const a = -Math.PI / 2 + (k * Math.PI) / 5;
        return { x: Math.cos(a) * rad, y: Math.sin(a) * rad };
      }),
    ];
    return others.map((charId, idx) => {
      const useGhost = idx === 0 && activeGhost && activeGhost.strokes && activeGhost.strokes.length > 0;
      const gCharId = useGhost && CHARS[activeGhost.ch] ? activeGhost.ch : charId;
      const dTpl = pickedDoodles[idx] || RIVAL_HAND_DOODLES[idx % RIVAL_HAND_DOODLES.length];
      const tierTable = [
        { tier: "ace",  pace: 1.09, reactSec: 0.60 }, // 🏆 Ace Challenger: adapts fast & WILL beat you if you stay on wrong shape!
        { tier: "pro",  pace: 1.01, reactSec: 1.25 }, // 🥈 Pro Challenger: tight 2nd/3rd battle
        { tier: "wild", pace: 0.94, reactSec: 2.20 }, // 🥉 Wildcard Dragon: fun unpredictable rival
      ];
      const tierInfo = tierTable[idx] || tierTable[2];
      return {
        id: gCharId,
        isGhost: Boolean(useGhost),
        ghostTime: useGhost ? activeGhost.t : null,
        customStrokes: useGhost ? activeGhost.strokes : null,
        x: [164, 114, 150][idx] || (110 + idx * 14),
        y: 270,
        yLaneOffset: -6 - idx * 7,
        alpha: useGhost ? 0.96 : 0.88 - idx * 0.06,
        angle: 0,
        mode: useGhost ? (activeGhost.m || "chaos") : dTpl.mode,
        shapeKind: useGhost ? (activeGhost.m || "chaos") : "doodle",
        doodleId: dTpl.id,
        doodleStrokes: dTpl.strokes.map((s) => jitterStroke(s, 2.2)),
        doodleColor: dTpl.color,
        doodleTwin: dTpl.twin,
        chaosPts: chaosVariants[idx % chaosVariants.length],
        aiTier: tierInfo.tier,
        aiReactSec: tierInfo.reactSec,
        aiAdaptTimer: 0.3 + idx * 0.4,
        paceBias: tierInfo.pace + (Math.random() - 0.5) * 0.04,
        phase: idx * 0.9,
        swapCount: 0,
        stunSec: 0,
        honeySlowSec: 0,
        finishTime: null,
      };
    });
  }

  function getStandings() {
    const px = chassis ? chassis.position.x : 110;
    const list = [
      {
        id: playerCharId,
        isMe: true,
        isGhost: false,
        x: px,
        mode: raceStarted ? currentMode : null,
        finishTime: playerFinishTime,
      },
      ...rivals.map((r) => ({
        id: r.id,
        isMe: false,
        isGhost: Boolean(r.isGhost),
        x: r.x,
        mode: r.mode,
        finishTime: r.finishTime,
      })),
    ];
    list.sort((a, b) => {
      if (a.finishTime !== null && b.finishTime !== null) return a.finishTime - b.finishTime;
      if (a.finishTime !== null) return -1;
      if (b.finishTime !== null) return 1;
      return b.x - a.x;
    });
    return list.map((item, idx) => ({
      ...item,
      rank: idx + 1,
      name: item.isGhost
        ? (lang === "vi" ? "👻 Bạn" : "👻 친구")
        : (lang === "vi" ? CHARS[item.id].vi : CHARS[item.id].ko),
      src: CHARS[item.id].src,
      modeIcon: item.mode ? (MODE_CONFIG[item.mode] || MODE_CONFIG.chaos).icon : "✏️",
    }));
  }

  // ===== V16 VIRAL ENGINE: MAGIC DRAGON EGG ITEMS + GHOST CHALLENGE + LEG APPRAISAL + BRAG CARD =====
  function showSpeech(text, timer = 1.6) {
    speechBubble = { text, timer };
  }

  function showItemBanner(cfg) {
    if (!itemBanner || !cfg) return;
    itemBanner.textContent = lang === "vi" ? cfg.vi : lang === "ko" ? cfg.ko : cfg.both;
    itemBanner.style.background = `linear-gradient(135deg, ${cfg.color}, #f59e0b)`;
    itemBanner.hidden = false;
    itemBannerTimer = 2.1;
  }

  function activateMagicItem(forcedType = null) {
    let pick = forcedType;
    if (!pick) {
      // Comeback weighting: trailing players get juicy comeback items more often!
      const pool = playerRank >= 3
        ? ["jumbo", "rocket", "cloud", "jumbo", "rocket", "honey"]
        : ["jumbo", "rocket", "cloud", "honey"];
      pick = pool[Math.floor(Math.random() * pool.length)];
    }
    const cfg = ITEM_CONFIG[pick] || ITEM_CONFIG.jumbo;
    activeItemType = cfg.id;
    activeItemSec = cfg.durationSec;
    itemsCollected += 1;
    itemHistory.push(cfg.id);
    showItemBanner(cfg);
    shakeTime = Math.max(shakeTime, 0.22);

    if (cfg.id === "jumbo") {
      sfxJumbo();
      spawnParticles(chassis.position.x, chassis.position.y, "#ec4899", 28);
      showSpeech(lang === "vi" ? "🍩 KHỔNG LỒ!!" : "🍩 점보 거대화!!", 1.8);
    } else if (cfg.id === "rocket") {
      sfxRocket();
      launchGraceTimer = Math.max(launchGraceTimer, cfg.durationSec + 0.35);
      spawnParticles(chassis.position.x, chassis.position.y, "#38bdf8", 28);
      showSpeech(lang === "vi" ? "🫧 BAY LÊN NÀO!!" : "🫧 무지개 로켓!!", 1.8);
    } else if (cfg.id === "cloud") {
      sfxThunder();
      // Target the leading rival (1st place rival!)
      const target = rivals.slice().sort((a, b) => b.x - a.x)[0];
      if (target) {
        target.stunSec = Math.max(target.stunSec || 0, cfg.stunSec);
        spawnParticles(target.x, target.y - 24, "#fde047", 24);
      }
      showSpeech(lang === "vi" ? "🌩️ GIẬT HẠNG 1!!" : "🌩️ 1등 찌릿!!", 1.8);
    } else if (cfg.id === "honey") {
      sfxHoneyDrop();
      const dropX = Math.max(80, chassis.position.x - 54);
      const dropY = sampleTerrainY(dropX);
      courseItems.droppedHoneys.push({ x: dropX, y: dropY, w: cfg.puddleW, life: 16 });
      spawnParticles(dropX, dropY - 8, "#f59e0b", 18);
      showSpeech(lang === "vi" ? "🍯 BẪY MẬT ONG!" : "🍯 꿀단지 투척!", 1.5);
    }
    return cfg.id;
  }

  function showShareToast(msg) {
    if (!shareToast) return;
    shareToast.textContent = msg;
    shareToast.hidden = false;
    clearTimeout(showShareToast._t);
    showShareToast._t = setTimeout(() => { shareToast.hidden = true; }, 3200);
  }

  function evaluateLegTitle() {
    const rad = currentLegRadius || 30;
    const isTiny = rad < 25;
    const isGiant = rad > 46;
    const isLumpyWheel = currentMode === "wheel" && wheelRoundnessMult < 0.92;
    const won = playerRank === 1;

    if (won && isTiny) {
      return { grade: "SSS", ko: "미니 개미다리 신화!", vi: "Huyền thoại chân kiến tí hon!" };
    }
    if (won && currentMode === "chaos") {
      return { grade: "SSS", ko: "전설의 낙서 천재!", vi: "Thiên tài vẽ bậy vô địch!" };
    }
    if (isLumpyWheel) {
      return { grade: won ? "S+" : "A", ko: "전설의 감자바퀴!", vi: "Bánh xe khoai tây huyền thoại!" };
    }
    if (currentMode === "legs" && climbAssistCount >= 2) {
      return { grade: won ? "S+" : "A+", ko: "계단 파괴 갈고리 신!", vi: "Thần móc leo cầu thang!" };
    }
    if (currentMode === "spring") {
      return { grade: won ? "S" : "A", ko: "탱탱볼 스프링 달인!", vi: "Cao thủ lò xo siêu nảy!" };
    }
    if (currentMode === "wheel") {
      return { grade: won ? "S" : "A", ko: "황금 프로펠러 바퀴!", vi: "Bánh xe vàng siêu tốc!" };
    }
    if (isGiant) {
      return { grade: won ? "S+" : "B+", ko: "대왕 도깨비 다리!", vi: "Đôi chân khổng lồ bá đạo!" };
    }
    return { grade: won ? "S" : "B+", ko: "이걸로 완주하다니?!", vi: "Vẽ vậy mà vẫn về đích?!" };
  }

  function encodeGhostChallenge() {
    const strokesToPack = (currentLegStrokes && currentLegStrokes.length ? currentLegStrokes : [PRESETS.wheel]).slice(0, 2);
    const compactStrokes = strokesToPack.map((s) => {
      const step = Math.max(1, Math.floor(s.length / 10));
      const pts = [];
      for (let i = 0; i < s.length && pts.length < 11; i += step) {
        pts.push([Math.round(s[i].x), Math.round(s[i].y)]);
      }
      const last = s[s.length - 1];
      if (last && pts.length < 12) pts.push([Math.round(last.x), Math.round(last.y)]);
      return pts;
    });
    const payload = {
      c: courseIdx,
      ch: playerCharId,
      m: currentMode,
      t: Number(Math.max(8, elapsedSec || 32).toFixed(1)),
      s: compactStrokes,
    };
    const json = JSON.stringify(payload);
    const b64 = btoa(json).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    const base = `${window.location.origin}${window.location.pathname}`;
    return `${base}?c=${courseIdx}&ghost=${b64}`;
  }

  function decodeGhostChallenge(encoded) {
    if (!encoded) return null;
    try {
      const pad = encoded.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((encoded.length + 3) % 4);
      const data = JSON.parse(atob(pad));
      if (!data || !Array.isArray(data.s) || !data.s.length) return null;
      const strokes = data.s
        .map((st) => (Array.isArray(st) ? st.filter((p) => Array.isArray(p) && p.length >= 2).map(([x, y]) => ({ x: Number(x) || 0, y: Number(y) || 0 })) : []))
        .filter((st) => st.length >= 2);
      if (!strokes.length) return null;
      return {
        c: Math.max(0, Math.min(COURSES.length - 1, Number(data.c) || 0)),
        ch: CHARS[data.ch] ? data.ch : "kkoryong",
        m: MODE_CONFIG[data.m] ? data.m : "chaos",
        t: Math.max(8, Math.min(120, Number(data.t) || 35)),
        strokes,
      };
    } catch (_) {
      return null;
    }
  }

  function updateGhostBanner() {
    if (!ghostBanner || !ghostBannerText) return;
    if (!activeGhost) {
      ghostBanner.hidden = true;
      return;
    }
    ghostBanner.hidden = false;
    ghostBannerText.textContent = lang === "vi"
      ? `🔥 Thách đấu từ bạn! [${activeGhost.t.toFixed(1)}s] Đánh bại đôi chân kỳ dị của bạn ấy!`
      : lang === "ko"
        ? `🔥 친구 도전장 도착! [${activeGhost.t.toFixed(1)}s] 친구의 괴상한 다리를 이겨라!`
        : `🔥 친구 도전장 [${activeGhost.t.toFixed(1)}s] · Thách đấu từ bạn!`;
  }

  function renderBragCardDataUrl() {
    const cw = 720, ch = 960;
    const c = document.createElement("canvas");
    c.width = cw;
    c.height = ch;
    const ctx = c.getContext("2d");

    // 1) Vibrant storybook gradient backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, ch);
    bg.addColorStop(0, playerWon ? "#fef08a" : "#e0f2fe");
    bg.addColorStop(0.45, playerWon ? "#fbcfe8" : "#ddd6fe");
    bg.addColorStop(1, "#ffffff");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, cw, ch);

    // 2) Subtle golden sunburst rays behind hero
    ctx.save();
    ctx.translate(cw / 2, 310);
    ctx.fillStyle = playerWon ? "rgba(250, 204, 21, 0.22)" : "rgba(56, 189, 248, 0.16)";
    for (let i = 0; i < 12; i += 1) {
      ctx.rotate((Math.PI * 2) / 12);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-42, -520);
      ctx.lineTo(42, -520);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // 3) Header title + rank badge
    ctx.fillStyle = "#ec4899";
    ctx.beginPath();
    ctx.roundRect(110, 44, 500, 66, 33);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 30px 'Pretendard', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(playerWon ? "🏆 1등 대우승!! · VÔ ĐỊCH!!" : `🏁 ${playerRank}등 완주! · Hạng ${playerRank}!`, cw / 2, 88);

    // 4) Official Dragon Brother + Crown + Player's Actual Drawn Leg!
    const pImg = charImages[playerCharId];
    if (pImg && pImg.complete) {
      ctx.drawImage(pImg, cw / 2 - 120, 145, 240, 240);
    }
    if (playerWon) {
      ctx.font = "68px sans-serif";
      ctx.fillText("👑", cw / 2, 165);
    }

    // Drawn Leg Polaroid Showcase
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#f472b6";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(85, 405, 550, 225, 28);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#6c6288";
    ctx.font = "800 19px 'Pretendard', sans-serif";
    ctx.fillText("✏️ 내가 그린 전설의 다리 · Đôi chân huyền thoại", cw / 2, 444);

    if (currentLegStrokes.length) {
      ctx.save();
      ctx.translate(cw / 2, 535);
      ctx.scale(1.55, 1.55);
      for (const s of legBStrokes) {
        drawLegPolyline(ctx, s, legBSplitMode ? 0 : Math.PI, CHARS[playerCharId].color, "#1e1b4b", 9);
      }
      for (const s of legAStrokes) {
        drawLegPolyline(ctx, s, 0, CHARS[playerCharId].legColor, "#1e1b4b", 9);
      }
      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 5) Hilarious Grade + Nickname Appraisal
    const titleObj = lastLegTitle || evaluateLegTitle();
    ctx.fillStyle = "#6b21a8";
    ctx.font = "900 36px 'Pretendard', sans-serif";
    ctx.fillText(`[${titleObj.grade}급] ${titleObj.ko}`, cw / 2, 695);
    ctx.fillStyle = "#9333ea";
    ctx.font = "800 22px 'Pretendard', sans-serif";
    ctx.fillText(titleObj.vi, cw / 2, 730);

    // 6) Record pills
    ctx.fillStyle = "#fff7ed";
    ctx.strokeStyle = "#fdba74";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(90, 760, 540, 82, 22);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#271f3e";
    ctx.font = "900 28px 'Pretendard', sans-serif";
    ctx.fillText(`⏱️ ${elapsedSec.toFixed(1)}s   ·   ⭐ ${starsCollected}   ·   🥚 ${itemsCollected}`, cw / 2, 811);

    // 7) Viral CTA footer
    ctx.fillStyle = "#db2777";
    ctx.font = "900 26px 'Pretendard', sans-serif";
    ctx.fillText("🔥 나 이길 수 있어? 도전해봐! · Thách bạn thắng tôi!", cw / 2, 892);
    ctx.fillStyle = "#64748b";
    ctx.font = "700 18px 'Pretendard', sans-serif";
    ctx.fillText("꼬룡이 그려서 달린다! · freepark707-web.github.io/kkoryong-draw-race", cw / 2, 930);

    return c.toDataURL("image/png");
  }

  function downloadBragCard() {
    const dataUrl = renderBragCardDataUrl();
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = `kkoryong_draw_race_${playerCharId}_${elapsedSec.toFixed(1)}s.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showShareToast(lang === "vi" ? "📸 Đã lưu ảnh khoe thành tích!" : "📸 자랑 짤 저장 완료! 카톡/인스타에 올려보세요!");
    return dataUrl;
  }

  function updateStandingsBar() {
    const standings = getStandings();
    const medals = ["🥇", "🥈", "🥉", "4"];
    standings.forEach((entry, idx) => {
      if (entry.isMe) playerRank = entry.rank;
      const slot = standingSlots[idx];
      if (!slot) return;
      slot.classList.toggle("is-me", entry.isMe);
      slot.classList.toggle("is-first", idx === 0);
      const label = entry.isMe ? (lang === "vi" ? `${entry.name}★` : `나(${entry.name})`) : entry.name;
      slot.innerHTML = `<span class="st-medal">${medals[idx]}</span><img class="st-ava" src="${entry.src}" alt="" /><span class="st-name">${label}</span><span class="st-mode">${entry.modeIcon}</span>`;
    });
    return standings;
  }

  function updateAllText() {
    document.documentElement.lang = lang === "vi" ? "vi" : "ko";
    document.getElementById("app-title").textContent = tr("title");
    document.getElementById("app-sub").textContent = tr("sub");
    document.getElementById("course-tab-0").textContent = tr("c0");
    document.getElementById("course-tab-1").textContent = tr("c1");
    document.getElementById("course-tab-2").textContent = tr("c2");
    slowmoBadge.textContent = tr("slowmo");
    if (!hasDrawnOnce) hintBanner.textContent = tr("hintStart");
    document.getElementById("pad-title").textContent = tr("padTitle");
    document.getElementById("pad-watermark").textContent = tr("padWater");
    if (clearLbl) clearLbl.textContent = tr("clearLbl");
    updatePadActionButtons();
    document.getElementById("p-wheel").textContent = tr("pWheel");
    document.getElementById("p-hook").textContent = tr("pHook");
    const pSpiderEl = document.getElementById("p-spider");
    if (pSpiderEl) pSpiderEl.textContent = tr("pSpider");
    document.getElementById("p-zig").textContent = tr("pZig");
    const pStarEl = document.getElementById("p-star");
    if (pStarEl) pStarEl.textContent = lang === "vi" ? "Sao gai" : "톱니별";
    const pSquareEl = document.getElementById("p-square");
    if (pSquareEl) pSquareEl.textContent = lang === "vi" ? "Vuông" : "네모";
    document.getElementById("char-lbl").textContent = tr("charLbl");
    document.getElementById("restart-lbl").textContent = tr("restartLbl");
    if (redrawLbl) redrawLbl.textContent = lang === "vi" ? "Lại" : "처음";
    document.getElementById("finish-leg-label").textContent = tr("legLbl");
    document.getElementById("fm-time-lbl").textContent = tr("fmTime");
    document.getElementById("fm-stars-lbl").textContent = tr("fmStars");
    document.getElementById("fm-swaps-lbl").textContent = lang === "vi" ? "Hạng" : lang === "ko" ? "순위" : "순위 · Hạng";
    document.getElementById("btn-next-course").textContent = tr("nextBtn");
    document.getElementById("btn-retry").textContent = tr("retryBtn");
    soundBtn.textContent = soundOn ? "🔊" : "🔇";

    document.querySelectorAll(".lang-btn").forEach((b) => {
      b.classList.toggle("is-active", b.dataset.lang === lang);
    });
    const best = getBest(courseIdx);
    bestVal.textContent = best !== null ? `${best.toFixed(1)}s` : "--";
    if (rivals.length) updateStandingsBar();
    lastLockCountdownText = "";
    updatePresetLockUI();
  }

  function openMidRaceSwap() {
    if (!raceStarted || raceFinished) return;
    midRaceSwapOpen = true;
    pendingStrokes = [];
    rawStroke = [];
    isDrawing = false;
    clearDrawPad();
    if (modeBanner) modeBanner.hidden = true;
    slowmoBadge.hidden = false;
    slowmoBadge.textContent = tr("slowmo");
    updatePadActionButtons();
  }

  function closeMidRaceSwap() {
    midRaceSwapOpen = false;
    pendingStrokes = [];
    rawStroke = [];
    isDrawing = false;
    slowmoBadge.hidden = true;
    updatePadActionButtons();
  }

  function popRankBadge() {
    if (!rankHud) return;
    rankHud.classList.remove("is-pop");
    void rankHud.offsetWidth;
    rankHud.classList.add("is-pop");
  }

  function triggerOvertakeCutin(isGain, rivalId = null) {
    overtakeCutinCount += 1;
    const rName = rivalId && CHARS[rivalId]
      ? (lang === "vi" ? CHARS[rivalId].vi : CHARS[rivalId].ko)
      : (lang === "vi" ? "Đối thủ" : "라이벌");
    let text;
    if (isGain) {
      if (playerRank === 1) {
        text = lang === "vi" ? "👑 CHIẾM NGÔI HẠNG 1!!" : "👑 1등 탈환!! 역전 성공!!";
      } else {
        text = lang === "vi" ? `🔥 VƯỢT LÊN HẠNG ${playerRank}!!` : `🔥 추월!! ${playerRank}등 등극!!`;
      }
    } else {
      text = lang === "vi"
        ? `😱 Bị ${rName} vượt rồi!!`
        : `😱 ${rName}한테 잡혔다!!`;
      shakeTime = Math.max(shakeTime, HUD_IMPACT_CONFIG.overtakeShakeSec);
    }
    overtakeCutin = {
      text,
      kind: isGain ? "gain" : "loss",
      timer: HUD_IMPACT_CONFIG.overtakeCutinSec,
    };
    popRankBadge();
    if (modeBanner) modeBanner.hidden = true;
    if (overtakeCutinEl) {
      overtakeCutinEl.textContent = text;
      overtakeCutinEl.classList.remove("is-gain", "is-loss");
      void overtakeCutinEl.offsetWidth;
      overtakeCutinEl.classList.add(isGain ? "is-gain" : "is-loss");
      overtakeCutinEl.hidden = false;
    }
  }

  function updateTurboUI() {
    if (appEl) {
      appEl.classList.toggle("is-racing", raceStarted);
      appEl.classList.toggle("is-mid-swap", raceStarted && !raceFinished && midRaceSwapOpen);
    }
    syncStageCanvasSize();
    if (!turboDock || !turboBarFill || !btnTurbo || !turboBtnLbl) return;
    const racing = raceStarted && !raceFinished;
    if (padActionsDraw) padActionsDraw.hidden = racing && !midRaceSwapOpen;
    turboDock.hidden = !racing;
    if (btnSwapLeg) {
      btnSwapLeg.classList.toggle("is-open", midRaceSwapOpen);
      if (swapLegLbl) {
        swapLegLbl.textContent = midRaceSwapOpen
          ? (lang === "vi" ? "Đóng" : "닫기")
          : (lang === "vi" ? "Đổi chân!" : "다리 변신!");
      }
    }
    if (redrawLbl) redrawLbl.textContent = lang === "vi" ? "Lại" : "처음";
    if (!racing) return;

    const pct = Math.max(0, Math.min(100, Math.round(turboCharge)));
    turboBarFill.style.width = turboActiveSec > 0 ? "100%" : `${pct}%`;
    const ready = pct >= 100 && turboActiveSec <= 0;
    btnTurbo.classList.toggle("is-ready", ready);
    btnTurbo.classList.toggle("is-active", turboActiveSec > 0);

    if (turboActiveSec > 0) {
      turboBtnLbl.textContent = lang === "vi" ? "🔥 ĐANG TĂNG TỐC!!" : lang === "ko" ? "🔥 무지개 터보 질주!!" : "🔥 터보 질주!! · TĂNG TỐC!!";
    } else if (ready) {
      turboBtnLbl.textContent = lang === "vi" ? "⚡ BẤM NGAY! TĂNG TỐC 100%!" : lang === "ko" ? "⚡ 지금 눌러! 역전 터보 발사!!" : "⚡ 터보 발사!! · BẤM TĂNG TỐC!!";
    } else if (isBehind) {
      turboBtnLbl.textContent = lang === "vi"
        ? `😱 Đuổi kịp nào! Chạm cổ vũ (${pct}%)`
        : lang === "ko"
          ? `😱 역전 추격! 연타해서 응원 (${pct}%)`
          : `😱 역전 응원 탭! (${pct}%) · Cổ vũ!`;
    } else {
      turboBtnLbl.textContent = lang === "vi"
        ? `⚡ Chạm cổ vũ nạp tốc (${pct}%)`
        : lang === "ko"
          ? `⚡ 응원 탭으로 터보 충전 (${pct}%)`
          : `⚡ 응원 탭! (${pct}%) · Nạp tốc!`;
    }
  }

  function updatePadActionButtons() {
    const padCol = document.querySelector(".pad-column");
    const padTitleEl = document.getElementById("pad-title");
    const padWaterEl = document.getElementById("pad-watermark");
    // ⚡ V19 Zero-Jump Instant Draw: pad & presets stay ALWAYS unlocked during active racing!
    const locked = raceFinished;

    if (padCol) padCol.classList.toggle("is-locked", locked);
    if (padTitleEl) {
      padTitleEl.textContent = locked ? tr("padLockedTitle") : tr("padTitle");
    }
    if (padWaterEl) {
      padWaterEl.textContent = raceStarted && !raceFinished
        ? (lang === "vi" ? "✏️ Vẽ thả tay là đổi chân ngay!" : "✏️ 바로 그리세요! 손 떼면 즉시 변신!")
        : locked ? tr("padLockedWater") : tr("padWater");
    }
    if (btnClearPad) btnClearPad.disabled = locked;
    document.querySelectorAll(".preset-btn").forEach((b) => {
      b.disabled = locked;
    });
    updateTurboUI();

    if (!btnGoPad || !goLbl) return;
    if (locked) {
      goLbl.textContent = tr("goLockedLbl");
      btnGoPad.disabled = true;
      btnGoPad.classList.remove("is-ready");
      return;
    }
    const hasPending = pendingStrokes.length > 0;
    const baseText = raceStarted ? tr("goSwapLbl") : tr("goStartLbl");
    goLbl.textContent = hasPending ? `${baseText} (${pendingStrokes.length})` : baseText;
    btnGoPad.disabled = !hasPending;
    btnGoPad.classList.toggle("is-ready", hasPending);
  }

  // ===== MULTI-STROKE NORMALIZATION (Shared bounding box preserves relative positions!) =====
  function resampleOneStroke(pts, maxSegs = 14) {
    if (!pts || pts.length < 2) return [{ x: -24, y: 0 }, { x: 24, y: 0 }];
    const dists = [0];
    let total = 0;
    for (let i = 1; i < pts.length; i += 1) {
      total += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
      dists.push(total);
    }
    if (total < 10) return [pts[0], { x: pts[0].x + 20, y: pts[0].y + 20 }];
    const targetCount = Math.min(maxSegs, Math.max(4, Math.round(total / 18)));
    const sampled = [];
    for (let k = 0; k < targetCount; k += 1) {
      const d = (total * k) / (targetCount - 1);
      let j = 1;
      while (j < dists.length - 1 && dists[j] < d) j += 1;
      const segLen = Math.max(0.0001, dists[j] - dists[j - 1]);
      const t = (d - dists[j - 1]) / segLen;
      sampled.push({
        x: pts[j - 1].x + (pts[j].x - pts[j - 1].x) * t,
        y: pts[j - 1].y + (pts[j].y - pts[j - 1].y) * t,
      });
    }
    return sampled;
  }

  function normalizeStrokes(rawStrokes, mode = "legs", shapeKind = "longleg") {
    const valid = (rawStrokes || []).filter((s) => Array.isArray(s) && s.length >= 2).slice(0, 8);
    if (!valid.length) return [[{ x: -24, y: 0 }, { x: 0, y: 26 }, { x: 24, y: 0 }]];
    const perLimit = valid.length >= 4 ? 6 : valid.length === 3 ? 8 : valid.length === 2 ? 11 : 15;
    const resampled = valid.map((s) => resampleOneStroke(s, perLimit));

    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const s of resampled) {
      for (const p of s) {
        if (p.x < minX) minX = p.x;
        if (p.x > maxX) maxX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.y > maxY) maxY = p.y;
      }
    }
    const w = Math.max(1, maxX - minX);
    const h = Math.max(1, maxY - minY);
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;

    // Centered rotating shapes: Wheel, Triangle, Square, 6-Leg Spider/Gear, Chaos!
    const isCenteredShape = (
      mode === "wheel" ||
      mode === "chaos" ||
      shapeKind === "spider" ||
      shapeKind === "star" ||
      shapeKind === "triangle" ||
      shapeKind === "square"
    );
    if (isCenteredShape) {
      const capR = mode === "wheel" ? LEG_ZONE_CONFIG.wheelRadiusMax : ((shapeKind === "spider" || shapeKind === "star") ? 45 : LEG_ZONE_CONFIG.chaosRadiusMax);
      const centered = resampled.map((s) => s.map((p) => ({ x: p.x - cx, y: p.y - cy })));
      let maxR = 1;
      for (const s of centered) {
        for (const p of s) maxR = Math.max(maxR, Math.hypot(p.x, p.y));
      }
      const desiredR = Math.max(34, Math.min(capR, maxR * 0.78));
      const scale = desiredR / maxR;
      return centered.map((s) => s.map((p) => ({ x: p.x * scale, y: p.y * scale })));
    }

    if (mode === "spring") {
      // Spring: upright vertical coil sprouting cleanly below hip
      const scaleX = LEG_ZONE_CONFIG.maxWidth / w;
      const scaleY = LEG_ZONE_CONFIG.maxHeight / h;
      const scale = Math.min(scaleX, scaleY, 0.88);
      const minScale = Math.max(scale, Math.min(34 / Math.max(w, h), scaleX, scaleY));
      return resampled.map((s) => s.map((p) => ({
        x: (p.x - cx) * minScale,
        y: Math.max(0, (p.y - minY) * minScale),
      })));
    }

    // 180° Twin Alternating Long Legs / Hook: anchor TOP at hip axle (0,0), reach ~46-52px outward for proud strides!
    const targetLen = 50;
    const maxDim = Math.max(w, h);
    const scale = Math.min(targetLen / maxDim, 0.85);
    const minScale = Math.max(scale, Math.min(40 / maxDim, 1.35));
    return resampled.map((s) => s.map((p) => ({
      x: (p.x - cx) * minScale,
      y: Math.max(0, (p.y - minY) * minScale),
    })));
  }

  // ===== STROKE NORMALIZATION & COMPOUND LEG PHYSICS =====
  function normalizeStroke(pts) {
    return normalizeStrokes([pts])[0];
  }

  // ===== SHAPE CLASSIFIER (aspect ratio, direction reversals, downward protrusions) =====
  function classifyDrawing(rawPts) {
    if (!rawPts || rawPts.length < 2) {
      return { mode: "chaos", features: { aspect: 1, closeRatio: 1, xReversals: 0, yReversals: 0, downProngs: 0, radialCV: 1 } };
    }
    // If a super-fast straight swipe only captured 2 endpoints, add a midpoint so tall legs classify cleanly!
    const inputPts = rawPts.length === 2
      ? [rawPts[0], { x: (rawPts[0].x + rawPts[1].x) * 0.5, y: (rawPts[0].y + rawPts[1].y) * 0.5 }, rawPts[1]]
      : rawPts;

    // Simplify stroke gently (min 6px step) to avoid hand-jitter false reversals
    const pts = [inputPts[0]];
    for (let i = 1; i < inputPts.length; i += 1) {
      const prev = pts[pts.length - 1];
      if (Math.hypot(inputPts[i].x - prev.x, inputPts[i].y - prev.y) >= 6) {
        pts.push(inputPts[i]);
      }
    }
    if (pts[pts.length - 1] !== inputPts[inputPts.length - 1]) pts.push(inputPts[inputPts.length - 1]);
    if (pts.length < 3) {
      return { mode: "chaos", features: { aspect: 1, closeRatio: 1, xReversals: 0, yReversals: 0, downProngs: 0, radialCV: 1 } };
    }

    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const p of pts) {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    }
    const width = Math.max(1, maxX - minX);
    const height = Math.max(1, maxY - minY);
    const diag = Math.max(1, Math.hypot(width, height));
    const aspect = width / height;
    const closeRatio = Math.hypot(pts[pts.length - 1].x - pts[0].x, pts[pts.length - 1].y - pts[0].y) / diag;

    // Count meaningful X and Y direction reversals (zig-zag / coil detector)
    let xReversals = 0;
    let yReversals = 0;
    let prevDx = 0;
    let prevDy = 0;
    for (let i = 1; i < pts.length; i += 1) {
      const dx = pts[i].x - pts[i - 1].x;
      const dy = pts[i].y - pts[i - 1].y;
      if (Math.abs(dx) >= 5) {
        const s = dx > 0 ? 1 : -1;
        if (prevDx !== 0 && s !== prevDx) xReversals += 1;
        prevDx = s;
      }
      if (Math.abs(dy) >= 5) {
        const s = dy > 0 ? 1 : -1;
        if (prevDy !== 0 && s !== prevDy) yReversals += 1;
        prevDy = s;
      }
    }

    // Radial uniformity around center (roundness check for wheel)
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    const radii = pts.map((p) => Math.hypot(p.x - cx, p.y - cy));
    const meanR = radii.reduce((a, b) => a + b, 0) / radii.length;
    const variance = radii.reduce((a, r) => a + (r - meanR) * (r - meanR), 0) / radii.length;
    const radialCV = meanR > 1 ? Math.sqrt(variance) / meanR : 1;

    // Count distinct downward protrusions (local Y maxima in lower half of shape, including endpoints)
    const lowerThresholdY = minY + height * 0.56;
    const candidateTips = [];
    for (let i = 0; i < pts.length; i += 1) {
      const p = pts[i];
      if (p.y < lowerThresholdY) continue;
      const isStart = i === 0 && pts[1].y < p.y - 2;
      const isEnd = i === pts.length - 1 && pts[i - 1].y < p.y - 2;
      const isLocalMax = i > 0 && i < pts.length - 1 && p.y >= pts[i - 1].y && p.y >= pts[i + 1].y && (p.y > pts[i - 1].y || p.y > pts[i + 1].y);
      if (isStart || isEnd || isLocalMax) candidateTips.push(p);
    }
    // Cluster nearby tips horizontally so one thick foot doesn't double-count
    candidateTips.sort((a, b) => a.x - b.x);
    const minSep = Math.max(14, width * 0.22);
    const distinctTips = [];
    for (const tip of candidateTips) {
      if (!distinctTips.length || tip.x - distinctTips[distinctTips.length - 1].x >= minSep) {
        distinctTips.push(tip);
      } else if (tip.y > distinctTips[distinctTips.length - 1].y) {
        distinctTips[distinctTips.length - 1] = tip;
      }
    }
    const downProngs = distinctTips.length;

    // Compute total net turning angle (a hand-drawn circle/oval turns smoothly ~200°+ in one direction!)
    let netTurn = 0;
    let prevAngle = null;
    for (let i = 1; i < pts.length; i += 1) {
      const dx = pts[i].x - pts[i - 1].x;
      const dy = pts[i].y - pts[i - 1].y;
      if (Math.hypot(dx, dy) < 4) continue;
      const ang = Math.atan2(dy, dx);
      if (prevAngle !== null) {
        let diff = ang - prevAngle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        netTurn += diff;
      }
      prevAngle = ang;
    }
    const absTurn = Math.abs(netTurn);

    // Count sharp corners (turns >= 72°) — includes closing vertex on closed polygons so △=3 and □=4!
    let sharpCorners = 0;
    let firstSegAng = null;
    let prevSegAng = null;
    for (let i = 1; i < pts.length; i += 1) {
      const dx = pts[i].x - pts[i - 1].x;
      const dy = pts[i].y - pts[i - 1].y;
      if (Math.hypot(dx, dy) < 10) continue;
      const a = Math.atan2(dy, dx);
      if (firstSegAng === null) firstSegAng = a;
      if (prevSegAng !== null) {
        let d = Math.abs(a - prevSegAng);
        if (d > Math.PI) d = Math.PI * 2 - d;
        if (d >= 1.25) sharpCorners += 1;
      }
      prevSegAng = a;
    }
    if (closeRatio <= 0.48 && firstSegAng !== null && prevSegAng !== null) {
      let dClose = Math.abs(firstSegAng - prevSegAng);
      if (dClose > Math.PI) dClose = Math.PI * 2 - dClose;
      if (dClose >= 1.25) sharpCorners += 1;
    }

    // Count radial outer peaks around centroid (detects single-stroke 5~8 pointed Star / 6-Leg Spider / Gear!)
    let radialPeaks = 0;
    for (let i = 1; i < radii.length - 1; i += 1) {
      if (radii[i] > meanR * 1.16 && radii[i] >= radii[i - 1] && radii[i] > radii[i + 1]) {
        radialPeaks += 1;
      }
    }

    const features = {
      aspect: Number(aspect.toFixed(2)),
      closeRatio: Number(closeRatio.toFixed(2)),
      xReversals,
      yReversals,
      downProngs,
      radialCV: Number(radialCV.toFixed(2)),
      netTurnDeg: Math.round((absTurn * 180) / Math.PI),
      sharpCorners,
      radialPeaks,
    };

    // 1) Smooth hand-drawn circle / oval -> WHEEL (silky rolling!)
    const isClosedPolygon = closeRatio <= 0.48 && absTurn >= 3.0;
    const isSmoothWheel = absTurn >= 3.1 && closeRatio <= 0.58 && aspect >= 0.52 && aspect <= 1.95
      && radialCV <= 0.24 && sharpCorners <= 1 && xReversals <= 3 && yReversals <= 3;
    if (isSmoothWheel) {
      return { mode: "wheel", shapeKind: "wheel", features };
    }
    // 2) Single-stroke Star / Gear / 6-Leg Spider (5+ protruding radial peaks!)
    if (radialPeaks >= 5 && closeRatio <= 0.55) {
      return { mode: "legs", shapeKind: "spider", features };
    }
    // 3) Closed sharp polygons -> TRIANGLE (3-beat thump!) or SQUARE (4-beat clack!) or CHAOS
    if (isClosedPolygon) {
      if (sharpCorners >= 2 && sharpCorners <= 3) {
        return { mode: "chaos", shapeKind: "triangle", features };
      }
      if (sharpCorners === 4 || (sharpCorners >= 3 && aspect >= 0.65 && aspect <= 1.55 && radialCV < 0.28)) {
        return { mode: "chaos", shapeKind: "square", features };
      }
      return { mode: "chaos", shapeKind: "chaos", features };
    }
    // 4) True OPEN zig-zag / multi-loop coil -> SPRING (vertical boing-jump bonus!)
    const isTallZigZag = closeRatio > 0.45 && height >= width * 0.58 && xReversals >= 2;
    const isDenseCoil = closeRatio > 0.45 && xReversals >= 3;
    if (isTallZigZag || isDenseCoil) {
      return { mode: "spring", shapeKind: "spring", features };
    }
    // 5) Open Long Leg / Hook (|, L, J, 7, ^, M) -> 180° TWIN ALTERNATING LEGS!
    const isTallSingleLeg = closeRatio > 0.45 && height >= 36 && height >= width * 1.05 && xReversals <= 1;
    const isHookLeg = closeRatio > 0.45 && sharpCorners >= 1 && sharpCorners <= 2 && Math.max(width, height) >= 36;
    if (downProngs >= 2 || isTallSingleLeg || isHookLeg) {
      const kind = (isHookLeg && width >= height * 0.45) ? "hook" : "longleg";
      return { mode: "legs", shapeKind: kind, features };
    }
    // 6) Everything else -> CHAOS
    return { mode: "chaos", shapeKind: "chaos", features };
  }

  // Multi-stroke classifier: supports 6-leg spider (*), 2 separate legs (| |), wheel+spokes, etc.!
  function classifyStrokes(rawStrokes) {
    const valid = (rawStrokes || []).filter((s) => Array.isArray(s) && s.length >= 2);
    if (!valid.length) return classifyDrawing([]);
    if (valid.length === 1) return classifyDrawing(valid[0]);

    const perStroke = valid.map((s) => classifyDrawing(s));
    const wheelHit = perStroke.find((r) => r.mode === "wheel");
    if (wheelHit) {
      return { mode: "wheel", shapeKind: "wheel", features: { ...wheelHit.features, strokeCount: valid.length } };
    }

    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    const strokeLowest = [];
    let totalXRev = 0;
    let totalYRev = 0;
    for (let i = 0; i < valid.length; i += 1) {
      const s = valid[i];
      let low = s[0];
      for (const p of s) {
        if (p.x < minX) minX = p.x;
        if (p.x > maxX) maxX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.y > maxY) maxY = p.y;
        if (p.y > low.y) low = p;
      }
      strokeLowest.push(low);
      totalXRev += perStroke[i].features.xReversals;
      totalYRev += perStroke[i].features.yReversals;
    }
    const width = Math.max(1, maxX - minX);
    const height = Math.max(1, maxY - minY);
    const aspect = Number((width / height).toFixed(2));

    // Count distinct outer radial tips across all strokes (3 crossing lines '*' = 6 spider legs!)
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    const diag = Math.max(1, Math.hypot(width, height));
    const outerTips = [];
    for (const s of valid) {
      for (const pt of [s[0], s[s.length - 1]]) {
        if (Math.hypot(pt.x - cx, pt.y - cy) >= diag * 0.24) {
          const dup = outerTips.some((t) => Math.hypot(t.x - pt.x, t.y - pt.y) < diag * 0.14);
          if (!dup) outerTips.push(pt);
        }
      }
    }

    const lowerY = minY + height * 0.52;
    const downTips = strokeLowest.filter((p) => p.y >= lowerY).sort((a, b) => a.x - b.x);
    const minSep = Math.max(16, width * 0.18);
    const distinctLegs = [];
    for (const tip of downTips) {
      if (!distinctLegs.length || tip.x - distinctLegs[distinctLegs.length - 1].x >= minSep) {
        distinctLegs.push(tip);
      }
    }
    const downProngs = distinctLegs.length;
    const features = {
      aspect,
      strokeCount: valid.length,
      xReversals: totalXRev,
      yReversals: totalYRev,
      downProngs,
      outerTips: outerTips.length,
    };

    // 3+ crossing/radiating strokes (4~8 outer tips, e.g. 6-leg spider '*'!) -> SPIDER!
    if (valid.length >= 3 && outerTips.length >= 5) {
      return { mode: "legs", shapeKind: "spider", features };
    }
    // 2 separate strokes extending downward (e.g. left leg + right leg!) -> 180° TWIN LONG LEGS!
    if (downProngs >= 2) {
      return { mode: "legs", shapeKind: "longleg", features };
    }
    if (height >= width * 0.92 && totalXRev >= 3) {
      return { mode: "spring", shapeKind: "spring", features };
    }
    return { mode: "chaos", shapeKind: "chaos", features };
  }

  function showModeBanner(modeId, shapeKind = null) {
    if (!modeBanner) return;
    const sInfo = (shapeKind && SHAPE_LABELS[shapeKind]) ? SHAPE_LABELS[shapeKind] : null;
    const cfg = MODE_CONFIG[modeId] || MODE_CONFIG.chaos;
    modeBanner.textContent = sInfo ? (sInfo[lang] || sInfo.both) : (cfg.label[lang] || cfg.label.both);
    modeBanner.style.background = (sInfo && sInfo.color) ? sInfo.color : cfg.color;
    modeBanner.hidden = false;
    // Restart pop animation cleanly
    modeBanner.style.animation = "none";
    void modeBanner.offsetWidth;
    modeBanner.style.animation = "";
    window.clearTimeout(modeBannerTimer);
    modeBannerTimer = window.setTimeout(() => {
      modeBanner.hidden = true;
    }, 1350);
  }

  function getPresetStrokes(key) {
    const p = PRESETS[key];
    if (!p || !p.length) return [];
    return Array.isArray(p[0]) ? p : [p];
  }

  function sfxStep() {
    const isRight = stridePhase > 0;
    if (playStudio("step_thump", { vol: 0.36, rate: isRight ? 1.07 : 0.94, pitchJitter: 0.04, pan: isRight ? 0.18 : -0.18, minIntervalMs: 130 })) return;
    tone(190 + (isRight ? 45 : 0), 0.06, "triangle", 0.08, 0, 130);
  }

  function createWheelBody(hubX, hubY, radius, modeCfg, hubOffsetY) {
    const wheel = Bodies.circle(hubX, hubY, radius, {
      density: 0.0018,
      friction: modeCfg.friction,
      frictionAir: 0.006,
      restitution: modeCfg.restitution,
      label: "leg",
      collisionFilter: {
        category: CAT_PLAYER,
        mask: CAT_GROUND | CAT_OBSTACLE,
        group: -1,
      },
    });
    const pin = Constraint.create({
      bodyA: chassis,
      pointA: { x: 0, y: hubOffsetY },
      bodyB: wheel,
      pointB: { x: 0, y: 0 },
      stiffness: 1,
      length: 0,
    });
    return { body: wheel, pin };
  }

  function createMultiStrokeLeg(hubX, hubY, strokesArr, phaseAngle, modeCfg, hubOffsetY) {
    const cos = Math.cos(phaseAngle);
    const sin = Math.sin(phaseAngle);
    const parts = [];
    const thickness = 10;

    for (const localPts of strokesArr) {
      if (!localPts || localPts.length < 2) continue;
      const rotPts = localPts.map((p) => ({
        x: hubX + p.x * cos - p.y * sin,
        y: hubY + p.x * sin + p.y * cos,
      }));
      for (let i = 0; i < rotPts.length - 1; i += 1) {
        const a = rotPts[i];
        const b = rotPts[i + 1];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const len = Math.hypot(dx, dy);
        if (len < 1.5) continue;
        parts.push(Bodies.rectangle((a.x + b.x) / 2, (a.y + b.y) / 2, len + 2, thickness, {
          angle: Math.atan2(dy, dx),
          friction: modeCfg.friction,
          restitution: modeCfg.restitution,
        }));
      }
      for (const pt of rotPts) {
        parts.push(Bodies.circle(pt.x, pt.y, thickness * 0.52, {
          friction: modeCfg.friction,
          restitution: modeCfg.restitution,
        }));
      }
    }
    if (!parts.length) {
      parts.push(Bodies.circle(hubX, hubY, 14, { friction: modeCfg.friction, restitution: modeCfg.restitution }));
    }

    const compound = Body.create({
      parts,
      density: modeCfg.id === "spring" ? 0.0014 : 0.0036,
      friction: modeCfg.friction,
      frictionAir: 0.018,
      restitution: modeCfg.restitution,
      label: "leg",
      collisionFilter: {
        category: CAT_PLAYER,
        mask: CAT_GROUND | CAT_OBSTACLE,
        group: -1,
      },
    });
    if (modeCfg.id === "spring") {
      // ONLY Spring stays strictly vertical (boing-jump bonus); ALL other shapes rotate freely via 180° Pure Motor!
      Body.setInertia(compound, Infinity);
    } else {
      // Solid rotational inertia floor prevents thin off-center legs from whipping like a chainsaw on floor impact!
      const minInertia = (modeCfg.id === "legs" && currentShapeKind !== "spider") ? 9500 : 5200;
      if (compound.inertia < minInertia) {
        Body.setInertia(compound, minInertia);
      }
    }

    // CRITICAL: Compute exact local hub offset from Matter's shifted center-of-mass!
    const hubOffset = Vector.sub({ x: hubX, y: hubY }, compound.position);
    const isOffCenterTwin = modeCfg.id === "legs" && currentShapeKind !== "spider";
    const pin = Constraint.create({
      bodyA: chassis,
      pointA: { x: 0, y: hubOffsetY },
      bodyB: compound,
      pointB: hubOffset,
      stiffness: isOffCenterTwin ? 0.88 : 1,
      damping: isOffCenterTwin ? 0.18 : 0.05,
      length: 0,
    });

    return { body: compound, pin, hubOffset };
  }

  function removeCurrentLegs() {
    if (!world) return;
    [pinA, pinB, legA, legB].forEach((obj) => {
      if (obj) Composite.remove(world, obj);
    });
    legA = legB = pinA = pinB = null;
  }

  // Zero-explosion physics-safe reposition: resets angles, velocities, exact pin offsets & stuckTracker!
  function safeTeleportPlayer(targetX, targetY = null, vx = 0, vy = 0) {
    if (!chassis) return;
    const floorY = sampleTerrainY(targetX);
    const clearance = currentHubOffsetY + Math.max(28, currentLegRadius) + 20;
    const finalY = typeof targetY === "number" ? Math.min(targetY, floorY - clearance) : (floorY - clearance);

    Body.setPosition(chassis, { x: targetX, y: finalY });
    Body.setAngle(chassis, 0);
    Body.setVelocity(chassis, { x: vx, y: vy });
    Body.setAngularVelocity(chassis, 0);

    const hubX = targetX;
    const hubY = finalY + currentHubOffsetY;
    if (legA && pinA) {
      Body.setAngle(legA, 0);
      Body.setPosition(legA, { x: hubX - pinA.pointB.x, y: hubY - pinA.pointB.y });
      Body.setVelocity(legA, { x: vx, y: vy });
      Body.setAngularVelocity(legA, 0);
    }
    if (legB && pinB) {
      Body.setAngle(legB, 0);
      Body.setPosition(legB, { x: hubX - pinB.pointB.x, y: hubY - pinB.pointB.y });
      Body.setVelocity(legB, { x: vx, y: vy });
      Body.setAngularVelocity(legB, 0);
    }

    lastProgressX = targetX;
    stuckTimer = 0;
    strainBlockedSec = 0;
    legContactFrames = 0;
  }

  function attachStrokes(rawStrokes, isPreset = false, forcedMode = null, forcedShapeKind = null) {
    if (!world || !chassis || raceFinished) return;
    const validRaw = (rawStrokes || []).filter((s) => Array.isArray(s) && s.length >= 2);
    if (!validRaw.length) return;

    const classified = forcedMode
      ? { mode: forcedMode, shapeKind: forcedShapeKind || forcedMode, features: { preset: true, strokeCount: validRaw.length } }
      : classifyStrokes(validRaw);
    currentMode = MODE_CONFIG[classified.mode] ? classified.mode : "chaos";
    currentShapeKind = SHAPE_LABELS[classified.shapeKind] ? classified.shapeKind : (currentMode === "legs" ? "longleg" : currentMode);
    lastFeatures = classified.features;
    const modeCfg = MODE_CONFIG[currentMode];

    // ① Normalize preserving exact geometry (6-leg spider spokes, sharp △/□ vertices, or 180° twin long legs!)
    const normStrokes = normalizeStrokes(validRaw, currentMode, currentShapeKind);
    currentLegStrokes = normStrokes;
    currentLegPts = normStrokes[0] || [];
    let maxR = 16;
    let maxDownY = 18;
    for (const s of normStrokes) {
      for (const p of s) {
        maxR = Math.max(maxR, Math.hypot(p.x, p.y));
        maxDownY = Math.max(maxDownY, p.y);
      }
    }
    currentLegRadius = maxR;
    const isCenteredBody = (
      currentMode === "wheel" ||
      currentMode === "chaos" ||
      currentShapeKind === "spider" ||
      currentShapeKind === "star" ||
      currentShapeKind === "triangle" ||
      currentShapeKind === "square"
    );
    currentHubOffsetY = isCenteredBody ? LEG_ZONE_CONFIG.wheelHubOffsetY : LEG_ZONE_CONFIG.hubOffsetY;

    removeCurrentLegs();

    // CRITICAL: Check terrain ahead/center/behind so newly attached rotating legs NEVER spawn embedded in a slope!
    const floorY = Math.min(
      sampleTerrainY(chassis.position.x),
      sampleTerrainY(chassis.position.x + 26),
      sampleTerrainY(Math.max(20, chassis.position.x - 26))
    );
    const footClearance = isCenteredBody
      ? currentHubOffsetY + currentLegRadius
      : currentHubOffsetY + Math.max(maxDownY, currentLegRadius);
    const safeChassisY = floorY - footClearance - 14;
    if (chassis.position.y > safeChassisY) {
      Body.setPosition(chassis, { x: chassis.position.x, y: safeChassisY });
    }
    const initVx = Math.max(0, Math.min(chassis.velocity.x, 1.8));
    Body.setVelocity(chassis, { x: initVx, y: 0 });
    Body.setAngle(chassis, 0);
    Body.setAngularVelocity(chassis, 0);

    const hubX = chassis.position.x;
    const hubY = chassis.position.y + currentHubOffsetY;

    legBSplitMode = false;
    legBPhaseOffset = Math.PI;
    if (currentMode === "wheel") {
      const cv = (lastFeatures && typeof lastFeatures.radialCV === "number") ? lastFeatures.radialCV : 0.02;
      wheelRoundnessMult = Math.max(0.84, Math.min(1.04, 1.04 - cv * 0.85));
      const built = createMultiStrokeLeg(hubX, hubY, normStrokes, 0, modeCfg, currentHubOffsetY);
      legA = built.body;
      pinA = built.pin;
      legB = null;
      pinB = null;
      legAStrokes = normStrokes;
      legBStrokes = [];
      World.add(world, [legA, pinA]);
    } else if (currentMode === "spring") {
      const built = createMultiStrokeLeg(hubX, hubY, normStrokes, 0, modeCfg, currentHubOffsetY);
      legA = built.body;
      pinA = built.pin;
      legB = null;
      pinB = null;
      legAStrokes = normStrokes;
      legBStrokes = [];
      World.add(world, [legA, pinA]);
    } else if (currentShapeKind === "spider" || currentShapeKind === "star") {
      // 🕷️ 6-Leg Spider / ⭐ Spiky Star Saw: single centered symmetric rigid body on front & back 3D axles!
      legAStrokes = normStrokes;
      legBStrokes = [];
      const builtA = createMultiStrokeLeg(hubX, hubY, normStrokes, 0, modeCfg, currentHubOffsetY);
      legA = builtA.body;
      pinA = builtA.pin;
      legB = null;
      pinB = null;
      World.add(world, [legA, pinA]);
    } else if (currentMode === "legs") {
      // 🦵 TRUE 180° TWIN ALTERNATING ROTATING LEGS (Authentic Draw Climber Dual-Motor Architecture!)
      // Leg A starts at 0° (downward), Leg B starts at 180° (Math.PI opposite) -> continuous alternating walking strides!
      if (normStrokes.length >= 2) {
        legAStrokes = normStrokes.filter((_, i) => i % 2 === 0);
        legBStrokes = normStrokes.filter((_, i) => i % 2 === 1);
      } else {
        legAStrokes = normStrokes;
        legBStrokes = normStrokes;
      }
      legBSplitMode = false;
      legBPhaseOffset = Math.PI;
      const builtA = createMultiStrokeLeg(hubX, hubY, legAStrokes, 0, modeCfg, currentHubOffsetY);
      const builtB = createMultiStrokeLeg(hubX, hubY, legBStrokes, Math.PI, modeCfg, currentHubOffsetY);
      legA = builtA.body;
      pinA = builtA.pin;
      legB = builtB.body;
      pinB = builtB.pin;
      World.add(world, [legA, legB, pinA, pinB]);
    } else {
      // △ Triangle / □ Square / 💥 Chaos: single raw polygon rotating cleanly on its exact drawn corners!
      legAStrokes = normStrokes;
      legBStrokes = [];
      const builtA = createMultiStrokeLeg(hubX, hubY, normStrokes, 0, modeCfg, currentHubOffsetY);
      legA = builtA.body;
      pinA = builtA.pin;
      legB = null;
      pinB = null;
      World.add(world, [legA, pinA]);
    }

    // Reset mode & strain timers on swap
    springTimerMs = 220;
    springSquash = 0;
    strideTimerMs = 0;
    stridePhase = 1;
    chaosRattleTimer = 0;
    strainBlockedSec = 0;
    strainIntensity = 0;
    isStraining = false;
    pendingStrokes = [];
    rawStroke = [];
    isDrawing = false;
    midRaceSwapOpen = false;
    slowmoBadge.hidden = true;

    const firstStart = !hasDrawnOnce;
    hasDrawnOnce = true;
    raceStarted = true;
    swapCount += 1;
    hintBanner.hidden = true;
    updatePadActionButtons();

    showModeBanner(currentMode, currentShapeKind);

    spawnParticles(hubX, hubY, modeCfg.color, 18);
    if (firstStart) {
      sfxRaceStart();
    } else {
      sfxSwap();
    }
    drawPadThumbnail();
  }

  function attachLegsFromPoints(rawPts, isPreset = false, forcedMode = null) {
    attachStrokes([rawPts], isPreset, forcedMode);
  }

  function spawnParticles(x, y, color, count = 12) {
    const palette = [color, "#fde047", "#ffffff", "#f472b6", "#38bdf8"];
    for (let i = 0; i < count; i += 1) {
      const a = Math.random() * Math.PI * 2;
      const spd = 1.6 + Math.random() * 4.5;
      particles.push({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 1.5,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
        r: 2.5 + Math.random() * 4,
        color: palette[i % palette.length],
      });
    }
  }

  // ===== INIT / RESET COURSE =====
  function initCourse(idx = courseIdx) {
    courseIdx = ((idx % COURSES.length) + COURSES.length) % COURSES.length;
    rivals = buildThreeRivals(playerCharId);
    rivalState = rivals[0];
    rivalCharId = rivals[0].id;

    document.querySelectorAll(".course-tab").forEach((b) => {
      b.classList.toggle("is-active", Number(b.dataset.course) === courseIdx);
    });
    minimapPlayer.src = CHARS[playerCharId].src;
    rivals.forEach((r, i) => {
      if (minimapRivals[i]) {
        minimapRivals[i].src = CHARS[r.id].src;
        minimapRivals[i].style.left = "3%";
      }
    });
    minimapPlayer.style.left = "3%";
    document.getElementById("brand-avatar").src = CHARS[playerCharId].src;

    if (engine) World.clear(engine.world, false);
    engine = Engine.create({ gravity: { x: 0, y: 1.35 } });
    world = engine.world;
    staticVisuals = [];
    seesawBodies = [];
    movingBlocks = [];
    courseItems = { stars: [], eggs: [], droppedHoneys: [], segments: [], cliffGaps: [], waters: [], biomeGates: [], trampolines: [], boosters: [], ceilings: [], zones: [], ices: [], stickies: [], winds: [], gaps: [], steps: [] };
    particles = [];

    // Left start wall so player never rolls off backward
    addBox(world, -30, 180, 60, 480, "#94a3b8", "#475569", "wall");

    buildCourseFromData(COURSES[courseIdx], world, courseItems);
    if (window.KKORYONG_3D && window.KKORYONG_3D.isReady()) {
      window.KKORYONG_3D.syncCourse(COURSES[courseIdx], staticVisuals, courseItems, movingBlocks, lang);
    }

    // Player Chassis (Keeps official Kkoryong upright & bouncy!)
    chassis = Bodies.rectangle(110, 240, CHASSIS_W, CHASSIS_H, {
      density: 0.0042,
      friction: 0.2,
      frictionAir: 0.012,
      restitution: 0.12,
      label: "chassis",
      collisionFilter: {
        category: CAT_PLAYER,
        mask: CAT_GROUND | CAT_OBSTACLE,
        group: -1,
      },
    });
    World.add(world, chassis);

    legA = legB = pinA = pinB = null;
    currentLegPts = [];
    currentLegStrokes = [];
    legAStrokes = [];
    legBStrokes = [];
    legBSplitMode = false;
    currentLegRadius = 0;
    pendingStrokes = [];
    rawStroke = [];
    isDrawing = false;
    midRaceSwapOpen = false;
    currentMode = "chaos";
    currentShapeKind = "chaos";
    legBPhaseOffset = Math.PI;
    lastFeatures = null;
    springTimerMs = 0;
    springSquash = 0;
    springJumpCount = 0;
    strideTimerMs = 0;
    stridePhase = 1;
    legStepCount = 0;
    chaosRattleTimer = 0;
    strainBlockedSec = 0;
    strainIntensity = 0;
    isStraining = false;
    sweatTimerMs = 0;
    gruntTimerMs = 0;
    gruntCount = 0;
    hasDrawnOnce = false;
    raceStarted = false;
    raceFinished = false;
    playerWon = false;
    winCeremonySec = 0;
    winFlashAlpha = 0;
    winOverlayShown = false;
    winFireworkTimer = 0;
    winFireworkCount = 0;
    winConfetti = [];
    elapsedSec = 0;
    presetButtonsUnlocked = false;
    lastLockCountdownText = "";
    lastLockCountdownTick = -1;
    updatePresetLockUI();
    starsCollected = 0;
    swapCount = 0;
    legContactFrames = 0;
    stuckTimer = 0;
    lastProgressX = 110;
    launchGraceTimer = 0;
    wheelRoundnessMult = 1.0;
    turboCharge = 0;
    turboActiveSec = 0;
    turboCount = 0;
    lastCheerMs = 0;
    wasBehind = false;
    isBehind = false;
    playerRank = 1;
    prevPlayerRank = 1;
    playerFinishTime = null;
    finalSpurtActive = false;
    heartbeatTimer = 0;
    activeHazard = null;
    inWater = false;
    waterSplashSfxCd = 0;
    activeStickyFloorY = 320;
    hazardSfxCooldown = 0;
    iceSlipPhase = 0;
    climbAssistCooldown = 0;
    climbAssistCount = 0;
    activeItemType = null;
    activeItemSec = 0;
    itemBannerTimer = 0;
    itemsCollected = 0;
    itemHistory = [];
    if (itemBanner) itemBanner.hidden = true;
    if (shareToast) shareToast.hidden = true;
    activeSegment = null;
    currentSegmentIdx = -1;
    segmentLingerSec = 0;
    gapFallCount = 0;
    gapFallSlowSec = 0;
    const isSegmented = Boolean(CHASE_CLOUD_CONFIG.enabledOnSegmented && courseItems.segments && courseItems.segments.length);
    chaseCloud = {
      active: isSegmented,
      x: 110 - CHASE_CLOUD_CONFIG.startOffsetX,
      y: (COURSES[courseIdx].floorY || 320) - 70,
      surging: false,
      slowSec: 0,
      hitCooldownSec: 0,
      hitCount: 0,
    };
    if (segmentHud) {
      segmentHud.hidden = true;
      segmentHud.classList.remove("is-gap", "is-downhill", "is-danger");
    }
    updateGhostBanner();
    speechBubble = { text: "", timer: 0 };
    overtakeCutin = { text: "", kind: "gain", timer: 0 };
    overtakeCutinCount = 0;
    activeTelegraph = null;
    edgeRadarState = { behindRival: null, aheadRival: null, cloudDistPx: null };
    speedLinesActive = false;
    radarRendered = false;
    if (overtakeCutinEl) {
      overtakeCutinEl.hidden = true;
      overtakeCutinEl.classList.remove("is-gain", "is-loss");
    }
    if (telegraphBannerEl) telegraphBannerEl.hidden = true;
    const initPadBox = document.querySelector(".draw-pad-box");
    if (initPadBox) initPadBox.classList.remove("is-telegraph");
    if (btnSwapLeg) btnSwapLeg.classList.remove("is-urgent");
    if (appEl) appEl.classList.remove("is-racing", "is-mid-swap");
    syncStageCanvasSize();
    currentZoom = getTargetCameraZoom();
    camX = 0;
    camY = 0;
    shakeTime = 0;

    finishOverlay.hidden = true;
    finishOverlay.classList.remove("is-win", "is-lose");
    if (winStreakPill) winStreakPill.hidden = true;
    if (fxctx) fxctx.clearRect(0, 0, winFxCanvas.width, winFxCanvas.height);
    if (tensionVignette) { tensionVignette.hidden = true; tensionVignette.classList.remove("is-spurt"); }
    if (rankHud) { rankHud.hidden = true; rankHud.classList.remove("is-behind", "is-turbo"); }
    if (spurtBadge) spurtBadge.hidden = true;
    slowmoBadge.hidden = true;
    if (modeBanner) modeBanner.hidden = true;
    hintBanner.hidden = false;
    hintBanner.textContent = tr("hintStart");
    timerVal.textContent = "0.0s";
    starsVal.textContent = "0";
    updateAllText();
    clearDrawPad();

    // Collision listener for ground contact, ceiling bonks & trampolines
    const handleContactPairs = (evt) => {
      for (const pair of evt.pairs) {
        const a = pair.bodyA.parent || pair.bodyA;
        const b = pair.bodyB.parent || pair.bodyB;
        const isLegHit = (a === legA || a === legB || b === legA || b === legB);
        const other = (a === legA || a === legB || a === chassis) ? b : a;
        if (isLegHit && (other.label === "ground" || other.label === "stairs" || other.label === "seesaw" || other.label === "ice" || other.label === "moving" || other.label === "wallBlock")) {
          legContactFrames = 10;
          if (Math.random() < 0.22 && pair.collision.supports[0]) {
            const pt = pair.collision.supports[0];
            particles.push({
              x: pt.x, y: pt.y,
              vx: -1.2 - Math.random() * 1.4,
              vy: -0.8 - Math.random() * 1.6,
              life: 0.28, maxLife: 0.28,
              r: 2.8, color: "rgba(255,255,255,0.85)",
            });
          }
        }
        if ((a === chassis || a === legA || a === legB || b === chassis || b === legA || b === legB) && other.label === "ceiling") {
          if (currentLegRadius > 45 && speechBubble.timer <= 0) {
            speechBubble = { text: tr("hintLow"), timer: 2.2 };
          }
        }
      }
    };
    Events.on(engine, "collisionStart", handleContactPairs);
    Events.on(engine, "collisionActive", handleContactPairs);
  }

  function triggerCheerOrTurbo(forceNoCooldown = false) {
    if (!raceStarted || raceFinished || !chassis) return false;
    const now = performance.now();
    if (!forceNoCooldown && now - lastCheerMs < 130) return false;
    lastCheerMs = now;

    if (turboActiveSec > 0) return false;
    if (turboCharge >= 100) {
      // 🔥 LAUNCH COMEBACK RAINBOW TURBO!!
      turboCharge = 0;
      turboActiveSec = 1.65;
      turboCount += 1;
      shakeTime = 0.2;
      sfxTurboLaunch();
      spawnParticles(chassis.position.x - 12, chassis.position.y, "#f97316", 24);
      speechBubble = {
        text: lang === "vi" ? "🔥 TĂNG TỐC!! CỐ LÊN!!" : lang === "ko" ? "🔥 역전 터보 발사!!" : "🔥 터보 발사!! · TĂNG TỐC!!",
        timer: 1.6,
      };
      updateTurboUI();
      return true;
    }

    // Cheer tap charges turbo faster (BIG comeback bonus for 2nd/3rd/4th place!)
    const gainTable = { 1: 12, 2: 18, 3: 22, 4: 26 };
    const gain = gainTable[playerRank] || 18;
    turboCharge = Math.min(100, turboCharge + gain);
    sfxCheerTap(turboCharge);
    spawnParticles(chassis.position.x, chassis.position.y - 18, isBehind ? "#ef4444" : "#fde047", 6);
    if (turboCharge >= 100) {
      // Auto-ignite immediately if player tapped right into 100% while trailing!
      speechBubble = {
        text: lang === "vi" ? "⚡ ĐẦY 100%! BẤM TĂNG TỐC!" : lang === "ko" ? "⚡ 100%! 한 번 더 눌러 발사!" : "⚡ 100%! 터보 준비!",
        timer: 1.1,
      };
    }
    updateTurboUI();
    return true;
  }

  // ===== FIXED-STEP PHYSICS UPDATE =====
  function stepSimulation(dtSec) {
    if (!engine || !chassis) return;
    const course = COURSES[courseIdx];

    // ⚡ V19 Zero-Jump Bullet-Time: gently slows time ONLY while finger is actively drawing on pad mid-race!
    const editingMidRace = (isDrawing || midRaceSwapOpen) && raceStarted && !raceFinished;
    const timeScale = editingMidRace ? 0.18 : 1.0;
    const effDt = dtSec * timeScale;

    if (raceStarted && !raceFinished) {
      elapsedSec += effDt;
    }

    // Apply mode-specific physics when legs/wheel are attached
    if (legA && !raceFinished) {
      const mCfg = MODE_CONFIG[currentMode] || MODE_CONFIG.chaos;
      const effMs = effDt * 1000;
      const turboMult = turboActiveSec > 0 ? 1.42 : 1.0;

      // Update Comeback Turbo timer & passive charge (2x faster when losing!)
      if (turboActiveSec > 0) {
        turboActiveSec = Math.max(0, turboActiveSec - effDt);
        if (Math.random() < 0.72) {
          const fireColors = ["#fde047", "#f97316", "#ec4899", "#38bdf8", "#a855f7"];
          particles.push({
            x: chassis.position.x - 18 - Math.random() * 10,
            y: chassis.position.y + (Math.random() - 0.5) * 26,
            vx: -3.2 - Math.random() * 2.2,
            vy: (Math.random() - 0.5) * 1.4,
            life: 0.34,
            maxLife: 0.34,
            r: 4.5 + Math.random() * 3.5,
            color: fireColors[Math.floor(Math.random() * fireColors.length)],
          });
        }
      } else if (raceStarted) {
        const rateTable = { 1: 10, 2: 18, 3: 24, 4: 30 };
        const passiveRate = (rateTable[playerRank] || 18) + (finalSpurtActive ? 6 : 0);
        turboCharge = Math.min(100, turboCharge + passiveRate * effDt);
      }

      // Detect active terrain handicap BEFORE mode physics so sticky/ice/wind genuinely alter movement!
      let onSticky = false;
      let onIce = false;
      let inWind = null;
      let hitWater = null;
      for (const st of courseItems.stickies) {
        if (Math.abs(chassis.position.x - st.x) < st.w * 0.5 && Math.abs(chassis.position.y - st.y) < 86 && chassis.velocity.y > -2.5) {
          onSticky = true;
          activeStickyFloorY = st.y;
          break;
        }
      }
      for (const ice of courseItems.ices) {
        if (Math.abs(chassis.position.x - ice.x) < ice.w * 0.5 && Math.abs(chassis.position.y - ice.y) < 88) {
          onIce = true;
          break;
        }
      }
      for (const wnd of courseItems.winds) {
        if (Math.abs(chassis.position.x - wnd.x) < wnd.w * 0.5 && Math.abs(chassis.position.y - wnd.y) < wnd.h * 0.65) {
          inWind = wnd;
          break;
        }
      }
      for (const wt of (courseItems.waters || [])) {
        if (chassis.position.x >= wt.x1 && chassis.position.x <= wt.x2 && chassis.position.y >= wt.y - 96) {
          hitWater = wt;
          break;
        }
      }
      inWater = Boolean(hitWater);
      if (waterSplashSfxCd > 0) waterSplashSfxCd = Math.max(0, waterSplashSfxCd - effDt);
      const prevHazard = activeHazard;
      activeHazard = onSticky ? "sticky" : onIce ? "ice" : inWind ? "wind" : inWater ? "water" : null;
      if (hazardSfxCooldown > 0) hazardSfxCooldown = Math.max(0, hazardSfxCooldown - effDt);

      // Comedic feedback & SFX on hazard entry!
      if (activeHazard && activeHazard !== prevHazard && hazardSfxCooldown <= 0 && !isStraining) {
        hazardSfxCooldown = 1.6;
        if (activeHazard === "sticky" && currentMode !== "spring" && turboActiveSec <= 0) {
          sfxSticky();
          speechBubble = { text: lang === "vi" ? "🍯 Dính chân rồi!!" : lang === "ko" ? "🍯 쩍쩍!! 발이 붙었어!!" : "🍯 쩍쩍!! 붙었어!! · Dính quá!!", timer: 1.8 };
        } else if (activeHazard === "ice" && currentMode === "wheel") {
          sfxSlip();
          speechBubble = { text: lang === "vi" ? "❄️ Trơn quá!! Trượt rồi!!" : lang === "ko" ? "❄️ 미끄덩!! 헛바퀴!!" : "❄️ 미끄덩!! · Trơn quá!!", timer: 1.7 };
        } else if (activeHazard === "water") {
          sfxSplash();
          speechBubble = {
            text: currentMode === "legs"
              ? (lang === "vi" ? "🌊 Bơi siêu nhanh!!" : lang === "ko" ? "🌊 첨벙첨벙 폭풍 수영!!" : "🌊 첨벙첨벙! · Bơi nhanh!!")
              : (lang === "vi" ? "🌊 Vẽ 6 chân bơi nhé!" : lang === "ko" ? "🌊 6발/긴다리로 헤엄쳐!" : "🌊 6발로 수영! · Bơi nào!"),
            timer: 1.7,
          };
        } else if (activeHazard === "wind") {
          sfxWind();
          speechBubble = {
            text: currentMode === "spring"
              ? (lang === "vi" ? "🌬️ Gió thổi bay!!" : lang === "ko" ? "🌬️ 훅~ 뒤로 밀린다!!" : "🌬️ 훅~ 밀린다!! · Gió mạnh!!")
              : (lang === "vi" ? "🌬️ Ngược gió quá!!" : lang === "ko" ? "🌬️ 맞바람이 세다!!" : "🌬️ 맞바람!! · Ngược gió!!"),
            timer: 1.5,
          };
        }
      }

      // Advance active Magic Dragon Egg item timers
      if (activeItemSec > 0) {
        activeItemSec = Math.max(0, activeItemSec - effDt);
        if (activeItemSec <= 0) activeItemType = null;
      }
      if (itemBannerTimer > 0) {
        itemBannerTimer = Math.max(0, itemBannerTimer - dtSec);
        if (itemBannerTimer <= 0 && itemBanner) itemBanner.hidden = true;
      }
      const isJumbo = activeItemType === "jumbo" && activeItemSec > 0;
      const isRocket = activeItemType === "rocket" && activeItemSec > 0;

      // ① Segment Detection & Real Mode-Differentiated Elevation Physics (Course 1: uphill -> gap -> downhill!)
      if (gapFallSlowSec > 0) gapFallSlowSec = Math.max(0, gapFallSlowSec - effDt);
      if (chaseCloud.slowSec > 0) chaseCloud.slowSec = Math.max(0, chaseCloud.slowSec - effDt);
      if (chaseCloud.hitCooldownSec > 0) chaseCloud.hitCooldownSec = Math.max(0, chaseCloud.hitCooldownSec - effDt);

      activeSegment = null;
      if (courseItems.segments && courseItems.segments.length) {
        for (const seg of courseItems.segments) {
          if (chassis.position.x >= seg.x1 && chassis.position.x <= seg.x2) {
            activeSegment = seg;
            break;
          }
        }
        const newSegIdx = activeSegment ? activeSegment.index : -1;
        if (newSegIdx !== currentSegmentIdx) {
          currentSegmentIdx = newSegIdx;
          segmentLingerSec = 0;
        } else if (raceStarted && !raceFinished && newSegIdx >= 0) {
          segmentLingerSec += effDt;
        }
      }

      let segSpeedMult = 1.0;
      let segExtraSpeedCap = 0;
      if (activeSegment && !isJumbo && !isRocket) {
        const diff = activeSegment.difficulty || 1.0;
        if (activeSegment.type === "uphill") {
          const uCfg = SEGMENT_CONFIG.uphill;
          const pmUp = PURE_MOTOR_CONFIG.uphillMaxVx;
          const skUp = currentShapeKind || currentMode;
          const slopeTan = Math.abs(activeSegment.endY - activeSegment.startY) / Math.max(1, activeSegment.x2 - activeSegment.x1);
          if (currentMode === "legs") {
            const isLong = currentLegRadius >= uCfg.longLegRadiusPx;
            const longBonus = isLong ? uCfg.longLegBonusMult : 1.0;
            segSpeedMult = uCfg.legsBaseMult * longBonus;
            // Cozy kids-pace cleat uphill grip (never slides back, NEVER rockets!)
            if (legContactFrames > 0) {
              const slowFactor = (chaseCloud.slowSec > 0 || gapFallSlowSec > 0) ? CHASE_CLOUD_CONFIG.slowSpeedMult : 1.0;
              const shapeCap = pmUp[skUp] !== undefined ? pmUp[skUp] : (isLong ? uCfg.maxLegUphillVx : uCfg.maxShortLegUphillVx);
              const capVx = shapeCap * turboMult * slowFactor;
              const targetUpVx = Math.min(capVx, Math.max(capVx * 0.76, chassis.velocity.x));
              const targetUpVy = -targetUpVx * slopeTan - 0.22;
              const blendVx = Math.min(capVx, Math.max(chassis.velocity.x * 0.7 + targetUpVx * 0.3, capVx * 0.68));
              Body.setVelocity(chassis, { x: blendVx, y: Math.min(chassis.velocity.y, targetUpVy) });
              if (legA) Body.setVelocity(legA, { x: blendVx, y: Math.min(legA.velocity.y, targetUpVy * 0.9) });
              if (legB) Body.setVelocity(legB, { x: blendVx, y: Math.min(legB.velocity.y, targetUpVy * 0.9) });
            }
          } else if (currentMode === "wheel") {
            segSpeedMult = uCfg.wheelPenaltyMult / diff;
            // Even a circle rolls steadily up the hill (~58-68 px/s, never stalls), yet stays noticeably slower than Long Legs!
            if (legContactFrames > 0) {
              const slowFactor = (chaseCloud.slowSec > 0 || gapFallSlowSec > 0) ? CHASE_CLOUD_CONFIG.slowSpeedMult : 1.0;
              const minRollVx = (uCfg.minWheelUphillVx || 0.92) * turboMult * slowFactor;
              const capRollVx = (uCfg.maxWheelUphillVx || 1.38) * turboMult * slowFactor;
              const desiredVx = Math.min(capRollVx, Math.max(minRollVx, chassis.velocity.x));
              const desiredVy = -desiredVx * slopeTan - 0.12;
              if (chassis.velocity.x < desiredVx) {
                const blendedVx = chassis.velocity.x * 0.55 + desiredVx * 0.45;
                Body.setVelocity(chassis, { x: blendedVx, y: Math.min(chassis.velocity.y, desiredVy) });
                if (legA) Body.setVelocity(legA, { x: blendedVx, y: Math.min(legA.velocity.y, desiredVy) });
              }
            } else {
              Body.applyForce(chassis, chassis.position, { x: -uCfg.slopeGravityDrag * diff * timeScale, y: 0 });
            }
          } else if (currentMode === "spring") {
            segSpeedMult = uCfg.springPenaltyMult / diff;
          } else if (skUp === "triangle" || skUp === "square") {
            // △ Triangle & □ Square corners physically bite the slope better than a smooth circle!
            segSpeedMult = (skUp === "square" ? 0.90 : 0.84) / diff;
          } else {
            segSpeedMult = uCfg.chaosPenaltyMult / diff;
            Body.applyForce(chassis, chassis.position, { x: -uCfg.slopeGravityDrag * 0.55 * diff * timeScale, y: 0 });
          }
        } else if (activeSegment.type === "downhill") {
          const dCfg = SEGMENT_CONFIG.downhill;
          if (currentMode === "wheel") {
            segSpeedMult = dCfg.wheelAccelMult;
            segExtraSpeedCap = dCfg.wheelMaxSpeedBonus;
            Body.applyForce(chassis, chassis.position, { x: dCfg.gravityAssistForce * diff * timeScale, y: 0 });
          } else if (currentMode === "chaos") {
            segSpeedMult = dCfg.chaosDownhillMult;
            Body.applyForce(chassis, chassis.position, { x: dCfg.gravityAssistForce * 0.35 * diff * timeScale, y: 0 });
          } else if (currentMode === "legs") {
            segSpeedMult = dCfg.legsDownhillMult;
          } else if (currentMode === "spring") {
            segSpeedMult = dCfg.springDownhillMult;
          }
        }
      }

      // Temporary gentle slow-down when booped by Chase Storm Cloud or climbing out of a gap fall
      const chasePenaltyMult = (chaseCloud.slowSec > 0 || gapFallSlowSec > 0) ? CHASE_CLOUD_CONFIG.slowSpeedMult : 1.0;
      const combinedSegMult = segSpeedMult * chasePenaltyMult;

      // Compute mode-specific real handicap multipliers (Spring beats Sticky, Star Saw beats Ice, Tank Square beats Wind, Legs/Spider beat Uphill & Water!)
      const stickyActive = onSticky && currentMode !== "spring" && turboActiveSec <= 0 && !isJumbo && !isRocket;
      const stickyOmegaMult = stickyActive ? OBSTACLE_CONFIG.sticky.omegaMult : 1.0;
      const stickySpeedMult = stickyActive ? 0.22 : 1.0;
      const iceSpinMult = (onIce && !isRocket) ? (currentMode === "wheel" ? OBSTACLE_CONFIG.ice.wheelSpinMult : currentShapeKind === "star" ? 1.18 : 1.25) : 1.0;
      const iceGripMult = (onIce && !isJumbo && !isRocket)
        ? (currentShapeKind === "star" ? 1.32 : currentMode === "wheel" ? OBSTACLE_CONFIG.ice.wheelGripMult : OBSTACLE_CONFIG.ice.legGripMult)
        : 1.0;

      // Apply Jumbo Donut Rampage / Rainbow Bubble Rocket powerups!
      if (isJumbo) {
        const jumboVx = Math.max(chassis.velocity.x, 3.6 * ITEM_CONFIG.jumbo.speedMult);
        Body.setVelocity(chassis, { x: Math.min(jumboVx, 5.6), y: chassis.velocity.y });
        if (Math.random() < 0.35) spawnParticles(chassis.position.x - 16, chassis.position.y + 18, "#ec4899", 2);
      } else if (isRocket) {
        const hoverY = sampleTerrainY(chassis.position.x) - 52 - ITEM_CONFIG.rocket.hoverHeight;
        const vyLift = Math.max(-4.5, Math.min(3.0, (hoverY - chassis.position.y) * 0.16));
        Body.setVelocity(chassis, { x: Math.max(chassis.velocity.x, 4.6 * ITEM_CONFIG.rocket.speedMult * 0.72), y: vyLift });
        if (Math.random() < 0.65) {
          const bCols = ["#f43f5e", "#f59e0b", "#fde047", "#34d399", "#38bdf8", "#a855f7"];
          spawnParticles(chassis.position.x - 26, chassis.position.y + 4, bCols[Math.floor(Math.random() * bCols.length)], 2);
        }
      }

      // Gentle upright stabilizer on chassis (wobbles comically on slippery ice!)
      if (onIce && currentMode === "wheel") {
        iceSlipPhase += effDt * 13;
        const targetTilt = Math.sin(iceSlipPhase) * 0.28;
        const slipStab = (targetTilt - chassis.angle) * 0.16 - chassis.angularVelocity * 0.22;
        Body.setAngularVelocity(chassis, chassis.angularVelocity + slipStab);
      } else {
        const uprightForce = -chassis.angle * 0.14 - chassis.angularVelocity * 0.28;
        Body.setAngularVelocity(chassis, chassis.angularVelocity + uprightForce);
      }

      if (currentMode === "spring") {
        // 🌀 SPRING BONUS MODE: Strictly vertical boing-jump (leaps RIGHT OVER cliff gaps & sticky honey!)
        Body.setAngle(legA, 0);
        Body.setAngularVelocity(legA, 0);
        springTimerMs -= effMs;
        springSquash *= Math.exp(-effDt * 8);

        if (springTimerMs > 0 && springTimerMs < 150 && legContactFrames > 0) {
          springSquash = Math.min(0.32, (150 - springTimerMs) / 450);
        }
        if (legContactFrames > 0) {
          legContactFrames -= 1;
          if (chassis.velocity.x < mCfg.speed * turboMult * combinedSegMult) {
            Body.applyForce(chassis, chassis.position, { x: mCfg.traction * turboMult * combinedSegMult * timeScale, y: 0 });
          }
          if (springTimerMs <= 0 && !isDrawing) {
            springTimerMs = mCfg.jumpIntervalMs * (turboActiveSec > 0 ? 0.8 : 1.0);
            springSquash = 0;
            springJumpCount += 1;
            const fwd = Math.min(mCfg.speed * turboMult * combinedSegMult, Math.max(chassis.velocity.x + 1.2, 2.5 * turboMult * combinedSegMult));
            Body.setVelocity(chassis, { x: fwd, y: -mCfg.jumpImpulse });
            Body.setVelocity(legA, { x: fwd, y: -mCfg.jumpImpulse });
            sfxBounce();
            spawnParticles(chassis.position.x, chassis.position.y + currentLegRadius * 0.8, mCfg.color, 12);
          }
        }
      } else {
        // ⚙️ V20 UNIFIED 180° DUAL-MOTOR PURE RIGID-BODY CORE (Circle, △ Triangle, □ Square, 🕷️ 6-Leg Spider, 🦵 180° Long Legs, 🪝 Hook, 💥 Chaos!)
        const pm = PURE_MOTOR_CONFIG;
        const sk = currentShapeKind || currentMode;
        const baseOmega = pm.omega[sk] || pm.omega.chaos;
        const shapeGrip = pm.flatGrip[sk] || pm.flatGrip.chaos;
        const roundMult = currentMode === "wheel" ? wheelRoundnessMult : 1.0;

        // Soft proportional angular velocity motor (NEVER forces Body.setAngle into solid terrain -> 0 teleport explosions!)
        const targetW = baseOmega * roundMult * turboMult * stickyOmegaMult * iceSpinMult * Math.max(0.62, combinedSegMult) * timeScale;
        const maxAcc = pm.maxAngularAccel * Math.max(0.25, timeScale);
        const curWA = Math.max(-0.14, Math.min(0.22, legA.angularVelocity));
        const deltaWA = Math.max(-maxAcc, Math.min(maxAcc, (targetW - curWA) * pm.motorGain));
        Body.setAngularVelocity(legA, curWA + deltaWA);

        // Twin 180° Alternating Leg B (built with phaseAngle=Math.PI, so legB.angle === legA.angle keeps them EXACTLY 180° opposite!)
        if (legB) {
          let phaseErr = (legA.angle - legB.angle) % (Math.PI * 2);
          if (phaseErr > Math.PI) phaseErr -= Math.PI * 2;
          if (phaseErr < -Math.PI) phaseErr += Math.PI * 2;
          const curWB = Math.max(-0.14, Math.min(0.22, legB.angularVelocity));
          const targetWB = targetW + phaseErr * 0.28 * timeScale;
          const deltaWB = Math.max(-maxAcc * 1.4, Math.min(maxAcc * 1.4, (targetWB - curWB) * 0.45));
          Body.setAngularVelocity(legB, Math.max(-0.14, Math.min(0.22, curWB + deltaWB)));

          // Step cadence SFX & subtle dust puff every half-revolution of the twin legs!
          strideTimerMs -= effMs * Math.max(0.6, Math.abs(legA.angularVelocity) / Math.max(0.02, baseOmega));
          if (strideTimerMs <= 0 && legContactFrames > 0 && !isDrawing) {
            strideTimerMs = 310;
            legStepCount += 1;
            sfxStep();
            spawnParticles(chassis.position.x - 6, chassis.position.y + currentLegRadius * 0.72, mCfg.color, 3);
          }
        }

        // Physical ground contact propulsion proportional to real spinning angular velocity & shape geometry!
        if (legContactFrames > 0) {
          legContactFrames -= 1;
          const actualW = legB
            ? Math.max(0, (legA.angularVelocity + legB.angularVelocity) * 0.5)
            : Math.max(0, legA.angularVelocity);
          const gripFactor = onIce
            ? (currentMode === "wheel" ? 0.34 : shapeGrip * 0.88)
            : stickyActive ? 0.24 : shapeGrip;
          const effSpeed = (mCfg.speed * roundMult * turboMult * stickySpeedMult * iceGripMult * combinedSegMult) + (segExtraSpeedCap * chasePenaltyMult);
          const rollVx = Math.min(effSpeed, actualW * Math.max(22, currentLegRadius * gripFactor) + segExtraSpeedCap * 0.72);
          if (onIce && currentMode === "wheel") {
            Body.setVelocity(chassis, { x: chassis.velocity.x * 0.94 + rollVx * 0.06, y: chassis.velocity.y });
          } else if (chassis.velocity.x < rollVx) {
            const blend = (sk === "triangle" || sk === "square") ? 0.22 : 0.30;
            Body.setVelocity(chassis, {
              x: chassis.velocity.x * (1 - blend) + rollVx * blend,
              y: chassis.velocity.y,
            });
          }
          if (chassis.velocity.x < effSpeed) {
            Body.applyForce(chassis, chassis.position, {
              x: mCfg.traction * turboMult * iceGripMult * stickySpeedMult * combinedSegMult * timeScale,
              y: 0,
            });
          }
        }
      }

      // ① Size-Independent Stair/Step Climbing Assist (decouples climbing power from drawn leg size!)
      if (climbAssistCooldown > 0) climbAssistCooldown = Math.max(0, climbAssistCooldown - effDt);
      if (!editingMidRace && !stickyActive && climbAssistCooldown <= 0 && currentMode !== "spring") {
        const reach = CLIMB_CONFIG.legClimbReachPx;
        for (const sb of (courseItems.steps || [])) {
          const frontEdgeX = sb.x - sb.w * 0.5;
          const distToFront = frontEdgeX - chassis.position.x;
          const isClimbingTarget = distToFront > -34 && distToFront < reach + 8 && chassis.position.y > sb.topY - 48;
          if (isClimbingTarget && chassis.velocity.x < 1.35) {
            if (currentMode === "legs") {
              climbAssistCooldown = CLIMB_CONFIG.climbCooldownSec;
              climbAssistCount += 1;
              launchGraceTimer = Math.max(launchGraceTimer, 0.28);
              Body.setVelocity(chassis, {
                x: Math.max(chassis.velocity.x, CLIMB_CONFIG.legClimbForwardX),
                y: Math.min(chassis.velocity.y, CLIMB_CONFIG.legClimbTorqueY),
              });
              if (legA) Body.setVelocity(legA, { x: CLIMB_CONFIG.legClimbForwardX, y: CLIMB_CONFIG.legClimbTorqueY * 0.85 });
              if (legB) Body.setVelocity(legB, { x: CLIMB_CONFIG.legClimbForwardX, y: CLIMB_CONFIG.legClimbTorqueY * 0.85 });
              sfxStep();
              break;
            } else if (sb.tag === "stairs" && chassis.velocity.x < 0.95) {
              climbAssistCooldown = CLIMB_CONFIG.climbCooldownSec * 1.25;
              climbAssistCount += 1;
              launchGraceTimer = Math.max(launchGraceTimer, 0.22);
              Body.setVelocity(chassis, {
                x: Math.max(chassis.velocity.x, 1.7),
                y: Math.min(chassis.velocity.y, CLIMB_CONFIG.wheelStepAssistY),
              });
              break;
            } else if (sb.tag === "wallBlock" && chassis.velocity.x < 0.55 && strainBlockedSec >= 0.65) {
              // Kid-safe anti-softlock slow struggle hop over hurdle walls (rivals surge ahead while wheel bumps over!)
              climbAssistCooldown = CLIMB_CONFIG.climbCooldownSec * 2.2;
              climbAssistCount += 1;
              launchGraceTimer = Math.max(launchGraceTimer, 0.34);
              Body.setVelocity(chassis, {
                x: Math.max(chassis.velocity.x, 1.85),
                y: Math.min(chassis.velocity.y, CLIMB_CONFIG.legClimbTorqueY * 1.05),
              });
              if (legA) Body.setVelocity(legA, { x: 1.85, y: CLIMB_CONFIG.legClimbTorqueY });
              sfxBounce();
              break;
            }
          }
        }
      }

      // ② Character Strain ("끙끙 상태"): blocked/stalled >= triggerSec -> vivid red face + shiver + sweat + steam + grunt!
      if (!editingMidRace && chassis.velocity.x < STRAIN_CONFIG.speedThreshold) {
        strainBlockedSec += effDt;
        if (strainBlockedSec >= STRAIN_CONFIG.triggerSec) {
          if (!isStraining) strainIntensity = Math.max(strainIntensity, 0.35);
          isStraining = true;
          strainIntensity = Math.min(1, strainIntensity + effDt / Math.max(0.1, STRAIN_CONFIG.rampSec));
          sweatTimerMs -= effMs;
          gruntTimerMs -= effMs;
          if (sweatTimerMs <= 0) {
            sweatTimerMs = Math.max(110, STRAIN_CONFIG.sweatIntervalMs * (1.15 - strainIntensity * 0.45));
            const side = Math.random() < 0.5 ? -1 : 1;
            // Flying blue teardrop sweat droplet
            particles.push({
              shape: "sweat",
              x: chassis.position.x + side * (16 + Math.random() * 8),
              y: chassis.position.y - 24 - Math.random() * 10,
              vx: side * (1.5 + Math.random() * 1.4),
              vy: -2.4 - Math.random() * 1.4,
              life: 0.68,
              maxLife: 0.68,
              r: 5,
              color: "#38bdf8",
            });
            // Rising rosy-white comic steam puff when hot & red!
            if (strainIntensity >= 0.45) {
              particles.push({
                x: chassis.position.x + (Math.random() - 0.5) * 26,
                y: chassis.position.y - 38,
                vx: (Math.random() - 0.5) * 0.8,
                vy: -1.8 - Math.random() * 1.2,
                life: 0.52,
                maxLife: 0.52,
                r: 6 + strainIntensity * 4,
                color: "rgba(255, 160, 170, 0.72)",
              });
            }
          }
          if (gruntTimerMs <= 0) {
            gruntTimerMs = STRAIN_CONFIG.gruntIntervalMs;
            gruntCount += 1;
            sfxGrunt(strainIntensity);
          }
        }
      } else if (chassis.velocity.x >= STRAIN_CONFIG.speedThreshold + 0.35) {
        strainBlockedSec = 0;
        strainIntensity = Math.max(0, strainIntensity - dtSec * STRAIN_CONFIG.recoverRate);
        if (strainIntensity <= 0.02) {
          strainIntensity = 0;
          isStraining = false;
        }
      }

      // Kid-safe guaranteed "영차!" climb boost measured by REAL horizontal progress (disabled right at cliff gaps so non-spring doesn't get randomly catapulted!)
      const nearCliffGap = (courseItems.cliffGaps || []).some(
        (cg) => chassis.position.x >= cg.left - 190 && chassis.position.x <= cg.right + 40
      );
      if (!editingMidRace && !nearCliffGap) {
        if (chassis.position.x > lastProgressX + 18) {
          lastProgressX = chassis.position.x;
          stuckTimer = 0;
        } else {
          stuckTimer += effDt;
          if (stuckTimer > STRAIN_CONFIG.autoHopSec) {
            stuckTimer = 0;
            launchGraceTimer = 0.85;
            Body.setVelocity(chassis, { x: 3.6, y: -8.8 });
            if (legA) Body.setVelocity(legA, { x: 3.6, y: -8.8 });
            if (legB) Body.setVelocity(legB, { x: 3.6, y: -8.8 });
            sfxBounce();
          }
        }
      } else if (nearCliffGap) {
        stuckTimer = 0;
      }

      // ③ Moving platforms (kinematic smooth oscillation)
      for (const mb of movingBlocks) {
        const phase = elapsedSec * mb.speedHz * Math.PI * 2;
        const nx = mb.axis === "x" ? mb.baseX + Math.sin(phase) * mb.range : mb.baseX;
        const ny = mb.axis === "y" ? mb.baseY + Math.sin(phase) * mb.range : mb.baseY;
        const vx = nx - mb.body.position.x;
        const vy = ny - mb.body.position.y;
        Body.setPosition(mb.body, { x: nx, y: ny });
        Body.setVelocity(mb.body, { x: vx, y: vy });
      }

      // ③ Ice (미끄럼): flying icy wheelspin shavings when slipping!
      if (onIce) {
        if (Math.random() < (currentMode === "wheel" ? 0.52 : 0.22)) {
          particles.push({
            x: chassis.position.x - 10 + (Math.random() - 0.5) * 14,
            y: chassis.position.y + 24,
            vx: -2.4 - Math.random() * 2.2,
            vy: -1.4 - Math.random() * 1.8,
            life: 0.38, maxLife: 0.38, r: 3.2, color: "#e0f2fe",
          });
        }
      }

      // ③ Water Swimming River (Scribble Rider Biome!): Legs/6-Leg Spider paddle briskly with big splashes; smooth Wheel slows!
      if (hitWater && !isJumbo && !isRocket) {
        const skW = currentShapeKind || currentMode;
        const swimTarget = (skW === "spider" || skW === "longleg" || skW === "hook")
          ? 2.02 * turboMult
          : (skW === "square" || skW === "triangle")
            ? 1.52 * turboMult
            : currentMode === "spring"
              ? 1.75 * turboMult
              : 1.12 * turboMult; // Smooth wheel churns water slowly!
        const blendedSwimVx = chassis.velocity.x * 0.72 + swimTarget * 0.28;
        if (currentMode !== "spring") {
          const buoyBob = Math.sin(elapsedSec * 9.5) * 0.35;
          Body.setVelocity(chassis, {
            x: Math.min(swimTarget * 1.08, Math.max(swimTarget * 0.72, blendedSwimVx)),
            y: Math.min(chassis.velocity.y, buoyBob),
          });
        }
        // Sparkling water droplets splashing up from spinning paddles!
        if (Math.random() < 0.62) {
          const waterCols = ["#38bdf8", "#7dd3fc", "#e0f2fe", "#ffffff"];
          particles.push({
            x: chassis.position.x - 8 + (Math.random() - 0.5) * 26,
            y: hitWater.y - 6,
            vx: -1.6 - Math.random() * 2.4,
            vy: -2.2 - Math.random() * 2.8,
            life: 0.42,
            maxLife: 0.42,
            r: 3.2 + Math.random() * 2.6,
            color: waterCols[Math.floor(Math.random() * waterCols.length)],
          });
        }
        if (waterSplashSfxCd <= 0 && !editingMidRace) {
          waterSplashSfxCd = 0.44;
          sfxSplash();
        }
      }

      // ③ Sticky (끈끈이): Slows wheels/legs down into gooey squelch (~38 px/s) without ever soft-locking kids!
      if (stickyActive) {
        const stickyCrawl = Math.max(0.62, Math.min(chassis.velocity.x * OBSTACLE_CONFIG.sticky.dampingX, Math.max(0.75, OBSTACLE_CONFIG.sticky.maxSpeed)));
        Body.setVelocity(chassis, {
          x: stickyCrawl,
          y: Math.max(-0.6, chassis.velocity.y),
        });
        if (Math.random() < 0.36) {
          particles.push({
            x: chassis.position.x + (Math.random() - 0.5) * 24,
            y: activeStickyFloorY - 4,
            vx: (Math.random() - 0.5) * 0.6,
            vy: -1.2 - Math.random() * 0.9,
            life: 0.42, maxLife: 0.42, r: 4, color: "#f59e0b",
          });
        }
      }

      // ③ Wind (바람): ACTUALLY PUSHES backward (Tank Square cuts straight through wind! Spring in air gets blown back hard!)
      if (inWind && turboActiveSec <= 0) {
        if (currentShapeKind === "square") {
          // 🔲 Tank Square armored wind-breaker bonus!
          Body.setVelocity(chassis, {
            x: Math.max(chassis.velocity.x, 1.85),
            y: chassis.velocity.y,
          });
        } else {
          const airborne = legContactFrames <= 0;
          const pushBack = currentMode === "spring" && airborne
            ? OBSTACLE_CONFIG.wind.springAirPush
            : currentMode === "legs"
              ? OBSTACLE_CONFIG.wind.legPush
              : OBSTACLE_CONFIG.wind.wheelPush;
          Body.setVelocity(chassis, {
            x: Math.max(0.55, chassis.velocity.x - pushBack * timeScale),
            y: chassis.velocity.y,
          });
        }
      }

      // ③ Gap cushion (Courses 2/3 legacy jelly cushion)
      for (const gp of courseItems.gaps) {
        if (gp.cooldown > 0) gp.cooldown -= effDt;
        if (gp.cooldown <= 0 && Math.abs(chassis.position.x - gp.x) < gp.w * 0.55 && Math.abs(chassis.position.y - gp.y) < 74) {
          gp.cooldown = 0.65;
          launchGraceTimer = 0.85;
          Body.setVelocity(chassis, { x: Math.max(chassis.velocity.x, 3.8), y: OBSTACLE_CONFIG.gap.cushionBoostY });
          sfxBounce();
          spawnParticles(gp.x, gp.y - 6, OBSTACLE_CONFIG.gap.fill, 14);
        }
      }

      // ③ Segmented Cliff Gap (Course 1: Spring leaps across cleanly; non-spring drops into chasm -> kid-safe knockback!)
      for (const cg of (courseItems.cliffGaps || [])) {
        if (cg.cooldown > 0) cg.cooldown -= effDt;
        if (cg.springBoostCooldown > 0) cg.springBoostCooldown -= effDt;

        // Spring takeoff jump right at cliff lip!
        if (
          currentMode === "spring" &&
          cg.springBoostCooldown <= 0 &&
          chassis.position.x >= cg.left - 74 &&
          chassis.position.x <= cg.left + 26 &&
          chassis.position.y <= cg.lipY + 24 &&
          (legContactFrames > 0 || chassis.velocity.y >= -1.2)
        ) {
          cg.springBoostCooldown = 1.1;
          launchGraceTimer = 1.35;
          springJumpCount += 1;
          const bx = SEGMENT_CONFIG.gap.springJumpBoostX * (turboActiveSec > 0 ? 1.15 : 1.0);
          const by = SEGMENT_CONFIG.gap.springJumpBoostY;
          Body.setVelocity(chassis, { x: Math.max(chassis.velocity.x, bx), y: by });
          if (legA) Body.setVelocity(legA, { x: Math.max(legA.velocity.x, bx), y: by });
          sfxBounce();
          spawnParticles(cg.left, cg.lipY - 6, "#8b5cf6", 18);
          showSpeech(lang === "vi" ? "🌀 NHẢY QUA VỰC!!" : "🌀 스프링 대점프!!", 1.5);
        }

        // Falling down into the open cliff chasm -> kid-safe cloud catch & zero-explosion reset to takeoff ledge!
        if (
          cg.cooldown <= 0 &&
          !isRocket &&
          chassis.position.x > cg.left - 18 &&
          chassis.position.x < cg.right + 18 &&
          chassis.position.y > cg.lipY + SEGMENT_CONFIG.gap.cliffDropThresholdPx
        ) {
          cg.cooldown = 1.05;
          gapFallCount += 1;
          gapFallSlowSec = SEGMENT_CONFIG.gap.fallSlowSec;
          const safeX = Math.max(120, cg.left - SEGMENT_CONFIG.gap.fallKnockbackPx);
          safeTeleportPlayer(safeX, null, 0.3, -1.2);
          sfxGrunt(0.9);
          shakeTime = 0.22;
          spawnParticles(cg.left + cg.width * 0.5, cg.lipY + 60, "#ffffff", 22);
          showSpeech(lang === "vi" ? "💦 Rớt vực rồi! Vẽ Z nhảy qua!" : "💦 틈에 빠졌어! Z(스프링) 그려!", 2.2);
        }
      }

      if (launchGraceTimer > 0) launchGraceTimer = Math.max(0, launchGraceTimer - effDt);

      // Smart climb-aware anti-bounce:
      // - Wheel/Chaos: allow gentle natural contour-wobble (-1.9/-2.0) so bumpy ovals & polygons roll cleanly!
      // - Legs cruising on flats: 0 bouncing (-1.2); climbing when slowed: -4.2
      const nonSpringUpCap = (currentMode === "chaos" || currentMode === "wheel")
        ? (chassis.velocity.x > 1.3 ? -2.0 : -4.2)
        : (chassis.velocity.x > 1.6 ? -1.8 : -4.5);
      const maxUpVel = currentMode === "spring" ? -(MODE_CONFIG.spring.jumpImpulse + 2.6) : nonSpringUpCap;
      if (launchGraceTimer <= 0 && chassis.velocity.y < maxUpVel) {
        Body.setVelocity(chassis, { x: chassis.velocity.x, y: maxUpVel });
      }

      // Safety floor recovery (never fall endlessly off-screen; accommodates downhill elevation y=360!)
      if (chassis.position.y > 580) {
        safeTeleportPlayer(chassis.position.x + 15, null, 1.5, -2.0);
      }
    }

    Engine.update(engine, Math.max(2, effDt * 1000));

    // Strict Post-Step Cozy Kids Speed Caps per Shape Geometry (ALL shapes: silky, distinct, ZERO teleporting!)
    if (
      raceStarted && !raceFinished &&
      !(activeItemType === "jumbo" && activeItemSec > 0) &&
      !(activeItemType === "rocket" && activeItemSec > 0)
    ) {
      const pm = PURE_MOTOR_CONFIG;
      const sk = currentShapeKind || currentMode;
      const tBoost = turboActiveSec > 0 ? 1.28 : 1.0;
      const sPen = (chaseCloud.slowSec > 0 || gapFallSlowSec > 0) ? CHASE_CLOUD_CONFIG.slowSpeedMult : 1.0;
      let segMaxVx = null;
      if (activeSegment && activeSegment.type === "uphill") {
        const uCfg = SEGMENT_CONFIG.uphill;
        if (pm.uphillMaxVx[sk] !== undefined) {
          segMaxVx = pm.uphillMaxVx[sk] * tBoost * sPen;
          // Ensure non-wheel corner/spider/twin-leg climbers keep steady uphill grip without sliding back!
          if (currentMode === "wheel") {
            const minWheelVx = (uCfg.minWheelUphillVx || 0.92) * tBoost * sPen;
            if (legContactFrames > 0 && chassis.velocity.x < minWheelVx) {
              const slopeTan = Math.abs(activeSegment.endY - activeSegment.startY) / Math.max(1, activeSegment.x2 - activeSegment.x1);
              const upVx = chassis.velocity.x * 0.5 + minWheelVx * 0.5;
              const upVy = -upVx * slopeTan - 0.1;
              Body.setVelocity(chassis, { x: upVx, y: Math.min(chassis.velocity.y, upVy) });
              if (legA) Body.setVelocity(legA, { x: upVx, y: Math.min(legA.velocity.y, upVy) });
            }
          } else if (sk === "spider" || sk === "square" || sk === "triangle") {
            const minClimbVx = segMaxVx * 0.78;
            if (legContactFrames > 0 && chassis.velocity.x < minClimbVx) {
              const slopeTan = Math.abs(activeSegment.endY - activeSegment.startY) / Math.max(1, activeSegment.x2 - activeSegment.x1);
              const upVx = chassis.velocity.x * 0.55 + minClimbVx * 0.45;
              const upVy = -upVx * slopeTan - 0.12;
              Body.setVelocity(chassis, { x: upVx, y: Math.min(chassis.velocity.y, upVy) });
              if (legA) Body.setVelocity(legA, { x: upVx, y: Math.min(legA.velocity.y, upVy) });
            }
          }
        }
      } else if (activeSegment && activeSegment.type === "downhill") {
        if (pm.downhillMaxVx[sk] !== undefined) {
          segMaxVx = pm.downhillMaxVx[sk] * tBoost * sPen;
          if (currentMode === "wheel" && legContactFrames > 0 && chassis.velocity.x < segMaxVx * 0.85) {
            const smoothVx = chassis.velocity.x * 0.85 + segMaxVx * 0.15;
            Body.setVelocity(chassis, { x: smoothVx, y: chassis.velocity.y });
          } else if (currentMode === "legs" && legContactFrames > 0 && chassis.velocity.x < segMaxVx * 0.65) {
            const stepDnVx = Math.max(chassis.velocity.x * 0.7 + segMaxVx * 0.3, segMaxVx * 0.6);
            Body.setVelocity(chassis, { x: stepDnVx, y: chassis.velocity.y });
          }
        }
      } else if (inWater && currentMode !== "spring") {
        // 🌊 Scribble-Rider Water Swimming Caps: Paddling legs/6-leg spider glide fast (~120 px/s); smooth wheel slows (~64 px/s)!
        const wCap = (sk === "spider" || sk === "longleg" || sk === "hook")
          ? 2.08
          : (sk === "square" || sk === "triangle")
            ? 1.52
            : 1.10;
        segMaxVx = wCap * tBoost * sPen;
      } else if (currentMode !== "spring") {
        segMaxVx = pm.maxFlatVx * tBoost * sPen;
      }
      if (segMaxVx !== null && chassis.velocity.x > segMaxVx) {
        Body.setVelocity(chassis, { x: segMaxVx, y: chassis.velocity.y });
        if (legA && legA.velocity.x > segMaxVx) Body.setVelocity(legA, { x: segMaxVx, y: legA.velocity.y });
        if (legB && legB.velocity.x > segMaxVx) Body.setVelocity(legB, { x: segMaxVx, y: legB.velocity.y });
      }
      // Hard anti-teleport velocity safety net for ALL rotating shapes (cannot ever spike > maxAntiTeleportVx!)
      if (currentMode !== "spring" && launchGraceTimer <= 0) {
        const hardMax = Math.min(pm.maxAntiTeleportVx * tBoost, segMaxVx ? segMaxVx * 1.15 : pm.maxAntiTeleportVx);
        const clampedVx = Math.max(-1.4, Math.min(hardMax, chassis.velocity.x));
        if (clampedVx !== chassis.velocity.x) {
          Body.setVelocity(chassis, { x: clampedVx, y: chassis.velocity.y });
          if (legA) Body.setVelocity(legA, { x: clampedVx, y: legA.velocity.y });
          if (legB) Body.setVelocity(legB, { x: clampedVx, y: legB.velocity.y });
        }
      }
    }

    // Keep ONLY Spring strictly upright (0 rotation); ALL other shapes rotate freely via 180° Pure Motor with post-step governor!
    if (legA && currentMode === "spring") {
      Body.setAngle(legA, 0);
      Body.setAngularVelocity(legA, 0);
    } else if (legA) {
      // Post-step angular velocity governor: prevents ANY floor/wall impact from kicking thin legs into a chainsaw spin!
      const maxSpin = 0.20 * Math.max(0.25, timeScale);
      const minSpin = -0.10 * Math.max(0.25, timeScale);
      if (legA.angularVelocity > maxSpin || legA.angularVelocity < minSpin) {
        Body.setAngularVelocity(legA, Math.max(minSpin, Math.min(maxSpin, legA.angularVelocity)));
      }
      if (legB) {
        if (legB.angularVelocity > maxSpin || legB.angularVelocity < minSpin) {
          Body.setAngularVelocity(legB, Math.max(minSpin, Math.min(maxSpin, legB.angularVelocity)));
        }
        // Keep Leg B smoothly phase-locked within ±18° of exact 180° opposite Leg A!
        let pErr = (legA.angle - legB.angle) % (Math.PI * 2);
        if (pErr > Math.PI) pErr -= Math.PI * 2;
        if (pErr < -Math.PI) pErr += Math.PI * 2;
        if (Math.abs(pErr) > 0.30) {
          Body.setAngularVelocity(legB, Math.max(minSpin, Math.min(maxSpin, legA.angularVelocity + pErr * 0.25)));
        }
      }
    }

    // Post-step climb-aware anti-bounce for non-spring modes (allows lumpy oval & polygon roll + step climb, 0 air hops!)
    if (legA && currentMode !== "spring" && launchGraceTimer <= 0) {
      const postUpCap = (currentMode === "chaos" || currentMode === "wheel")
        ? (chassis.velocity.x > 1.3 ? -2.0 : -4.2)
        : (chassis.velocity.x > 1.6 ? -1.2 : -4.5);
      if (chassis.velocity.y < postUpCap) {
        Body.setVelocity(chassis, { x: chassis.velocity.x, y: postUpCap });
      }
      if (legA.velocity.y < postUpCap - 0.3) {
        Body.setVelocity(legA, { x: legA.velocity.x, y: postUpCap - 0.3 });
      }
      if (legB && legB.velocity.y < postUpCap - 0.3) {
        Body.setVelocity(legB, { x: legB.velocity.x, y: postUpCap - 0.3 });
      }
    }

    // Check trampolines
    for (const trp of courseItems.trampolines) {
      if (trp.cooldown > 0) trp.cooldown -= effDt;
      const dx = Math.abs(chassis.position.x - trp.x);
      const dy = Math.abs(chassis.position.y - trp.y);
      if (trp.cooldown <= 0 && dx < trp.w * 0.65 && dy < currentLegRadius + 38) {
        trp.cooldown = 0.6;
        launchGraceTimer = 0.9;
        Body.setVelocity(chassis, { x: Math.max(chassis.velocity.x, 4.4), y: OBSTACLE_CONFIG.bounce.boostY });
        sfxBounce();
        shakeTime = 0.16;
        spawnParticles(trp.x, trp.y - 10, "#34d399", 18);
      }
    }

    // Check speed boosters
    for (const bst of courseItems.boosters) {
      if (bst.cooldown > 0) bst.cooldown -= effDt;
      const dx = Math.abs(chassis.position.x - bst.x);
      const dy = Math.abs(chassis.position.y - bst.y);
      if (bst.cooldown <= 0 && dx < bst.w * 0.6 && dy < currentLegRadius + 40) {
        bst.cooldown = 0.7;
        Body.setVelocity(chassis, { x: Math.max(chassis.velocity.x + 5.5, 9.2), y: Math.min(chassis.velocity.y, -1.5) });
        sfxBoost();
        spawnParticles(chassis.position.x, chassis.position.y + 10, "#fbbf24", 16);
      }
    }

    // Collect stars
    for (const st of courseItems.stars) {
      if (st.taken) continue;
      if (Math.hypot(chassis.position.x - st.x, chassis.position.y - st.y) < 42 + currentLegRadius * 0.35) {
        st.taken = true;
        starsCollected += 1;
        starsVal.textContent = String(starsCollected);
        sfxStar(starsCollected);
        spawnParticles(st.x, st.y, "#fde047", 14);
      }
    }

    // Contextual obstacle hints
    if (raceStarted && !raceFinished && speechBubble.timer <= 0) {
      for (const z of courseItems.zones) {
        if (chassis.position.x > z.x1 && chassis.position.x < z.x2 && !z.shown) {
          z.shown = true;
          speechBubble = {
            text: z.type === "low" ? tr("hintLow") : tr("hintStairs"),
            timer: 2.5,
          };
        }
      }
    }
    if (speechBubble.timer > 0) speechBubble.timer -= dtSec;

    // Check Magic Dragon Egg pickups (100% Kkoryong-original items!)
    if (raceStarted && !raceFinished) {
      for (const egg of (courseItems.eggs || [])) {
        if (egg.taken) continue;
        const d = Math.hypot(chassis.position.x - egg.x, chassis.position.y - egg.y);
        if (d < ITEM_CONFIG.pickupDist) {
          egg.taken = true;
          sfxEggCrack();
          spawnParticles(egg.x, egg.y, "#fde047", 24);
          spawnParticles(egg.x, egg.y, "#f472b6", 16);
          activateMagicItem();
        }
      }
      // Advance dropped honey trap puddles
      for (let i = (courseItems.droppedHoneys || []).length - 1; i >= 0; i -= 1) {
        courseItems.droppedHoneys[i].life -= effDt;
        if (courseItems.droppedHoneys[i].life <= 0) courseItems.droppedHoneys.splice(i, 1);
      }
    }

    // Update ALL 3 Rival Dragon Brothers (First 20s: 100% hand-drawn doodles; after 20s: unlock all 6 smart 3D shapes!)
    updatePresetLockUI();
    if (raceStarted && !raceFinished) {
      const inHandDrawPhase = elapsedSec < HAND_DRAW_ONLY_SEC;
      let leadRival = rivals[0];
      for (const r of rivals) {
        if (r.stunSec > 0) r.stunSec = Math.max(0, r.stunSec - effDt);
        if (r.honeySlowSec > 0) r.honeySlowSec = Math.max(0, r.honeySlowSec - effDt);

        // Check player's dropped honey pot traps!
        for (const hp of (courseItems.droppedHoneys || [])) {
          if (Math.abs(r.x - hp.x) < hp.w * 0.5 && r.honeySlowSec <= 0.1) {
            r.honeySlowSec = ITEM_CONFIG.honey.rivalSlowSec;
            spawnParticles(r.x, r.y + 12, "#f59e0b", 12);
          }
        }

        // 🧠 V27 SMART TERRAIN & OBSTACLE-ADAPTIVE RIVAL AI (Adapts across ALL 6 3D shapes!)
        if (!r.isGhost && r.stunSec <= 0) {
          let idealMode = "wheel";
          let idealShapeHint = null;
          for (const seg of (courseItems.segments || [])) {
            if (r.x >= seg.x1 && r.x <= seg.x2) {
              if (seg.type === "uphill") { idealMode = "legs"; idealShapeHint = "hook"; }
              else if (seg.type === "water") { idealMode = "legs"; idealShapeHint = "spider"; }
              else if (seg.type === "gap") { idealMode = "spring"; idealShapeHint = "spring"; }
              else { idealMode = "wheel"; }
              break;
            }
          }
          for (const ice of courseItems.ices) {
            if (Math.abs(r.x - ice.x) < ice.w * 0.55) { idealMode = "legs"; idealShapeHint = "star"; break; }
          }
          for (const wnd of courseItems.winds) {
            if (Math.abs(r.x - wnd.x) < wnd.w * 0.55) { idealMode = "chaos"; idealShapeHint = "square"; break; }
          }
          for (const st of courseItems.stickies) {
            if (Math.abs(r.x - st.x) < st.w * 0.55) { idealMode = "spring"; idealShapeHint = "spring"; break; }
          }
          for (const z of courseItems.zones) {
            if (r.x > z.x1 && r.x < z.x2) {
              if (z.type === "wall") { idealMode = "spring"; idealShapeHint = "spring"; }
              else if (z.type === "stairs") { idealMode = "legs"; idealShapeHint = "hook"; }
            }
          }
          const needsSwap = inHandDrawPhase
            ? (r.mode !== idealMode)
            : ((r.mode !== idealMode) || (r.shapeKind === "doodle") || (idealShapeHint && r.shapeKind !== idealShapeHint && r.aiTier === "ace"));
          if (needsSwap) {
            r.aiAdaptTimer = (r.aiAdaptTimer || 0) - effDt;
            if (r.aiAdaptTimer <= 0) {
              r.mode = idealMode;
              if (inHandDrawPhase) {
                // ✏️ First 20s: Rivals ALSO redraw authentic quirky hand-drawn doodles only!
                const nextD = pickRivalDoodle(r.doodleId);
                r.shapeKind = "doodle";
                r.doodleId = nextD.id;
                r.doodleStrokes = nextD.strokes;
                r.doodleColor = nextD.color;
                r.doodleTwin = nextD.twin;
              } else if (idealShapeHint) {
                r.shapeKind = idealShapeHint;
              } else if (idealMode === "legs") {
                const legChoices = ["spider", "hook", "longleg", "star"];
                r.shapeKind = legChoices[Math.floor(Math.random() * legChoices.length)];
              } else if (idealMode === "spring") {
                r.shapeKind = "spring";
              } else if (idealMode === "chaos") {
                r.shapeKind = "square";
              } else {
                const rollChoices = r.aiTier === "ace"
                  ? ["wheel", "wheel", "square"]
                  : r.aiTier === "pro"
                    ? ["wheel", "square", "star", "triangle"]
                    : ["triangle", "square", "star", "wheel"];
                r.shapeKind = rollChoices[Math.floor(Math.random() * rollChoices.length)];
              }
              r.swapCount = (r.swapCount || 0) + 1;
              r.aiAdaptTimer = r.aiReactSec || 1.2;
              spawnParticles(r.x, r.y + 8, (r.shapeKind === "doodle" && r.doodleColor) ? r.doodleColor : (MODE_CONFIG[r.mode] || MODE_CONFIG.wheel).color, 8);
            }
          } else {
            r.aiAdaptTimer = r.aiReactSec || 1.0;
          }
        }

        const modeMult = RIVAL_CONFIG.modeSpeedMult[r.mode] || 1.0;
        let obstacleMult = 1.0;
        for (const st of courseItems.stickies) {
          if (Math.abs(r.x - st.x) < st.w * 0.5) {
            obstacleMult *= r.mode === "spring" ? 1.05 : r.mode === "legs" ? 0.44 : 0.32;
          }
        }
        for (const ice of courseItems.ices) {
          if (Math.abs(r.x - ice.x) < ice.w * 0.5) {
            obstacleMult *= r.mode === "wheel" ? 0.56 : r.mode === "spring" ? 0.78 : 0.96;
          }
        }
        for (const wnd of courseItems.winds) {
          if (Math.abs(r.x - wnd.x) < wnd.w * 0.5) {
            obstacleMult *= r.mode === "legs" ? 0.94 : r.mode === "spring" ? 0.46 : 0.66;
          }
        }
        for (const z of courseItems.zones) {
          if (r.x > z.x1 && r.x < z.x2) {
            if (z.type === "wall") obstacleMult *= r.mode === "spring" ? 1.15 : 0.52;
            else if (z.type === "stairs") obstacleMult *= r.mode === "legs" ? 1.15 : 0.78;
          }
        }
        // Segmented Course 1 mode advantages for rivals too (uphill/water=legs, downhill=wheel!)
        for (const seg of (courseItems.segments || [])) {
          if (r.x >= seg.x1 && r.x <= seg.x2) {
            if (seg.type === "uphill") {
              obstacleMult *= r.mode === "legs" ? 1.16 : r.mode === "wheel" ? 0.64 : 0.80;
            } else if (seg.type === "water") {
              obstacleMult *= r.mode === "legs" ? 1.18 : r.mode === "wheel" ? 0.62 : 0.84;
            } else if (seg.type === "gap") {
              obstacleMult *= r.mode === "spring" ? 1.22 : 0.74;
            } else if (seg.type === "downhill") {
              obstacleMult *= r.mode === "wheel" ? 1.32 : r.mode === "chaos" ? 1.04 : 0.84;
            }
            break;
          }
        }
        if (r.honeySlowSec > 0) obstacleMult *= 0.28;
        const baseSpd = (r.isGhost && r.ghostTime)
          ? ((course.finishX - 110) / Math.max(8, r.ghostTime))
          : (course.rivalSpeed * modeMult * r.paceBias);
        // 🔥 V19 Tight Pack-Racing Rubber-Banding (keeps AI rivals visibly fighting right beside you; Ghost stays 100% pure!)
        let packMult = 1.0;
        const pCfg = RIVAL_CONFIG.packRacing;
        if (!r.isGhost && pCfg && pCfg.enabled && chassis.position.x < course.finishX * pCfg.disableFinalPct) {
          const gapBehind = chassis.position.x - r.x; // >0 means rival is behind player
          if (gapBehind > pCfg.catchUpGapPx) {
            const extra = Math.min(1, (gapBehind - pCfg.catchUpGapPx) / 340);
            packMult = 1.0 + extra * (pCfg.maxCatchUpMult - 1.0);
          } else if (gapBehind < -pCfg.easeAheadGapPx) {
            const extra = Math.min(1, (-gapBehind - pCfg.easeAheadGapPx) / 340);
            packMult = 1.0 - extra * (1.0 - pCfg.minEaseMult);
          }
        }
        const rivalSpd = r.stunSec > 0 ? 0 : baseSpd * obstacleMult * packMult;
        r.x = Math.min(course.finishX + 40, r.x + rivalSpd * effDt);
        if (r.finishTime === null && r.x >= course.finishX) {
          r.finishTime = elapsedSec;
        }
        r.phase += effDt;
        if (r.stunSec <= 0) {
          r.angle += (r.mode === "wheel" ? 7.8 : r.mode === "chaos" ? 6.2 : 4.2) * (r.honeySlowSec > 0 ? 0.28 : 1) * effDt;
        }

        // Mode-distinct motion (ONLY spring bounces, matching player rules!)
        let hopY = 0;
        if (r.mode === "spring") {
          hopY = Math.abs(Math.sin(r.phase * 4.8)) * 42;
        } else if (r.mode === "legs") {
          hopY = Math.abs(Math.sin(r.phase * 8.5)) * 4;
        } else if (r.mode === "chaos") {
          hopY = Math.abs(Math.sin(r.phase * 6.0)) * 3;
        }
        r.y = sampleTerrainY(r.x) - 44 + r.yLaneOffset - hopY;
        if (!leadRival || r.x > leadRival.x) leadRival = r;
      }
      if (leadRival) {
        rivalState = leadRival;
        rivalCharId = leadRival.id;
      }
    }

    // ③ Behind-the-player Chase Storm Cloud (Course 1 segmented tension — kid-safe, NEVER game over!)
    if (raceStarted && !raceFinished && chaseCloud.active) {
      const dist = chassis.position.x - chaseCloud.x;
      if (elapsedSec >= CHASE_CLOUD_CONFIG.graceSec) {
        chaseCloud.surging = segmentLingerSec >= CHASE_CLOUD_CONFIG.lingerTriggerSec;
        const spd = chaseCloud.surging
          ? CHASE_CLOUD_CONFIG.lingerSurgeSpeedPxSec
          : CHASE_CLOUD_CONFIG.baseSpeedPxSec;
        chaseCloud.x += spd * effDt;
        // Keep cloud within maxBehindPx so player always feels gentle visual pressure from behind
        const minCloudX = chassis.position.x - CHASE_CLOUD_CONFIG.maxBehindPx;
        if (chaseCloud.x < minCloudX) chaseCloud.x = minCloudX;
      } else {
        chaseCloud.surging = false;
        chaseCloud.x = Math.max(chaseCloud.x, chassis.position.x - CHASE_CLOUD_CONFIG.startOffsetX);
      }
      const targetCloudY = sampleTerrainY(Math.max(40, chaseCloud.x)) - 76 + Math.sin(elapsedSec * 4.2) * 8;
      chaseCloud.y += (targetCloudY - chaseCloud.y) * 0.12;

      const invincible = (activeItemType === "jumbo" || activeItemType === "rocket") && activeItemSec > 0;
      if (!invincible && chaseCloud.hitCooldownSec <= 0 && (chassis.position.x - chaseCloud.x) <= CHASE_CLOUD_CONFIG.catchDistancePx) {
        chaseCloud.hitCount += 1;
        chaseCloud.slowSec = CHASE_CLOUD_CONFIG.slowSec;
        chaseCloud.hitCooldownSec = CHASE_CLOUD_CONFIG.hitCooldownSec;
        // Gentle kid-safe push-back (zero-explosion reset, clamped away from cliff chasms!)
        let pushX = Math.max(85, chassis.position.x - CHASE_CLOUD_CONFIG.pushBackPx);
        for (const cg of (courseItems.cliffGaps || [])) {
          if (pushX > cg.left - 24 && pushX < cg.right + 24) pushX = Math.max(85, cg.left - 44);
        }
        safeTeleportPlayer(pushX, null, 0.2, -1.0);
        const pushY = chassis.position.y;
        // Retreat cloud after booping so player has room to recover cleanly!
        chaseCloud.x = pushX - CHASE_CLOUD_CONFIG.retreatAfterHitPx;
        segmentLingerSec = 0;
        sfxThunder();
        shakeTime = 0.24;
        spawnParticles(pushX, pushY, "#a855f7", 20);
        spawnParticles(pushX, pushY - 12, "#fde047", 12);
        showSpeech(lang === "vi" ? "🌩️ Bị mây đen đuổi kịp rồi!!" : "🌩️ 먹구름에 잡혔다! 얼른 가자!", 2.0);
      }

      // Update ultra-concise live Segment HUD pill (zero sky clutter!)
      if (segmentHud) {
        if (activeSegment) {
          const cloudClose = (chassis.position.x - chaseCloud.x) < 155;
          segmentHud.hidden = false;
          segmentHud.classList.toggle("is-gap", activeSegment.type === "gap" && !cloudClose);
          segmentHud.classList.toggle("is-downhill", activeSegment.type === "downhill" && !cloudClose);
          segmentHud.classList.toggle("is-danger", cloudClose);
          if (cloudClose) {
            segmentHud.textContent = lang === "vi" ? "🌩️ Mây sát nút!" : "🌩️ 먹구름 코앞!";
          } else if (activeSegment.type === "uphill") {
            segmentHud.textContent = lang === "vi" ? "🪜 Lên dốc · Chân dài" : "🪜 오르막 · 긴다리/6발";
          } else if (activeSegment.type === "water") {
            segmentHud.textContent = lang === "vi" ? "🌊 Sông · 6 chân bơi!" : "🌊 물길 · 6발/긴다리!";
          } else if (activeSegment.type === "gap") {
            segmentHud.textContent = lang === "vi" ? "🕳️ Vực · Lò xo!" : "🕳️ 절벽 · 스프링!";
          } else {
            segmentHud.textContent = lang === "vi" ? "🎢 Xuống dốc · Bánh xe" : "🎢 내리막 · 바퀴 질주!";
          }
        } else {
          segmentHud.hidden = true;
        }
      }
    } else if (segmentHud) {
      segmentHud.hidden = true;
    }

    // Particles & camera shake
    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const p = particles[i];
      p.life -= dtSec;
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.14;
      if (p.life <= 0) particles.splice(i, 1);
    }
    if (shakeTime > 0) shakeTime = Math.max(0, shakeTime - dtSec);

    // Smooth Cinema Camera Zoom & Tracking (widened Y range for real 220px uphill / 240px downhill elevation!)
    syncStageCanvasSize();
    const targetZoom = getTargetCameraZoom();
    currentZoom += (targetZoom - currentZoom) * CAMERA_CONFIG.zoomLerp;
    const viewWorldW = stageW / currentZoom;
    const viewWorldH = stageH / currentZoom;
    const anchorYRatio = stageH > stageW * 1.15 ? CAMERA_CONFIG.portraitAnchorYRatio : CAMERA_CONFIG.playerAnchorYRatio;
    const targetCamX = Math.max(-20, chassis.position.x - viewWorldW * CAMERA_CONFIG.playerAnchorXRatio);
    const targetCamY = Math.max(-360, Math.min(180, chassis.position.y - viewWorldH * anchorYRatio));
    camX += (targetCamX - camX) * 0.16;
    camY += (targetCamY - camY) * 0.22;

    // Update 4-Dragon HUD progress bar, Live 1st~4th Standings Bar, Overtake Drama & Final Spurt!
    const pPct = Math.max(3, Math.min(97, (chassis.position.x / course.finishX) * 100));
    progressFill.style.width = `${pPct}%`;
    minimapPlayer.style.left = `${pPct}%`;
    rivals.forEach((r, i) => {
      if (minimapRivals[i]) {
        const rPct = Math.max(3, Math.min(97, (r.x / course.finishX) * 100));
        minimapRivals[i].style.left = `${rPct}%`;
      }
    });
    timerVal.textContent = `${elapsedSec.toFixed(1)}s`;

    if (raceStarted && !raceFinished) {
      const standings = updateStandingsBar();
      const leaderX = standings[0] ? standings[0].x : chassis.position.x;
      const secondX = standings[1] ? standings[1].x : chassis.position.x;
      const gapPx = playerRank === 1 ? (chassis.position.x - secondX) : (chassis.position.x - leaderX);
      const gapMeters = Math.round(gapPx / 28);
      isBehind = playerRank > 1;
      finalSpurtActive = Math.max(chassis.position.x, leaderX) >= course.finishX * 0.78;

      // ③ 4-Dragon Overtake / Overtaken 1s Comic Cut-In + Rank Pop Drama!
      if (overtakeCutin.timer > 0) {
        overtakeCutin.timer = Math.max(0, overtakeCutin.timer - dtSec);
        if (overtakeCutin.timer <= 0 && overtakeCutinEl) overtakeCutinEl.hidden = true;
      }
      if (elapsedSec > 0.9 && playerRank !== prevPlayerRank) {
        // Find the rival closest to player right at the overtake moment for personalized callout!
        let nearestRival = null;
        let nearestD = Infinity;
        for (const r of rivals) {
          const d = Math.abs(r.x - chassis.position.x);
          if (d < nearestD) { nearestD = d; nearestRival = r; }
        }
        if (playerRank > prevPlayerRank) {
          sfxOvertaken();
          triggerOvertakeCutin(false, nearestRival ? nearestRival.id : null);
        } else {
          sfxOvertake();
          triggerOvertakeCutin(true, nearestRival ? nearestRival.id : null);
          spawnParticles(chassis.position.x, chassis.position.y - 22, "#fde047", 20);
        }
        prevPlayerRank = playerRank;
      }

      // ① Compute Left/Right Proximity Edge Radar (only when rival is near/off screen edge so never covers side-by-side characters!)
      let closestBehind = null;
      let behindDist = Infinity;
      let closestAhead = null;
      let aheadDist = Infinity;
      const px = chassis.position.x;
      const minEdgeBehindPx = Math.max(72, (stageW / Math.max(0.75, currentZoom)) * 0.24);
      const minEdgeAheadPx = Math.max(120, (stageW / Math.max(0.75, currentZoom)) * 0.56);
      for (const r of rivals) {
        const diff = px - r.x; // >0 means rival is behind player
        if (diff >= minEdgeBehindPx && diff <= HUD_IMPACT_CONFIG.rivalBehindAlertPx && diff < behindDist) {
          behindDist = diff;
          closestBehind = { id: r.id, distPx: Math.round(diff), meters: Math.max(1, Math.round(diff / 28)), danger: diff <= HUD_IMPACT_CONFIG.rivalBehindDangerPx };
        } else if (diff <= -minEdgeAheadPx && -diff <= HUD_IMPACT_CONFIG.rivalAheadTargetPx && -diff < aheadDist) {
          aheadDist = -diff;
          closestAhead = { id: r.id, distPx: Math.round(-diff), meters: Math.max(1, Math.round(-diff / 28)) };
        }
      }
      const cDist = chaseCloud.active ? Math.round(px - chaseCloud.x) : null;
      edgeRadarState = {
        behindRival: closestBehind,
        aheadRival: closestAhead,
        cloudDistPx: (cDist !== null && cDist > 24 && cDist <= HUD_IMPACT_CONFIG.cloudAlertPx) ? cDist : null,
      };

      // ④ Compute Upcoming Segment / Cliff Telegraph + Live Draw Pad Pulse + Speed Lines!
      activeTelegraph = null;
      for (const cg of (courseItems.cliffGaps || [])) {
        const toLip = cg.left - px;
        if (toLip >= HUD_IMPACT_CONFIG.cliffTelegraphEndPx && toLip <= HUD_IMPACT_CONFIG.cliffTelegraphStartPx && currentMode !== "spring") {
          activeTelegraph = {
            type: "gap",
            preset: "zigzag",
            text: lang === "vi" ? "⚠️ Sắp tới vực! Vẽ Z (hoặc bấm ⚡)" : "⚠️ 곧 절벽! Z 그려! (또는 탭⚡)",
          };
          break;
        }
      }
      if (!activeTelegraph && activeSegment && activeSegment.type === "water" && currentMode !== "legs") {
        activeTelegraph = {
          type: "water",
          preset: "spider",
          text: lang === "vi" ? "🌊 Tới sông! Bấm 🕷️ 6 chân bơi!" : "🌊 물길! 6발(🕷️) / 긴다리 그려!",
        };
      }
      if (!activeTelegraph && activeSegment && activeSegment.type === "downhill" && currentMode !== "wheel") {
        activeTelegraph = {
          type: "downhill",
          preset: "wheel",
          text: lang === "vi" ? "🎢 Xuống dốc! Vẽ O (hoặc bấm ⭕)" : "🎢 내리막! O 그려! (또는 탭⭕)",
        };
      }
      if (
        !activeTelegraph &&
        activeSegment &&
        activeSegment.type === "uphill" &&
        currentMode !== "legs" &&
        cDist !== null &&
        cDist <= HUD_IMPACT_CONFIG.uphillCloudTelegraphPx
      ) {
        activeTelegraph = {
          type: "uphill",
          preset: "hook",
          text: lang === "vi" ? "🌩️ Mây sát nút! Vẽ chân dài!" : "🌩️ 먹구름! 긴 다리 그려!",
        };
      }
      if (telegraphBannerEl) {
        if (activeTelegraph && !isDrawing) {
          telegraphBannerEl.textContent = activeTelegraph.text;
          telegraphBannerEl.hidden = false;
        } else {
          telegraphBannerEl.hidden = true;
        }
      }
      const padBoxEl = document.querySelector(".draw-pad-box");
      if (padBoxEl) {
        padBoxEl.classList.toggle("is-telegraph", Boolean(activeTelegraph && !isDrawing));
      }
      if (btnSwapLeg) {
        btnSwapLeg.classList.toggle("is-urgent", Boolean(activeTelegraph && !isDrawing));
      }
      speedLinesActive = Boolean(
        turboActiveSec > 0 ||
        (activeItemType === "rocket" && activeItemSec > 0) ||
        (activeItemType === "jumbo" && activeItemSec > 0) ||
        chassis.velocity.x >= HUD_IMPACT_CONFIG.speedLineMinVx
      );

      // Dramatic subtle heartbeat when trailing in the final 35%!
      if (isBehind && Math.max(chassis.position.x, leaderX) >= course.finishX * 0.65) {
        heartbeatTimer -= dtSec;
        if (heartbeatTimer <= 0) {
          heartbeatTimer = finalSpurtActive ? 0.55 : 0.82;
          sfxHeartbeat();
        }
      } else {
        heartbeatTimer = 0.2;
      }

      if (rankHud && rankBadge && rankGap) {
        rankHud.hidden = false;
        rankHud.classList.toggle("is-behind", isBehind && turboActiveSec <= 0);
        rankHud.classList.toggle("is-turbo", turboActiveSec > 0);
        rankHud.classList.toggle("rank-1", playerRank === 1);
        rankHud.classList.toggle("rank-2", playerRank === 2);
        rankHud.classList.toggle("rank-3", playerRank === 3);
        rankHud.classList.toggle("rank-4", playerRank >= 4);
        if (turboActiveSec > 0) {
          rankBadge.textContent = lang === "vi" ? `🔥 TĂNG TỐC (#${playerRank})` : `🔥 터보! (${playerRank}등)`;
        } else if (playerRank === 1) {
          rankBadge.textContent = lang === "vi" ? "🥇 Hạng 1!" : "🥇 1등!";
        } else if (playerRank === 2) {
          rankBadge.textContent = lang === "vi" ? "🥈 Hạng 2!" : "🥈 2등 추격!";
        } else if (playerRank === 3) {
          rankBadge.textContent = lang === "vi" ? "🥉 Hạng 3!" : "🥉 3등 분발!";
        } else {
          rankBadge.textContent = lang === "vi" ? "😱 Hạng 4!" : "😱 4등 역전각!";
        }
        rankGap.textContent = gapMeters >= 0 ? `+${gapMeters}m` : `${gapMeters}m`;
      }
      if (tensionVignette) {
        const showTension = (isBehind && gapPx < -32) || finalSpurtActive;
        tensionVignette.hidden = !showTension;
        tensionVignette.classList.toggle("is-spurt", finalSpurtActive || playerRank === 4);
      }
      if (spurtBadge) {
        spurtBadge.hidden = !finalSpurtActive;
      }
      updateTurboUI();
    } else if (raceFinished) {
      if (tensionVignette) tensionVignette.hidden = true;
      if (spurtBadge) spurtBadge.hidden = true;
      if (rankHud) rankHud.hidden = true;
      if (overtakeCutinEl) overtakeCutinEl.hidden = true;
      if (telegraphBannerEl) telegraphBannerEl.hidden = true;
      const finPadBox = document.querySelector(".draw-pad-box");
      if (finPadBox) finPadBox.classList.remove("is-telegraph");
      if (btnSwapLeg) btnSwapLeg.classList.remove("is-urgent");
      speedLinesActive = false;
    }

    // Update 1st-place fireworks & tumbling rainbow confetti shower!
    if (raceFinished) {
      winCeremonySec += dtSec;
      if (winFlashAlpha > 0) winFlashAlpha = Math.max(0, winFlashAlpha - dtSec * 2.4);

      if (playerWon) {
        winFireworkTimer -= dtSec;
        if (winFireworkTimer <= 0) {
          winFireworkTimer = winOverlayShown ? 0.72 : 0.36;
          spawnWinFirework(
            Math.min(80, stageW * 0.15) + Math.random() * Math.max(120, stageW - 160),
            48 + Math.random() * Math.min(180, stageH * 0.38)
          );
          if (winOverlayShown && Math.random() < 0.55) sfxFirework(0);
        }
        // Keep joyful gentle victory hops on the podium!
        if (!winOverlayShown && chassis.position.y > sampleTerrainY(chassis.position.x) - 92 && Math.sin(winCeremonySec * 14) > 0.92) {
          Body.setVelocity(chassis, { x: chassis.velocity.x * 0.85, y: -4.2 });
        }
        if (!winOverlayShown && winCeremonySec >= 1.35) {
          winOverlayShown = true;
          finishOverlay.hidden = false;
        }
      } else if (!winOverlayShown && winCeremonySec >= 0.35) {
        winOverlayShown = true;
        finishOverlay.hidden = false;
      }

      // Advance screen-space confetti & firework sparks
      for (let i = winConfetti.length - 1; i >= 0; i -= 1) {
        const c = winConfetti[i];
        c.life -= dtSec;
        c.x += c.vx * dtSec * 60;
        c.y += c.vy * dtSec * 60;
        c.vy += c.g * dtSec * 60;
        c.vx *= c.drag;
        c.rot += c.vrot * dtSec * 60;
        if (c.life <= 0 || c.y > stageH + 30) {
          winConfetti.splice(i, 1);
        }
      }
    }

    // Check Finish Line!
    if (raceStarted && !raceFinished && chassis.position.x >= course.finishX) {
      finishRace();
    }
  }

  function spawnWinFirework(sx, sy) {
    winFireworkCount += 1;
    const palettes = [
      ["#fde047", "#f59e0b", "#ffffff", "#fb7185"],
      ["#38bdf8", "#a855f7", "#fde047", "#ffffff"],
      ["#34d399", "#fbbf24", "#ec4899", "#ffffff"],
    ];
    const pal = palettes[winFireworkCount % palettes.length];
    const count = 34;
    for (let i = 0; i < count; i += 1) {
      const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.16;
      const spd = 1.8 + Math.random() * 4.4;
      winConfetti.push({
        kind: i % 5 === 0 ? "star" : "spark",
        x: sx,
        y: sy,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 0.6,
        g: 0.065,
        drag: 0.965,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.25,
        size: i % 5 === 0 ? 7.5 : 3.2 + Math.random() * 2.5,
        color: pal[i % pal.length],
        life: 0.95 + Math.random() * 0.65,
        maxLife: 1.6,
      });
    }
  }

  function spawnWinConfettiShower(count = 75) {
    const colors = ["#fde047", "#ec4899", "#38bdf8", "#34d399", "#f97316", "#a855f7", "#fb7185"];
    for (let i = 0; i < count; i += 1) {
      winConfetti.push({
        kind: i % 6 === 0 ? "star" : "ribbon",
        x: Math.random() * stageW,
        y: -15 - Math.random() * 140,
        vx: (Math.random() - 0.5) * 2.4,
        vy: 1.4 + Math.random() * 2.6,
        g: 0.032,
        drag: 0.992,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.22,
        size: 5 + Math.random() * 5,
        color: colors[i % colors.length],
        life: 2.8 + Math.random() * 1.8,
        maxLife: 4.6,
      });
    }
  }

  function renderWinConfetti(ctx) {
    for (const c of winConfetti) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, c.life / Math.min(0.6, c.maxLife)));
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.fillStyle = c.color;
      if (c.kind === "ribbon") {
        ctx.fillRect(-c.size, -c.size * 0.45, c.size * 2, c.size * 0.9);
      } else if (c.kind === "star") {
        ctx.beginPath();
        for (let k = 0; k < 10; k += 1) {
          const rad = k % 2 === 0 ? c.size : c.size * 0.44;
          const a = -Math.PI / 2 + (k * Math.PI) / 5;
          if (k === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
          else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, c.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function sampleTerrainY(x) {
    // Keep cliff chasm surface reference aligned to lip height for scenery/rivals/cloud
    for (const cg of (courseItems.cliffGaps || [])) {
      if (x > cg.left && x < cg.right) return cg.lipY;
    }
    let bestY = COURSES[courseIdx] ? (COURSES[courseIdx].floorY || 320) : 300;
    for (const v of staticVisuals) {
      if (v.type === "slope" && x >= v.x1 && x <= v.x2) {
        const t = (x - v.x1) / Math.max(1, v.x2 - v.x1);
        bestY = v.y1 + (v.y2 - v.y1) * t;
      } else if (v.type === "box" && Math.abs(x - v.x) <= v.w / 2) {
        bestY = Math.min(bestY, v.y - v.h / 2);
      }
    }
    return bestY;
  }

  function finishRace() {
    raceFinished = true;
    playerFinishTime = elapsedSec;
    winCeremonySec = 0;
    winOverlayShown = false;
    winFireworkTimer = 0.05;
    winFireworkCount = 0;
    winConfetti = [];
    slowmoBadge.hidden = true;
    if (modeBanner) modeBanner.hidden = true;
    const finalStandings = updateStandingsBar();
    playerWon = playerRank === 1;
    const finalTime = Number(elapsedSec.toFixed(1));
    const isNewBest = saveBest(courseIdx, finalTime);

    finishOverlay.classList.toggle("is-win", playerWon);
    finishOverlay.classList.toggle("is-lose", !playerWon);

    if (playerWon) {
      winStreak += 1;
      winFlashAlpha = 0.85;
      shakeTime = 0.34;
      spawnParticles(chassis.position.x, chassis.position.y - 24, "#fde047", 55);
      spawnWinConfettiShower(95);
      spawnWinFirework(stageW * 0.25, 95);
      spawnWinFirework(stageW * 0.75, 85);
      sfxWin();
    } else {
      winStreak = 0;
      spawnParticles(chassis.position.x, chassis.position.y - 20, "#94a3b8", 20);
      sfxLose();
    }

    if (winStreakPill) {
      if (playerWon && winStreak >= 2) {
        winStreakPill.textContent = lang === "vi"
          ? `🔥 Chuỗi ${winStreak} lần vô địch!!`
          : lang === "ko"
            ? `🔥 ${winStreak}연승 대폭발!!`
            : `🔥 ${winStreak}연승!! · Chuỗi ${winStreak} thắng!!`;
        winStreakPill.hidden = false;
      } else {
        winStreakPill.hidden = true;
      }
    }

    const rankBadges = {
      1: tr("winBadge"),
      2: lang === "vi" ? "🥈 Hạng 2! Suýt nữa nhất!" : lang === "ko" ? "🥈 아깝다 2등! 다음엔 1등!" : "🥈 2등 은메달! · Hạng 2!",
      3: lang === "vi" ? "🥉 Hạng 3! Cố thêm chút nhé!" : lang === "ko" ? "🥉 3등 동메달! 조금만 더!" : "🥉 3등 동메달! · Hạng 3!",
      4: lang === "vi" ? "💦 Hạng 4! Bấm tăng tốc phục thù!" : lang === "ko" ? "💦 4등! 터보로 복수하자!" : "💦 4등! · Hạng 4!",
    };
    document.getElementById("finish-badge").textContent = rankBadges[playerRank] || tr("loseBadge");
    lastLegTitle = evaluateLegTitle();
    if (finishLegTitleEl) {
      finishLegTitleEl.textContent = lang === "vi"
        ? `🏅 [${lastLegTitle.grade}] ${lastLegTitle.vi}`
        : lang === "ko"
          ? `🏅 [${lastLegTitle.grade}급] ${lastLegTitle.ko}`
          : `🏅 [${lastLegTitle.grade}급] ${lastLegTitle.ko}`;
    }
    document.getElementById("finish-char-img").src = CHARS[playerCharId].src;
    document.getElementById("finish-time").textContent = `${elapsedSec.toFixed(1)}s`;
    document.getElementById("finish-stars").textContent = String(starsCollected);
    const finishRankEl = document.getElementById("finish-rank");
    if (finishRankEl) finishRankEl.textContent = lang === "vi" ? `Hạng ${playerRank}` : `${playerRank}등`;
    if (finishStandingsEl) {
      const medals = ["🥇", "🥈", "🥉", "4위"];
      finishStandingsEl.innerHTML = finalStandings
        .map((st, idx) => `<span class="fs-chip${st.isMe ? " is-me" : ""}">${medals[idx]} ${st.name} ${st.modeIcon}</span>`)
        .join("");
    }
    document.getElementById("finish-record-note").textContent = isNewBest ? tr("newBest") : "";
    bestVal.textContent = `${getBest(courseIdx).toFixed(1)}s`;

    // Render snapshot of player's hilarious winning leg(s)!
    wctx.clearRect(0, 0, winLegCanvas.width, winLegCanvas.height);
    if (currentLegStrokes.length) {
      wctx.save();
      wctx.translate(winLegCanvas.width / 2, winLegCanvas.height / 2);
      wctx.scale(0.62, 0.62);
      for (const s of legBStrokes) {
        drawLegPolyline(wctx, s, legBSplitMode ? 0 : Math.PI, CHARS[playerCharId].color, "#271f3e", 10);
      }
      for (const s of legAStrokes) {
        drawLegPolyline(wctx, s, 0, CHARS[playerCharId].legColor, "#271f3e", 10);
      }
      wctx.fillStyle = "#fde047";
      wctx.beginPath();
      wctx.arc(0, 0, 7, 0, Math.PI * 2);
      wctx.fill();
      wctx.restore();
    }

    // Keep finishOverlay hidden during the brief celebratory fireworks moment; stepSimulation reveals it cleanly!
    finishOverlay.hidden = true;
    updatePadActionButtons();
  }

  // ===== RENDERING =====
  function drawLegPolyline(ctx, localPts, angle, strokeColor, outlineColor, width) {
    if (!localPts || localPts.length < 2) return;
    ctx.save();
    ctx.rotate(angle);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    // Outer dark cartoon outline
    ctx.strokeStyle = outlineColor;
    ctx.lineWidth = width + 4;
    ctx.beginPath();
    ctx.moveTo(localPts[0].x, localPts[0].y);
    for (let i = 1; i < localPts.length; i += 1) ctx.lineTo(localPts[i].x, localPts[i].y);
    ctx.stroke();
    // Inner bright pastel fill
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = width;
    ctx.stroke();
    ctx.restore();
  }

  function renderRichBackground(W, H, course, horizonY = H) {
    const nowSec = performance.now() * 0.001;
    const baseY = Math.max(H * 0.48, Math.min(H * 0.78, horizonY));
    const oceanTopY = Math.min(H - 60, Math.max(H * 0.56, baseY - 12));

    // 1) Radiant Voodoo / Nintendo Sky-World Multi-Stop Gradient
    const sky = rctx.createLinearGradient(0, 0, 0, oceanTopY + 30);
    if (course.id === "rainbow") {
      sky.addColorStop(0, "#38bdf8");
      sky.addColorStop(0.45, "#7dd3fc");
      sky.addColorStop(0.82, "#e0f2fe");
      sky.addColorStop(1, "#fef9c3");
    } else if (course.id === "donut") {
      sky.addColorStop(0, "#f472b6");
      sky.addColorStop(0.45, "#fbcfe8");
      sky.addColorStop(0.84, "#fef3c7");
      sky.addColorStop(1, "#fffbeb");
    } else {
      sky.addColorStop(0, "#4f46e5");
      sky.addColorStop(0.45, "#818cf8");
      sky.addColorStop(0.82, "#e0e7ff");
      sky.addColorStop(1, "#fde68a");
    }
    rctx.fillStyle = sky;
    rctx.fillRect(0, 0, W, H);

    rctx.save();
    // 2) Glowing Sun / Moon + Soft Rotating Volumetric Sunbeams
    const sunX = W - 78;
    const sunY = 66;
    const sunGlow = rctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 130);
    sunGlow.addColorStop(0, "rgba(254, 249, 195, 0.92)");
    sunGlow.addColorStop(0.35, "rgba(254, 240, 138, 0.38)");
    sunGlow.addColorStop(1, "rgba(254, 240, 138, 0)");
    rctx.fillStyle = sunGlow;
    rctx.beginPath();
    rctx.arc(sunX, sunY, 130, 0, Math.PI * 2);
    rctx.fill();

    if (course.id !== "legend") {
      rctx.save();
      rctx.translate(sunX, sunY);
      rctx.rotate(nowSec * 0.12);
      rctx.fillStyle = "rgba(255, 255, 255, 0.14)";
      for (let i = 0; i < 8; i += 1) {
        rctx.rotate(Math.PI / 4);
        rctx.beginPath();
        rctx.moveTo(0, 0);
        rctx.lineTo(-14, -155);
        rctx.lineTo(14, -155);
        rctx.closePath();
        rctx.fill();
      }
      rctx.restore();
      rctx.fillStyle = "#fef08a";
      rctx.beginPath();
      rctx.arc(sunX, sunY, 24, 0, Math.PI * 2);
      rctx.fill();
      rctx.fillStyle = "#ffffff";
      rctx.globalAlpha = 0.65;
      rctx.beginPath();
      rctx.arc(sunX - 5, sunY - 5, 11, 0, Math.PI * 2);
      rctx.fill();
      rctx.globalAlpha = 1;
    } else {
      // Royal Crescent Moon + Twinkling Stars
      rctx.fillStyle = "#fef08a";
      rctx.beginPath(); rctx.arc(sunX, sunY, 24, 0, Math.PI * 2); rctx.fill();
      rctx.fillStyle = "#4f46e5";
      rctx.beginPath(); rctx.arc(sunX + 9, sunY - 6, 20, 0, Math.PI * 2); rctx.fill();
      const starCount = Math.max(24, Math.ceil(W / 28));
      for (let i = 0; i < starCount; i += 1) {
        const sx = ((i * 89 - camX * 0.04) % (W + 40) + (W + 40)) % (W + 40) - 10;
        const sy = 18 + ((i * 53) % Math.max(120, Math.round(oceanTopY * 0.52)));
        const tw = 0.35 + 0.65 * Math.abs(Math.sin(nowSec * 2.2 + i));
        rctx.fillStyle = `rgba(254, 249, 195, ${tw.toFixed(2)})`;
        rctx.beginPath(); rctx.arc(sx, sy, 1.5 + (i % 3) * 0.8, 0, Math.PI * 2); rctx.fill();
      }
    }

    // Soft pastel rainbow arch on Rainbow Sky-World
    if (course.id === "rainbow") {
      const rbX = ((260 - camX * 0.04) % (W + 480) + (W + 480)) % (W + 480) - 180;
      const rbColors = ["#fda4af", "#fdba74", "#fde047", "#86efac", "#7dd3fc", "#c4b5fd"];
      const rbRadius = Math.max(190, Math.min(310, oceanTopY * 0.72));
      rctx.save();
      rctx.globalAlpha = 0.34;
      rbColors.forEach((col, idx) => {
        rctx.strokeStyle = col;
        rctx.lineWidth = 9;
        rctx.beginPath();
        rctx.arc(rbX, oceanTopY + 12, rbRadius - idx * 9, Math.PI, 0);
        rctx.stroke();
      });
      rctx.restore();
    }

    // 3) Far Parallax (0.06x): Crisp Low-Poly 3D Faceted Snow-Capped Mountains (Lit & Shaded Halves!)
    const mtnSpan = W + 380;
    const mtnCount = Math.max(5, Math.ceil(mtnSpan / 220) + 1);
    const mtnLight = course.id === "rainbow" ? "#93c5fd" : course.id === "donut" ? "#f9a8d4" : "#a5b4fc";
    const mtnDark = course.id === "rainbow" ? "#60a5fa" : course.id === "donut" ? "#f472b6" : "#6366f1";
    const mtnSnow = course.id === "donut" ? "#fff1f2" : "#ffffff";
    for (let i = 0; i < mtnCount; i += 1) {
      const mx = ((i * 220 - camX * 0.06) % mtnSpan + mtnSpan) % mtnSpan - 120;
      const mh = 115 + (i % 3) * 42;
      const mw = 135 + (i % 2) * 38;
      const peakY = oceanTopY - mh;
      // Left sunlit facet
      rctx.fillStyle = mtnLight;
      rctx.beginPath();
      rctx.moveTo(mx - mw, oceanTopY + 6);
      rctx.lineTo(mx, peakY);
      rctx.lineTo(mx + mw * 0.12, oceanTopY + 6);
      rctx.closePath();
      rctx.fill();
      // Right shaded facet
      rctx.fillStyle = mtnDark;
      rctx.beginPath();
      rctx.moveTo(mx, peakY);
      rctx.lineTo(mx + mw, oceanTopY + 6);
      rctx.lineTo(mx + mw * 0.12, oceanTopY + 6);
      rctx.closePath();
      rctx.fill();
      // Crisp snow/frosting cap
      const capH = mh * 0.32;
      rctx.fillStyle = mtnSnow;
      rctx.beginPath();
      rctx.moveTo(mx, peakY);
      rctx.lineTo(mx - mw * 0.32, peakY + capH);
      rctx.lineTo(mx - mw * 0.10, peakY + capH * 0.78);
      rctx.lineTo(mx + mw * 0.06, peakY + capH * 1.05);
      rctx.lineTo(mx + mw * 0.32, peakY + capH);
      rctx.closePath();
      rctx.fill();
    }

    // 4) Floating 2.5D Sky-Islands with Hanging Waterfalls & Landmarks (0.11x parallax — iconic Scribble Rider depth!)
    const islStep = 440;
    const islCount = Math.max(2, Math.ceil((W + 460) / islStep));
    const islSpan = islCount * islStep;
    for (let i = 0; i < islCount; i += 1) {
      const ix = ((i * islStep + 140 - camX * 0.11) % islSpan + islSpan) % islSpan - 120;
      const iy = Math.max(92, oceanTopY - 122 - (i % 2) * 38) + Math.sin(nowSec * 1.1 + i * 2.1) * 5;
      // Faceted tapered underside rock
      rctx.fillStyle = course.id === "donut" ? "#d97706" : course.id === "legend" ? "#5b21b6" : "#b45309";
      rctx.beginPath();
      rctx.moveTo(ix - 42, iy);
      rctx.lineTo(ix + 42, iy);
      rctx.lineTo(ix + 14, iy + 36);
      rctx.lineTo(ix - 8, iy + 44);
      rctx.closePath();
      rctx.fill();
      rctx.fillStyle = course.id === "donut" ? "#f59e0b" : course.id === "legend" ? "#7c3aed" : "#d97706";
      rctx.beginPath();
      rctx.moveTo(ix - 42, iy);
      rctx.lineTo(ix + 2, iy);
      rctx.lineTo(ix - 8, iy + 44);
      rctx.closePath();
      rctx.fill();
      // Shimmering waterfall ribbon spilling off the floating island!
      if (i % 2 === 0) {
        const wfGrad = rctx.createLinearGradient(0, iy, 0, iy + 86);
        wfGrad.addColorStop(0, "rgba(125, 211, 252, 0.85)");
        wfGrad.addColorStop(1, "rgba(224, 242, 254, 0)");
        rctx.fillStyle = wfGrad;
        rctx.fillRect(ix + 12, iy + 2, 10, 84);
        rctx.fillStyle = "rgba(255,255,255,0.75)";
        const dropY = (nowSec * 42 + i * 23) % 60;
        rctx.fillRect(ix + 15, iy + 8 + dropY, 4, 12);
      }
      // Lush top turf
      rctx.fillStyle = course.id === "donut" ? "#f472b6" : course.id === "legend" ? "#a78bfa" : "#22c55e";
      rctx.beginPath();
      rctx.roundRect(ix - 46, iy - 10, 92, 14, 7);
      rctx.fill();
      // Mini sky-island landmark (castle tower / lollipop / crystal)
      if (course.id === "rainbow") {
        rctx.fillStyle = "#fef3c7";
        rctx.fillRect(ix - 10, iy - 34, 20, 26);
        rctx.fillStyle = "#ef4444";
        rctx.beginPath(); rctx.moveTo(ix - 14, iy - 34); rctx.lineTo(ix, iy - 52); rctx.lineTo(ix + 14, iy - 34); rctx.closePath(); rctx.fill();
        rctx.fillStyle = "#38bdf8";
        rctx.fillRect(ix - 3, iy - 26, 6, 8);
      } else if (course.id === "donut") {
        rctx.fillStyle = "#ffffff";
        rctx.fillRect(ix - 3, iy - 32, 6, 24);
        rctx.fillStyle = "#ec4899";
        rctx.beginPath(); rctx.arc(ix, iy - 38, 13, 0, Math.PI * 2); rctx.fill();
        rctx.strokeStyle = "#fde047";
        rctx.lineWidth = 2.5;
        rctx.beginPath(); rctx.arc(ix, iy - 38, 7, 0, Math.PI * 1.5); rctx.stroke();
      } else {
        rctx.fillStyle = "#fde047";
        rctx.beginPath(); rctx.moveTo(ix - 9, iy - 8); rctx.lineTo(ix, iy - 42); rctx.lineTo(ix + 9, iy - 8); rctx.closePath(); rctx.fill();
      }
    }

    // 5) Fluffy 3D-Shaded Cumulus Clouds + Colorful Hot-Air Balloons (0.16x parallax)
    const cloudSpan = W + 280;
    const cloudCount = Math.max(5, Math.ceil(cloudSpan / 220) + 1);
    for (let i = 0; i < cloudCount; i += 1) {
      const cx = ((i * 220 - camX * 0.16) % cloudSpan + cloudSpan) % cloudSpan - 100;
      const cy = 44 + (i % 3) * 34;
      // Soft cool underside shadow
      rctx.fillStyle = course.id === "donut" ? "rgba(244, 114, 182, 0.22)" : "rgba(56, 189, 248, 0.22)";
      rctx.beginPath();
      rctx.roundRect(cx - 22, cy + 2, 86, 18, 9);
      rctx.fill();
      // Bright sunlit top puffs
      rctx.fillStyle = "rgba(255, 255, 255, 0.94)";
      rctx.beginPath();
      rctx.arc(cx, cy + 4, 17, 0, Math.PI * 2);
      rctx.arc(cx + 21, cy - 6, 24, 0, Math.PI * 2);
      rctx.arc(cx + 45, cy + 2, 18, 0, Math.PI * 2);
      rctx.fill();
    }

    // Colorful striped Hot-Air Balloons
    const balloonCols = ["#f43f5e", "#f59e0b", "#0ea5e9", "#a855f7"];
    const bSpan = W + 300;
    const balloonCount = Math.max(3, Math.ceil(bSpan / 280));
    for (let i = 0; i < balloonCount; i += 1) {
      const bx = ((i * 280 + 75 - camX * 0.13) % bSpan + bSpan) % bSpan - 90;
      const by = 66 + (i % 2) * 38 + Math.sin(nowSec * 1.4 + i * 2) * 5;
      rctx.fillStyle = balloonCols[i % balloonCols.length];
      rctx.beginPath(); rctx.arc(bx, by, 15, 0, Math.PI * 2); rctx.fill();
      rctx.fillStyle = "rgba(255,255,255,0.45)";
      rctx.beginPath(); rctx.ellipse(bx - 3, by - 2, 5, 13, 0, 0, Math.PI * 2); rctx.fill();
      rctx.strokeStyle = "#78350f";
      rctx.lineWidth = 1.4;
      rctx.beginPath();
      rctx.moveTo(bx - 4, by + 14); rctx.lineTo(bx - 3, by + 22);
      rctx.moveTo(bx + 4, by + 14); rctx.lineTo(bx + 3, by + 22);
      rctx.stroke();
      rctx.fillStyle = "#b45309";
      rctx.fillRect(bx - 5, by + 21, 10, 6);
    }

    // 6) Sparkling Azure Ocean / Sky-Bay Horizon (so our 2.5D elevated track visibly hovers above water!)
    const oceanGrad = rctx.createLinearGradient(0, oceanTopY, 0, H);
    if (course.id === "rainbow") {
      oceanGrad.addColorStop(0, "#0ea5e9");
      oceanGrad.addColorStop(0.35, "#0284c7");
      oceanGrad.addColorStop(1, "#0369a1");
    } else if (course.id === "donut") {
      oceanGrad.addColorStop(0, "#fb7185");
      oceanGrad.addColorStop(0.4, "#f472b6");
      oceanGrad.addColorStop(1, "#be185d");
    } else {
      oceanGrad.addColorStop(0, "#4338ca");
      oceanGrad.addColorStop(0.45, "#312e81");
      oceanGrad.addColorStop(1, "#1e1b4b");
    }
    rctx.fillStyle = oceanGrad;
    rctx.fillRect(0, oceanTopY, W, H - oceanTopY);

    // Bright sunlit horizon shimmer line
    rctx.fillStyle = "rgba(255, 255, 255, 0.55)";
    rctx.fillRect(0, oceanTopY, W, 3);

    // Animated sparkling water wave glints
    const glintSpan = W + 160;
    for (let i = 0; i < 24; i += 1) {
      const gx = ((i * 78 + Math.sin(nowSec * 1.6 + i) * 14 - camX * (0.20 + (i % 3) * 0.08)) % glintSpan + glintSpan) % glintSpan - 60;
      const gy = oceanTopY + 14 + (i % 6) * Math.max(18, (H - oceanTopY - 24) / 6);
      const gw = 18 + (i % 4) * 11;
      const ga = 0.22 + 0.28 * Math.abs(Math.sin(nowSec * 2.5 + i * 1.3));
      rctx.fillStyle = `rgba(255, 255, 255, ${ga.toFixed(2)})`;
      rctx.beginPath();
      rctx.roundRect(gx, gy, gw, 3, 2);
      rctx.fill();
    }

    // Miniature pastel sailboats gliding gently on the horizon bay!
    const boatSpan = W + 340;
    for (let i = 0; i < 3; i += 1) {
      const sx = ((i * 290 + nowSec * 10 - camX * 0.22) % boatSpan + boatSpan) % boatSpan - 80;
      const sy = oceanTopY + 26 + (i % 2) * 28;
      rctx.fillStyle = "#ffffff";
      rctx.beginPath();
      rctx.moveTo(sx, sy - 16);
      rctx.lineTo(sx + 10, sy - 2);
      rctx.lineTo(sx, sy - 2);
      rctx.closePath();
      rctx.fill();
      rctx.fillStyle = i % 2 === 0 ? "#fb7185" : "#fbbf24";
      rctx.beginPath();
      rctx.moveTo(sx - 2, sy - 12);
      rctx.lineTo(sx - 9, sy - 2);
      rctx.lineTo(sx - 2, sy - 2);
      rctx.closePath();
      rctx.fill();
      rctx.fillStyle = "#1e293b";
      rctx.beginPath();
      rctx.moveTo(sx - 11, sy - 1);
      rctx.lineTo(sx + 12, sy - 1);
      rctx.lineTo(sx + 8, sy + 4);
      rctx.lineTo(sx - 8, sy + 4);
      rctx.closePath();
      rctx.fill();
    }

    // 7) Near Parallax (0.32x): Sunlit Emerald / Candy / Crystal Coastal Ridges behind the viaduct!
    const ridgeCol = course.id === "rainbow" ? "#22c55e" : course.id === "donut" ? "#f472b6" : "#6d28d9";
    const ridgeHi = course.id === "rainbow" ? "#4ade80" : course.id === "donut" ? "#fbcfe8" : "#8b5cf6";
    const ridgeSpan = W + 320;
    const ridgeCount = Math.max(5, Math.ceil(ridgeSpan / 240) + 1);
    for (let i = 0; i < ridgeCount; i += 1) {
      const rx = ((i * 240 - camX * 0.32) % ridgeSpan + ridgeSpan) % ridgeSpan - 120;
      const rw = 105 + (i % 2) * 28;
      const rh = 44 + (i % 3) * 16;
      rctx.fillStyle = ridgeCol;
      rctx.beginPath();
      rctx.ellipse(rx, oceanTopY + 8, rw, rh, 0, Math.PI, 0);
      rctx.fill();
      rctx.fillStyle = ridgeHi;
      rctx.beginPath();
      rctx.ellipse(rx - rw * 0.14, oceanTopY + 8, rw * 0.62, rh * 0.78, 0, Math.PI, 0);
      rctx.fill();
    }
    rctx.restore();
  }

  function renderBiomeGate(gate) {
    const gx = gate.x;
    const gy = gate.y;
    const col = gate.color || "#0ea5e9";
    const text = lang === "vi" ? (gate.labelVi || gate.labelKo) : gate.labelKo;
    rctx.save();
    // Back leg (2.5D depth)
    rctx.fillStyle = "rgba(15, 23, 42, 0.35)";
    rctx.fillRect(gx - 22, gy - 118, 9, 106);
    // Main shaded front arch pillar
    rctx.fillStyle = "#ffffff";
    rctx.strokeStyle = "#1e293b";
    rctx.lineWidth = 2.5;
    rctx.beginPath();
    rctx.roundRect(gx - 8, gy - 126, 14, 126, 4);
    rctx.fill();
    rctx.stroke();
    // Diagonal racing stripes on pillar
    rctx.fillStyle = col;
    for (let sy = gy - 114; sy < gy - 12; sy += 22) {
      rctx.fillRect(gx - 6, sy, 10, 9);
    }
    // Overhead glowing gantry signboard!
    rctx.font = "900 12px 'Pretendard', sans-serif";
    const labelW = Math.max(88, rctx.measureText(text).width + 24);
    rctx.fillStyle = "#0f172a";
    rctx.beginPath();
    rctx.roundRect(gx - labelW * 0.5 + 3, gy - 144, labelW, 28, 10);
    rctx.fill();
    rctx.fillStyle = col;
    rctx.strokeStyle = "#ffffff";
    rctx.lineWidth = 2.6;
    rctx.beginPath();
    rctx.roundRect(gx - labelW * 0.5, gy - 148, labelW, 28, 10);
    rctx.fill();
    rctx.stroke();
    rctx.fillStyle = "#ffffff";
    rctx.textAlign = "center";
    rctx.textBaseline = "middle";
    rctx.fillText(text, gx, gy - 134);
    rctx.restore();
  }

  function renderTrackScenery(course, viewWorldW = 540) {
    // 1) Crisp 2.5D Biome Transition Arch Gates (Scribble Rider style!)
    for (const gate of (courseItems.biomeGates || [])) {
      if (gate.x < camX - 160 || gate.x > camX + viewWorldW + 160) continue;
      renderBiomeGate(gate);
    }

    // 2) Clean compact distance mileposts behind the upper edge of the 2.5D road (no road-slicing poles!)
    for (let dist = 1000; dist < course.finishX - 280; dist += 1000) {
      if (dist < camX - 120 || dist > camX + viewWorldW + 120) continue;
      const sy = sampleTerrainY(dist) - 16;
      rctx.save();
      rctx.fillStyle = "#475569";
      rctx.fillRect(dist - 2.5, sy - 38, 5, 40);
      rctx.fillStyle = "#ffffff";
      rctx.strokeStyle = "#0ea5e9";
      rctx.lineWidth = 2.2;
      rctx.beginPath();
      rctx.roundRect(dist - 25, sy - 58, 50, 21, 7);
      rctx.fill();
      rctx.stroke();
      rctx.fillStyle = "#0f172a";
      rctx.font = "900 10.5px 'Pretendard', sans-serif";
      rctx.textAlign = "center";
      rctx.textBaseline = "middle";
      rctx.fillText(`${Math.round((dist / course.finishX) * 100)}% →`, dist, sy - 47.5);
      rctx.restore();
    }
  }

  function renderRace() {
    syncStageCanvasSize();
    const W = stageW;
    const H = stageH;
    const course = COURSES[courseIdx];

    rctx.setTransform(stageDpr, 0, 0, stageDpr, 0, 0);

    const activeZoom = currentZoom > 0 ? currentZoom : getTargetCameraZoom();
    const winZoomMult = (raceFinished && playerWon) ? (1 + Math.min(0.16, winCeremonySec * 0.22)) : 1;
    const totalZoom = activeZoom * winZoomMult;
    const refFloorY = chassis ? sampleTerrainY(chassis.position.x) : 300;
    const horizonY = (refFloorY - camY) * activeZoom + 20;

    const use3D = Boolean(window.KKORYONG_3D && window.KKORYONG_3D.isReady());
    if (use3D) {
      rctx.clearRect(0, 0, W, H);
      const modeColor3D = (MODE_CONFIG[currentMode] || MODE_CONFIG.chaos).color;
      const legFill3D = currentShapeKind === "star"
        ? "#eab308"
        : currentShapeKind === "square"
          ? "#ec4899"
          : (currentMode === "wheel" || currentMode === "spring")
            ? modeColor3D
            : CHARS[playerCharId].legColor;
      window.KKORYONG_3D.render({
        W,
        H,
        dpr: stageDpr,
        playerX: chassis ? chassis.position.x : 110,
        playerY: chassis ? chassis.position.y : 240,
        floorUnderPlayerY: refFloorY,
        hubOffsetY: currentHubOffsetY,
        chassisAngle: chassis ? chassis.angle : 0,
        playerCharId,
        charImages,
        rivals,
        presets: PRESETS,
        modeConfig: MODE_CONFIG,
        sampleTerrainY,
        legAStrokes,
        legBStrokes,
        currentMode,
        currentShapeKind,
        legColor: legFill3D,
        legBackColor: CHARS[playerCharId].color,
        legAAngle: legA ? legA.angle : 0,
        legBAngle: legB ? legB.angle : 0,
        legBPhaseOffset,
        springSquash,
        strainIntensity,
        isJumbo: activeItemType === "jumbo" && activeItemSec > 0,
        isRocket: activeItemType === "rocket" && activeItemSec > 0,
        raceStarted,
        raceFinished,
        playerWon,
        winCeremonySec,
        shakeTime,
        chaseCloud,
        particles,
      });

      // ===== RAZOR-SHARP 3D-PROJECTED 2D CHARACTER SPRITES (100% IMMUNE TO WEBGL TEXTURE/CORS/Z-CLIP!) =====
      const laneCfg = window.KKORYONG_3D.getLaneConfig
        ? window.KKORYONG_3D.getLaneConfig()
        : { playerZ: 2.15, rivalZs: [-3.55, -1.65, 0.20] };
      const pRenderX = chassis ? chassis.position.x : 110;
      const pRenderY = raceStarted ? (chassis ? chassis.position.y : 240) : (refFloorY - 46);
      const racersToDraw = [];
      rivals.forEach((r, idx) => {
        const rLaneZ = laneCfg.rivalZs[idx % laneCfg.rivalZs.length];
        const rFloorPx = sampleTerrainY(r.x);
        const rRenderY = raceStarted ? r.y : (rFloorPx - 46);
        racersToDraw.push({
          id: r.id,
          x: r.x,
          y: rRenderY,
          laneZ: rLaneZ,
          isPlayer: false,
          worldH: 3.10,
          offsetY: 0.22,
          angle: 0,
          scaleX: 1,
          scaleY: 1,
        });
      });
      const pJumbo = (activeItemType === "jumbo" && activeItemSec > 0) ? 1.35 : 1.0;
      const pSqX = (currentMode === "spring" && springSquash > 0.01) ? (1 + springSquash * 0.30) : 1.0;
      const pSqY = (currentMode === "spring" && springSquash > 0.01) ? (1 - springSquash * 0.30) : 1.0;
      racersToDraw.push({
        id: playerCharId,
        x: pRenderX,
        y: pRenderY,
        laneZ: laneCfg.playerZ,
        isPlayer: true,
        worldH: 3.55 * pJumbo,
        offsetY: 0.24,
        angle: chassis ? chassis.angle * 0.45 : 0,
        scaleX: pSqX,
        scaleY: pSqY,
      });
      // Back-to-front depth sort so front-lane hero always sits cleanly in front of back-lane rivals!
      racersToDraw.sort((a, b) => a.laneZ - b.laneZ);
      const wobbleT = performance.now() * 0.035;
      for (const rc of racersToDraw) {
        const proj = window.KKORYONG_3D.projectToScreen(rc.x, rc.y, W, H, rc.laneZ, rc.offsetY, rc.worldH);
        if (!proj || !proj.inView) continue;
        let cImg = charImages[rc.id];
        if (!cImg || !cImg.complete || !cImg.naturalWidth) {
          cImg = document.querySelector(`.char-btn[data-char="${rc.id}"] img`);
        }
        const sz = proj.pxSize;
        const wobX = (rc.isPlayer && strainIntensity > 0.05) ? Math.sin(wobbleT) * 3.5 * Math.min(1, strainIntensity) : 0;
        rctx.save();
        rctx.translate(proj.x + wobX, proj.y);
        if (rc.angle) rctx.rotate(rc.angle);
        rctx.scale(rc.scaleX, rc.scaleY);
        if (cImg && cImg.complete && cImg.naturalWidth > 0) {
          rctx.shadowColor = "rgba(255, 255, 255, 0.96)";
          rctx.shadowBlur = rc.isPlayer ? 6 : 4;
          rctx.drawImage(cImg, -sz * 0.5, -sz * 0.92, sz, sz);
          rctx.shadowBlur = 0;
          rctx.drawImage(cImg, -sz * 0.5, -sz * 0.92, sz, sz);
        } else {
          // Ultra-safe colored badge while image downloads on slow mobile network
          rctx.fillStyle = (CHARS[rc.id] && CHARS[rc.id].color) || "#10b981";
          rctx.strokeStyle = "#ffffff";
          rctx.lineWidth = 3;
          rctx.beginPath();
          rctx.arc(0, -sz * 0.45, sz * 0.34, 0, Math.PI * 2);
          rctx.fill();
          rctx.stroke();
        }
        rctx.restore();
      }

      // Projected 2D Comic Speech Bubble cleanly anchored right above 3D Kkoryong!
      const bubbleText3D = isStraining
        ? (lang === "vi" ? "Ư ư… cố lên!" : lang === "ko" ? "끙끙… 힘내라!" : "끙끙…! · Ư ư…!")
        : (speechBubble.timer > 0 ? speechBubble.text : "");
      if (bubbleText3D && chassis) {
        const proj = window.KKORYONG_3D.projectToScreen(pRenderX, pRenderY - 72, W, H, laneCfg.playerZ, 0.85, 3.2);
        if (proj) {
          rctx.save();
          rctx.font = "800 12px 'Pretendard', sans-serif";
          const tw = rctx.measureText(bubbleText3D).width + 22;
          const bx = Math.max(tw * 0.5 + 8, Math.min(W - tw * 0.5 - 8, proj.x));
          const by = Math.max(58, Math.min(H - 40, proj.y));
          rctx.fillStyle = isStraining ? "#fef2f2" : "rgba(255,255,255,0.96)";
          rctx.strokeStyle = isStraining ? "#ef4444" : "#ec4899";
          rctx.lineWidth = 2.2;
          rctx.beginPath();
          rctx.roundRect(bx - tw / 2, by - 16, tw, 28, 13);
          rctx.fill();
          rctx.stroke();
          rctx.fillStyle = isStraining ? "#b91c1c" : "#271f3e";
          rctx.textAlign = "center";
          rctx.textBaseline = "middle";
          rctx.fillText(bubbleText3D, bx, by - 2);
          rctx.restore();
        }
      }
    } else {
    // Lush 3-Theme Storybook Multi-Layer Parallax Background (2D fallback if WebGL unavailable)
    renderRichBackground(W, H, course, horizonY);

    // World camera transform (expanded Retina cinema zoom + 1st-place celebration zoom-in!)
    rctx.save();
    let sx = 0, sy = 0;
    if (shakeTime > 0) {
      sx = (Math.random() - 0.5) * 11;
      sy = (Math.random() - 0.5) * 11;
    }
    if (winZoomMult > 1.001) {
      rctx.translate(W / 2, H / 2);
      rctx.scale(winZoomMult, winZoomMult);
      rctx.translate(-W / 2, -H / 2);
    }
    rctx.scale(activeZoom, activeZoom);
    rctx.translate(-camX + sx / activeZoom, -camY + sy / activeZoom);

    // Trackside festival garlands, themed trees/candies/crystals & progress mileposts!
    renderTrackScenery(course, W / totalZoom);

    // Draw Grand 2.5D Checkered Sky-Podium Finish Arch + Snappable Red/Gold Finish Tape!
    const fx = course.finishX;
    const fy = sampleTerrainY(fx);
    rctx.save();
    // Back arch column (2.5D depth)
    rctx.fillStyle = "#475569";
    rctx.fillRect(fx - 26, fy - 168, 12, 152);
    // Front white-and-gold podium column
    rctx.fillStyle = "#ffffff";
    rctx.strokeStyle = "#1e293b";
    rctx.lineWidth = 2.6;
    rctx.fillRect(fx - 6, fy - 172, 14, 174);
    rctx.strokeRect(fx - 6, fy - 172, 14, 174);
    // Checkered Overhead Gantry
    rctx.fillStyle = "#1e293b";
    rctx.beginPath();
    rctx.roundRect(fx - 34, fy - 180, 96, 44, 8);
    rctx.fill();
    for (let r = 0; r < 3; r += 1) {
      for (let c = 0; c < 8; c += 1) {
        rctx.fillStyle = (r + c) % 2 === 0 ? "#111827" : "#ffffff";
        rctx.fillRect(fx - 28 + c * 10.5, fy - 174 + r * 11, 10.5, 11);
      }
    }
    rctx.strokeStyle = "#fbbf24";
    rctx.lineWidth = 3;
    rctx.beginPath();
    rctx.roundRect(fx - 34, fy - 180, 96, 44, 8);
    rctx.stroke();
    rctx.restore();
    // Finish ribbon tape that SNAPS cleanly as Kkoryong bursts across!
    rctx.save();
    rctx.strokeStyle = "#f43f5e";
    rctx.lineWidth = 7;
    rctx.lineCap = "round";
    if (!raceFinished) {
      rctx.beginPath();
      rctx.moveTo(fx, fy - 62);
      rctx.lineTo(fx, fy - 18);
      rctx.stroke();
      rctx.strokeStyle = "#fde047";
      rctx.lineWidth = 2.5;
      rctx.setLineDash([6, 6]);
      rctx.stroke();
    } else {
      const flutter = Math.sin(winCeremonySec * 16) * 8;
      const spread = Math.min(48, winCeremonySec * 70);
      rctx.beginPath();
      rctx.moveTo(fx, fy - 62);
      rctx.quadraticCurveTo(fx + spread * 0.5, fy - 56 + flutter, fx + spread, fy - 38 - flutter);
      rctx.moveTo(fx, fy - 18);
      rctx.quadraticCurveTo(fx - spread * 0.4, fy - 24 - flutter, fx - spread * 0.8, fy - 10 + flutter);
      rctx.stroke();
    }
    rctx.restore();

    // Draw True Scribble-Rider 2.5D Elevated Multi-Biome Sky-Track & Obstacles!
    const tWorldSec = performance.now() * 0.001;
    const BIOME_PALETTES = {
      asphalt:  { top: "#334155", topEdge: "#e2e8f0", slab: "#cbd5e1", slabDark: "#64748b", accent: "#0ea5e9", pillar: "#94a3b8", pillarDark: "#475569" },
      uphill:   { top: "#f59e0b", topEdge: "#fef08a", slab: "#d97706", slabDark: "#92400e", accent: "#fef3c7", pillar: "#b45309", pillarDark: "#78350f" },
      cliff:    { top: "#475569", topEdge: "#fde047", slab: "#334155", slabDark: "#0f172a", accent: "#facc15", pillar: "#475569", pillarDark: "#1e293b" },
      water:    { top: "#0ea5e9", topEdge: "#bae6fd", slab: "#0284c7", slabDark: "#0369a1", accent: "#7dd3fc", pillar: "#0369a1", pillarDark: "#0c4a6e" },
      downhill: { top: "#0284c7", topEdge: "#7dd3fc", slab: "#1d4ed8", slabDark: "#1e3a8a", accent: "#fde047", pillar: "#2563eb", pillarDark: "#1e3a8a" },
      donut:    { top: "#f472b6", topEdge: "#fbcfe8", slab: "#f59e0b", slabDark: "#b45309", accent: "#fef08a", pillar: "#fb7185", pillarDark: "#be185d" },
      legend:   { top: "#6d28d9", topEdge: "#fde047", slab: "#4c1d95", slabDark: "#2e1065", accent: "#fbbf24", pillar: "#5b21b6", pillarDark: "#2e1065" },
    };

    for (const v of staticVisuals) {
      if (v.type === "slope") {
        if (v.isPitFloor) continue; // Keep open cliff chasm visibly deep above the sparkling bay!
        if (v.x2 < camX - 240 || v.x1 > camX + W / totalZoom + 240) continue;
        const theme = v.theme || (course.id === "donut" ? "donut" : course.id === "legend" ? "legend" : "asphalt");
        const pal = BIOME_PALETTES[theme] || BIOME_PALETTES.asphalt;
        const topDepth = 18;   // 2.5D upward perspective top road deck!
        const slabH = 38;      // Crisp 3D elevated viaduct slab thickness!
        const pillarH = 420;

        // A) Architectural 3D Viaduct Support Pillars dropping cleanly into the ocean/valley below!
        const firstPillar = Math.ceil((v.x1 + 50) / 210) * 210;
        for (let px = firstPillar; px <= v.x2 - 45; px += 210) {
          const t = (px - v.x1) / Math.max(1, v.x2 - v.x1);
          const py = v.y1 + (v.y2 - v.y1) * t + slabH - 4;
          // Left sunlit column face
          rctx.fillStyle = pal.pillar;
          rctx.fillRect(px - 14, py, 16, pillarH);
          // Right shaded column face
          rctx.fillStyle = pal.pillarDark;
          rctx.fillRect(px + 2, py, 12, pillarH);
          // Architectural capital bracket under viaduct
          rctx.fillStyle = pal.slabDark;
          rctx.beginPath();
          rctx.moveTo(px - 24, py);
          rctx.lineTo(px + 24, py);
          rctx.lineTo(px + 14, py + 14);
          rctx.lineTo(px - 14, py + 14);
          rctx.closePath();
          rctx.fill();
        }

        // B) 2.5D Perspective Top Road Surface (angled slightly back/up for authentic 3D Scribble Rider depth!)
        rctx.save();
        rctx.fillStyle = pal.top;
        rctx.beginPath();
        rctx.moveTo(v.x1, v.y1 - topDepth);
        rctx.lineTo(v.x2, v.y2 - topDepth);
        rctx.lineTo(v.x2, v.y2 + 2);
        rctx.lineTo(v.x1, v.y1 + 2);
        rctx.closePath();
        rctx.fill();

        // Crisp back outer guardrail / kerb edge
        rctx.strokeStyle = pal.topEdge;
        rctx.lineWidth = 3.2;
        rctx.beginPath();
        rctx.moveTo(v.x1, v.y1 - topDepth + 1);
        rctx.lineTo(v.x2, v.y2 - topDepth + 1);
        rctx.stroke();

        // Biome-specific Top Road Markings!
        const segLen = Math.max(1, Math.hypot(v.x2 - v.x1, v.y2 - v.y1));
        const ux = (v.x2 - v.x1) / segLen;
        const uy = (v.y2 - v.y1) / segLen;
        if (theme === "asphalt" || theme === "legend") {
          // Crisp dashed racing centerline + Formula red/white kerb blocks!
          rctx.strokeStyle = theme === "legend" ? "#fde047" : "rgba(255, 255, 255, 0.88)";
          rctx.lineWidth = 3;
          rctx.setLineDash([18, 16]);
          rctx.beginPath();
          rctx.moveTo(v.x1, v.y1 - topDepth * 0.48);
          rctx.lineTo(v.x2, v.y2 - topDepth * 0.48);
          rctx.stroke();
          rctx.setLineDash([]);
        } else if (theme === "uphill") {
          // Ribbed wood/stone climbing cleats perpendicular to slope!
          rctx.strokeStyle = "rgba(120, 53, 15, 0.55)";
          rctx.lineWidth = 4;
          for (let d = 14; d < segLen - 8; d += 26) {
            const cx = v.x1 + ux * d;
            const cy = v.y1 + uy * d;
            rctx.beginPath();
            rctx.moveTo(cx, cy - topDepth + 3);
            rctx.lineTo(cx, cy);
            rctx.stroke();
          }
        } else if (theme === "cliff") {
          // Bold black/yellow takeoff hazard stripes!
          for (let d = 10; d < segLen - 12; d += 32) {
            const cx = v.x1 + ux * d;
            const cy = v.y1 + uy * d;
            rctx.fillStyle = (Math.floor(d / 32) % 2 === 0) ? "#facc15" : "#0f172a";
            rctx.beginPath();
            rctx.moveTo(cx, cy - topDepth + 2);
            rctx.lineTo(cx + ux * 16, cy + uy * 16 - topDepth + 2);
            rctx.lineTo(cx + ux * 10, cy + uy * 10);
            rctx.lineTo(cx - ux * 6, cy - uy * 6);
            rctx.closePath();
            rctx.fill();
          }
        } else if (theme === "downhill") {
          // Flowing animated glowing golden >>> BOOST CHEVRONS downhill!
          const shift = (tWorldSec * 90) % 44;
          rctx.strokeStyle = "#fde047";
          rctx.lineWidth = 3.2;
          rctx.lineCap = "round";
          rctx.lineJoin = "round";
          for (let d = shift; d < segLen - 16; d += 44) {
            const cx = v.x1 + ux * d;
            const cy = v.y1 + uy * d - topDepth * 0.5;
            rctx.beginPath();
            rctx.moveTo(cx - 6, cy - 5);
            rctx.lineTo(cx + 5, cy);
            rctx.lineTo(cx - 6, cy + 5);
            rctx.stroke();
          }
        } else if (theme === "donut") {
          // Festive rainbow sprinkles on strawberry icing top!
          const sprCols = ["#fef08a", "#38bdf8", "#4ade80", "#ffffff"];
          for (let d = 16; d < segLen - 12; d += 28) {
            const cx = v.x1 + ux * d;
            const cy = v.y1 + uy * d - 5 - ((Math.floor(d) % 3) * 4);
            rctx.fillStyle = sprCols[Math.floor(d / 28) % sprCols.length];
            rctx.fillRect(cx - 4, cy - 1.5, 8, 3);
          }
        } else if (theme === "water") {
          // Shimmering translucent Sky-Aquarium River Pool with floating lane buoys!
          const wGrad = rctx.createLinearGradient(0, v.y1 - topDepth - 10, 0, v.y1 + 12);
          wGrad.addColorStop(0, "rgba(125, 211, 252, 0.92)");
          wGrad.addColorStop(1, "rgba(2, 132, 199, 0.95)");
          rctx.fillStyle = wGrad;
          rctx.fillRect(v.x1, v.y1 - topDepth - 8, v.x2 - v.x1, topDepth + 12);
          // Floating red/white swimming lane buoys along back edge
          for (let bx = v.x1 + 24; bx < v.x2 - 18; bx += 42) {
            const bob = Math.sin(tWorldSec * 5 + bx * 0.08) * 2.5;
            rctx.fillStyle = (Math.floor(bx / 42) % 2 === 0) ? "#ef4444" : "#ffffff";
            rctx.beginPath();
            rctx.arc(bx, v.y1 - topDepth - 5 + bob, 5, 0, Math.PI * 2);
            rctx.fill();
          }
        }

        // C) 3D Shaded Front Viaduct Slab + Underside Lip Shadow!
        const slabGrad = rctx.createLinearGradient(0, v.y1, 0, v.y1 + slabH);
        slabGrad.addColorStop(0, pal.slab);
        slabGrad.addColorStop(1, pal.slabDark);
        rctx.fillStyle = slabGrad;
        rctx.beginPath();
        rctx.moveTo(v.x1, v.y1);
        rctx.lineTo(v.x2, v.y2);
        rctx.lineTo(v.x2, v.y2 + slabH);
        rctx.lineTo(v.x1, v.y1 + slabH);
        rctx.closePath();
        rctx.fill();

        // Crisp glowing top bevel highlight along front road lip
        rctx.strokeStyle = pal.topEdge;
        rctx.lineWidth = 3.5;
        rctx.beginPath();
        rctx.moveTo(v.x1, v.y1 + 1.5);
        rctx.lineTo(v.x2, v.y2 + 1.5);
        rctx.stroke();

        // Mid-slab architectural accent stripe
        rctx.strokeStyle = pal.accent;
        rctx.lineWidth = 4;
        rctx.beginPath();
        rctx.moveTo(v.x1, v.y1 + slabH * 0.48);
        rctx.lineTo(v.x2, v.y2 + slabH * 0.48);
        rctx.stroke();

        // Crisp dark underside rim for razor-sharp 3D floating silhouette against the ocean!
        rctx.strokeStyle = "rgba(15, 23, 42, 0.55)";
        rctx.lineWidth = 4;
        rctx.beginPath();
        rctx.moveTo(v.x1, v.y1 + slabH);
        rctx.lineTo(v.x2, v.y2 + slabH);
        rctx.stroke();
        rctx.restore();
      } else if (v.type === "bump") {
        rctx.fillStyle = course.groundTop;
        rctx.beginPath();
        rctx.arc(v.x, v.y, v.r, 0, Math.PI * 2);
        rctx.fill();
        rctx.strokeStyle = "#ffffff";
        rctx.lineWidth = 3;
        rctx.stroke();
      } else if (v.type === "box") {
        rctx.fillStyle = v.fill;
        rctx.strokeStyle = v.stroke;
        rctx.lineWidth = 2.5;
        rctx.fillRect(v.x - v.w / 2, v.y - v.h / 2, v.w, v.h);
        rctx.strokeRect(v.x - v.w / 2, v.y - v.h / 2, v.w, v.h);
      } else if (v.type === "ceiling") {
        rctx.fillStyle = "#fef08a";
        rctx.strokeStyle = "#f59e0b";
        rctx.lineWidth = 3;
        rctx.fillRect(v.x - v.w / 2, v.y - v.h / 2, v.w, v.h);
        rctx.strokeRect(v.x - v.w / 2, v.y - v.h / 2, v.w, v.h);
        // Warning diagonal stripes
        rctx.fillStyle = "rgba(239,68,68,0.28)";
        for (let bx = v.x - v.w / 2 + 12; bx < v.x + v.w / 2 - 12; bx += 28) {
          rctx.fillRect(bx, v.y - v.h / 2 + 4, 12, v.h - 8);
        }
      } else if (v.type === "trampoline") {
        rctx.fillStyle = "#10b981";
        rctx.strokeStyle = "#047857";
        rctx.lineWidth = 3;
        rctx.beginPath();
        rctx.roundRect(v.x - v.w / 2, v.y - v.h / 2, v.w, v.h, 8);
        rctx.fill();
        rctx.stroke();
        rctx.fillStyle = "#ffffff";
        rctx.font = "900 12px sans-serif";
        rctx.textAlign = "center";
        rctx.fillText("⬆ JUMP!", v.x, v.y + 4);
      } else if (v.type === "booster") {
        rctx.fillStyle = "#fbbf24";
        rctx.strokeStyle = "#d97706";
        rctx.lineWidth = 2.5;
        rctx.beginPath();
        rctx.roundRect(v.x - v.w / 2, v.y - v.h / 2, v.w, v.h, 6);
        rctx.fill();
        rctx.stroke();
        rctx.fillStyle = "#92400e";
        rctx.font = "900 11px sans-serif";
        rctx.textAlign = "center";
        rctx.fillText(">>> BOOST >>>", v.x, v.y + 4);
      } else if (v.type === "ice") {
        // Sparkling sky-blue ice slide
        rctx.fillStyle = "#bae6fd";
        rctx.strokeStyle = "#0284c7";
        rctx.lineWidth = 2.5;
        rctx.beginPath();
        rctx.roundRect(v.x - v.w / 2, v.y - v.h / 2, v.w, v.h, 7);
        rctx.fill();
        rctx.stroke();
        rctx.fillStyle = "rgba(255,255,255,0.75)";
        for (let ix = v.x - v.w / 2 + 18; ix < v.x + v.w / 2 - 14; ix += 34) {
          rctx.fillRect(ix, v.y - 3, 14, 4);
        }
        rctx.fillStyle = "#0369a1";
        rctx.font = "800 10px sans-serif";
        rctx.textAlign = "center";
        rctx.fillText("❄️ 미끄럼 · ICE", v.x, v.y - 12);
      } else if (v.type === "sticky") {
        // Gooey sweet honey/jam puddle
        rctx.fillStyle = "#f59e0b";
        rctx.strokeStyle = "#b45309";
        rctx.lineWidth = 2.5;
        rctx.beginPath();
        rctx.roundRect(v.x - v.w / 2, v.y - v.h / 2, v.w, v.h, 9);
        rctx.fill();
        rctx.stroke();
        const bub = Math.sin(performance.now() * 0.006) * 2;
        rctx.fillStyle = "#fde68a";
        for (let bx = v.x - v.w / 2 + 24; bx < v.x + v.w / 2 - 20; bx += 42) {
          rctx.beginPath();
          rctx.arc(bx, v.y - 5 + bub, 5, 0, Math.PI * 2);
          rctx.fill();
        }
        rctx.fillStyle = "#92400e";
        rctx.font = "800 10px sans-serif";
        rctx.textAlign = "center";
        rctx.fillText("🍯 끈끈이 · STICKY", v.x, v.y - 14);
      } else if (v.type === "gapCushion") {
        // Soft pastel jelly trampoline cushion at bottom of pit (kid-friendly!)
        rctx.fillStyle = "#c084fc";
        rctx.strokeStyle = "#7e22ce";
        rctx.lineWidth = 2.5;
        rctx.beginPath();
        rctx.roundRect(v.x - v.w / 2, v.y - v.h / 2, v.w, v.h, 10);
        rctx.fill();
        rctx.stroke();
        rctx.fillStyle = "#ffffff";
        rctx.font = "900 11px sans-serif";
        rctx.textAlign = "center";
        rctx.fillText("☁️ 퐁당!", v.x, v.y + 4);
      } else if (v.type === "wind") {
        // Playful breeze zone with animated wind ribbons
        rctx.save();
        rctx.fillStyle = "rgba(56, 189, 248, 0.14)";
        rctx.strokeStyle = "rgba(14, 165, 233, 0.45)";
        rctx.setLineDash([6, 6]);
        rctx.lineWidth = 2;
        rctx.beginPath();
        rctx.roundRect(v.x - v.w / 2, v.y - v.h / 2, v.w, v.h, 14);
        rctx.fill();
        rctx.stroke();
        rctx.setLineDash([]);
        const dir = v.forceX < 0 ? -1 : 1;
        const shift = ((performance.now() * 0.12) % 60) * dir;
        rctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
        rctx.lineWidth = 3;
        rctx.lineCap = "round";
        for (let row = 0; row < 3; row += 1) {
          const wy = v.y - 36 + row * 36;
          for (let col = -1; col <= 1; col += 1) {
            const wx = v.x + col * 80 + shift * 0.6;
            rctx.beginPath();
            rctx.moveTo(wx - 22, wy);
            rctx.quadraticCurveTo(wx, wy - 7, wx + 22, wy);
            rctx.stroke();
          }
        }
        rctx.fillStyle = "#0369a1";
        rctx.font = "900 12px sans-serif";
        rctx.textAlign = "center";
        rctx.fillText(dir < 0 ? "🌬️ 훅훅 바람! ←" : "🌬️ 순풍! →", v.x, v.y - v.h / 2 + 18);
        rctx.restore();
      } else if (v.type === "cliffGap") {
        // Dramatic Open Cliff Chasm with takeoff warning stripes & soft safety clouds below!
        rctx.save();
        const gw = v.right - v.left;
        const chasmGrad = rctx.createLinearGradient(0, v.lipY, 0, v.lipY + v.depth + 80);
        chasmGrad.addColorStop(0, "rgba(76, 29, 149, 0.22)");
        chasmGrad.addColorStop(0.55, "rgba(49, 46, 129, 0.48)");
        chasmGrad.addColorStop(1, "rgba(30, 27, 75, 0.72)");
        rctx.fillStyle = chasmGrad;
        rctx.fillRect(v.left, v.lipY + 2, gw, v.depth + 160);

        // Crisp cliff walls on both sides of the chasm
        rctx.fillStyle = course.groundBody;
        rctx.fillRect(v.left - 8, v.lipY + 2, 8, v.depth + 160);
        rctx.fillRect(v.right, v.lipY + 2, 8, v.depth + 160);

        // Bright yellow/purple warning stripes at takeoff edge!
        rctx.fillStyle = "#fde047";
        rctx.strokeStyle = "#7c3aed";
        rctx.lineWidth = 2.5;
        rctx.fillRect(v.left - 54, v.lipY - 8, 54, 10);
        rctx.strokeRect(v.left - 54, v.lipY - 8, 54, 10);

        // Soft fluffy kid-friendly clouds at bottom of chasm
        rctx.fillStyle = "rgba(255, 255, 255, 0.88)";
        for (let cx = v.left + 20; cx < v.right - 10; cx += 36) {
          rctx.beginPath();
          rctx.arc(cx, v.lipY + v.depth + 28, 22, 0, Math.PI * 2);
          rctx.fill();
        }
        // Jump arc hint arrows above chasm!
        rctx.strokeStyle = "rgba(139, 92, 246, 0.75)";
        rctx.lineWidth = 3;
        rctx.setLineDash([7, 6]);
        rctx.beginPath();
        rctx.moveTo(v.left - 12, v.lipY - 22);
        rctx.quadraticCurveTo(v.left + gw * 0.5, v.lipY - 108, v.right + 12, v.lipY - 22);
        rctx.stroke();
        rctx.setLineDash([]);
        rctx.fillStyle = "#6d28d9";
        rctx.font = "900 12px 'Pretendard', sans-serif";
        rctx.textAlign = "center";
        rctx.fillText(lang === "vi" ? "🌀 NHẢY LÒ XO!" : "🌀 스프링 점프!", v.left + gw * 0.5, v.lipY - 72);
        rctx.restore();
      }
    }

    // (Bulky floating world segment text signboards removed in V19 Focus Diet — cliff jump arc & top Elevation Radar keep sightlines 100% pure!)

    // Draw moving candy elevator blocks
    for (const mb of movingBlocks) {
      const mx = mb.body.position.x;
      const my = mb.body.position.y;
      rctx.save();
      rctx.fillStyle = OBSTACLE_CONFIG.moving.fill;
      rctx.strokeStyle = OBSTACLE_CONFIG.moving.stroke;
      rctx.lineWidth = 3;
      rctx.beginPath();
      rctx.roundRect(mx - mb.w / 2, my - mb.h / 2, mb.w, mb.h, 10);
      rctx.fill();
      rctx.stroke();
      // Cute smiling eyes on moving block
      rctx.fillStyle = "#ffffff";
      rctx.beginPath();
      rctx.arc(mx - 12, my - 1, 3, 0, Math.PI * 2);
      rctx.arc(mx + 12, my - 1, 3, 0, Math.PI * 2);
      rctx.fill();
      rctx.strokeStyle = "#ffffff";
      rctx.lineWidth = 2;
      rctx.beginPath();
      rctx.arc(mx, my, 6, 0.15 * Math.PI, 0.85 * Math.PI);
      rctx.stroke();
      rctx.restore();
    }

    // Draw seesaws
    for (const ss of seesawBodies) {
      rctx.save();
      rctx.translate(ss.body.position.x, ss.body.position.y);
      rctx.rotate(ss.body.angle);
      rctx.fillStyle = "#38bdf8";
      rctx.strokeStyle = "#0284c7";
      rctx.lineWidth = 3;
      rctx.beginPath();
      rctx.roundRect(-ss.w / 2, -ss.h / 2, ss.w, ss.h, 8);
      rctx.fill();
      rctx.stroke();
      rctx.restore();
      rctx.fillStyle = "#f43f5e";
      rctx.beginPath();
      rctx.arc(ss.px, ss.py, 7, 0, Math.PI * 2);
      rctx.fill();
    }

    // Draw collectible stars
    const bob = Math.sin(performance.now() * 0.005) * 4;
    for (const st of courseItems.stars) {
      if (st.taken) continue;
      rctx.save();
      rctx.translate(st.x, st.y + bob);
      rctx.fillStyle = "#facc15";
      rctx.strokeStyle = "#d97706";
      rctx.lineWidth = 2.5;
      rctx.beginPath();
      for (let i = 0; i < 10; i += 1) {
        const rad = i % 2 === 0 ? st.r : st.r * 0.48;
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        if (i === 0) rctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else rctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      rctx.closePath();
      rctx.fill();
      rctx.stroke();
      rctx.restore();
    }

    // Draw 100% Kkoryong-Original Shimmering Magic Dragon Eggs!
    const nowSecEgg = performance.now() * 0.001;
    for (const egg of (courseItems.eggs || [])) {
      if (egg.taken) continue;
      const ebob = Math.sin(nowSecEgg * 4.5 + egg.phase) * 6;
      const etilt = Math.sin(nowSecEgg * 3.2 + egg.phase) * 0.14;
      rctx.save();
      rctx.translate(egg.x, egg.y + ebob);
      rctx.rotate(etilt);
      // Soft rainbow halo
      const halo = rctx.createRadialGradient(0, 0, 6, 0, 0, 30);
      halo.addColorStop(0, "rgba(253, 224, 71, 0.72)");
      halo.addColorStop(0.55, "rgba(244, 114, 182, 0.35)");
      halo.addColorStop(1, "rgba(56, 189, 248, 0)");
      rctx.fillStyle = halo;
      rctx.beginPath();
      rctx.arc(0, 0, 30, 0, Math.PI * 2);
      rctx.fill();
      // Glossy Dragon Egg shell (oval)
      const eggGrad = rctx.createLinearGradient(-14, -20, 14, 20);
      eggGrad.addColorStop(0, "#fef08a");
      eggGrad.addColorStop(0.45, "#fbcfe8");
      eggGrad.addColorStop(1, "#7dd3fc");
      rctx.fillStyle = eggGrad;
      rctx.strokeStyle = "#ffffff";
      rctx.lineWidth = 3;
      rctx.beginPath();
      rctx.ellipse(0, 0, 15, 20, 0, 0, Math.PI * 2);
      rctx.fill();
      rctx.stroke();
      // Cute pastel dragon spots + highlight
      rctx.fillStyle = "rgba(236, 72, 153, 0.65)";
      rctx.beginPath(); rctx.arc(-5, -5, 3.6, 0, Math.PI * 2); rctx.fill();
      rctx.fillStyle = "rgba(14, 165, 233, 0.65)";
      rctx.beginPath(); rctx.arc(6, 5, 4.2, 0, Math.PI * 2); rctx.fill();
      rctx.fillStyle = "rgba(250, 204, 21, 0.85)";
      rctx.beginPath(); rctx.arc(-4, 9, 2.8, 0, Math.PI * 2); rctx.fill();
      rctx.fillStyle = "rgba(255, 255, 255, 0.85)";
      rctx.beginPath(); rctx.ellipse(-5, -11, 2.5, 4.5, -0.4, 0, Math.PI * 2); rctx.fill();
      rctx.restore();
    }

    // Draw player-dropped Honey Pot Trap puddles!
    for (const hp of (courseItems.droppedHoneys || [])) {
      rctx.save();
      rctx.fillStyle = "rgba(245, 158, 11, 0.9)";
      rctx.strokeStyle = "#b45309";
      rctx.lineWidth = 2.5;
      rctx.beginPath();
      rctx.roundRect(hp.x - hp.w * 0.5, hp.y - 10, hp.w, 14, 7);
      rctx.fill();
      rctx.stroke();
      rctx.font = "14px sans-serif";
      rctx.textAlign = "center";
      rctx.fillText("🍯", hp.x, hp.y - 12);
      rctx.restore();
    }

    // Draw ALL 3 Rival Dragon Brothers (including Ghost Friend Challenger + Thunder Stun + Honey Slow!)
    if (raceStarted) {
      for (let i = rivals.length - 1; i >= 0; i -= 1) {
        const r = rivals[i];
        rctx.save();
        rctx.globalAlpha = r.alpha;
        const stunShiver = r.stunSec > 0 ? Math.sin(performance.now() * 0.06) * 4.5 : 0;
        rctx.translate(r.x + stunShiver, r.y);
        const rModeCfg = MODE_CONFIG[r.mode] || MODE_CONFIG.wheel;
        const rChar = CHARS[r.id];
        const rImg = charImages[r.id];
        // Golden dashed challenger halo for Ghost Friend!
        if (r.isGhost) {
          rctx.save();
          rctx.strokeStyle = "#f59e0b";
          rctx.lineWidth = 3;
          rctx.setLineDash([6, 4]);
          rctx.beginPath();
          rctx.arc(0, -6, 36, 0, Math.PI * 2);
          rctx.stroke();
          rctx.restore();
        }
        // Rival legs BEHIND body (semi-transparent so dragon stays clear!)
        rctx.save();
        rctx.globalAlpha = r.alpha * LEG_RENDER_CONFIG.rivalLegAlpha;
        rctx.translate(0, 10);
        rctx.scale(0.68, 0.68);
        if (r.isGhost && r.customStrokes && r.customStrokes.length) {
          const gAng = r.mode === "spring" ? 0 : r.angle;
          for (const gs of r.customStrokes) {
            drawLegPolyline(rctx, gs, gAng, "#f59e0b", "#78350f", 9);
          }
        } else if (r.mode === "wheel") {
          drawLegPolyline(rctx, PRESETS.wheel, r.angle, rModeCfg.color, "#334155", 9);
        } else if (r.mode === "spring") {
          drawLegPolyline(rctx, PRESETS.zigzag, 0, rModeCfg.color, "#334155", 9);
        } else if (r.mode === "legs") {
          const swing = Math.sin(r.phase * 9.5) * 0.45;
          drawLegPolyline(rctx, [{ x: -16, y: 0 }, { x: -24, y: 40 }], swing, rChar.color, "#334155", 9);
          drawLegPolyline(rctx, [{ x: 16, y: 0 }, { x: 24, y: 40 }], -swing, rModeCfg.color, "#334155", 9);
        } else {
          drawLegPolyline(rctx, r.chaosPts || RIVAL_CONFIG.chaosShape, r.angle, rModeCfg.color, "#334155", 9);
        }
        rctx.restore();
        // Rival dragon sprite ON TOP
        if (rImg && rImg.complete) {
          rctx.drawImage(rImg, -26, -34, 52, 52);
        }
        // Naughty Thunder Cloud + Jagged Lightning zap over stunned rival!
        if (r.stunSec > 0) {
          rctx.save();
          rctx.fillStyle = "#581c87";
          rctx.beginPath();
          rctx.arc(-10, -54, 11, 0, Math.PI * 2);
          rctx.arc(2, -59, 13, 0, Math.PI * 2);
          rctx.arc(13, -53, 10, 0, Math.PI * 2);
          rctx.fill();
          rctx.strokeStyle = "#fde047";
          rctx.lineWidth = 3.5;
          rctx.beginPath();
          rctx.moveTo(0, -48);
          rctx.lineTo(-6, -35);
          rctx.lineTo(4, -33);
          rctx.lineTo(-2, -18);
          rctx.stroke();
          rctx.restore();
        }
        if (r.honeySlowSec > 0) {
          rctx.fillStyle = "rgba(245, 158, 11, 0.85)";
          rctx.font = "13px sans-serif";
          rctx.textAlign = "center";
          rctx.fillText("🍯끈적!", 0, 26);
        }
        rctx.fillStyle = r.isGhost ? "#b45309" : rModeCfg.color;
        rctx.font = "900 10px sans-serif";
        rctx.textAlign = "center";
        const rName = r.isGhost
          ? (lang === "vi" ? "👻 Bạn" : "👻 친구 도전장")
          : (lang === "vi" ? rChar.vi : rChar.ko);
        rctx.fillText(`${rModeCfg.icon} ${rName}`, 0, -37);
        rctx.restore();
      }
    }

    // ② STRICT VISIBILITY Z-ORDER: Semi-transparent legs BEHIND -> Character ALWAYS ON TOP with crisp sticker outline!
    const hubX = chassis.position.x;
    const hubY = chassis.position.y + currentHubOffsetY;
    const modeColor = (MODE_CONFIG[currentMode] || MODE_CONFIG.chaos).color;

    // Layer 1 (Back): Leg B (true 180° opposite rotating twin leg, semi-transparent behind body)
    if (legB && legBStrokes.length) {
      rctx.save();
      rctx.globalAlpha = LEG_RENDER_CONFIG.legBackAlpha;
      rctx.translate(hubX, hubY);
      const backAng = legB.angle + legBPhaseOffset;
      for (const s of legBStrokes) {
        drawLegPolyline(rctx, s, backAng, CHARS[playerCharId].color, "#1e1b4b", 10);
      }
      rctx.restore();
    }

    // Layer 2 (Behind Character): Leg A / Drawn Wheel / Polygon / Spring (semi-transparent — NEVER hides character!)
    if (legA && legAStrokes.length) {
      rctx.save();
      rctx.globalAlpha = LEG_RENDER_CONFIG.legAlpha;
      rctx.translate(hubX, hubY);
      if (currentMode === "wheel") {
        // Render ONLY the player's actual drawn wheel shape (NO fake perfect-circle overlay!)
        for (const s of legAStrokes) drawLegPolyline(rctx, s, legA.angle, modeColor, "#1e1b4b", 10);
      } else if (currentMode === "spring") {
        rctx.scale(1 + springSquash * 0.65, 1 - springSquash * 0.65);
        for (const s of legAStrokes) drawLegPolyline(rctx, s, 0, modeColor, "#1e1b4b", 10);
      } else {
        for (const s of legAStrokes) drawLegPolyline(rctx, s, legA.angle, CHARS[playerCharId].legColor, "#1e1b4b", 10);
      }
      // Subtle center axle bolt behind hips
      rctx.fillStyle = "#fde047";
      rctx.strokeStyle = "#1e1b4b";
      rctx.lineWidth = 2;
      rctx.beginPath();
      rctx.arc(0, 0, 5.5, 0, Math.PI * 2);
      rctx.fill();
      rctx.stroke();
      rctx.restore();
    }

    // Visual gooey honey strands stretching from sticky puddle up onto stuck wheel/legs!
    if (raceStarted && !raceFinished && activeHazard === "sticky" && currentMode !== "spring" && turboActiveSec <= 0) {
      rctx.save();
      rctx.strokeStyle = "rgba(245, 158, 11, 0.9)";
      rctx.lineWidth = 4.5;
      rctx.lineCap = "round";
      const wob = Math.sin(performance.now() * 0.012) * 5;
      for (const ox of [-18, -4, 10, 22]) {
        rctx.beginPath();
        rctx.moveTo(hubX + ox * 0.9, activeStickyFloorY - 2);
        rctx.quadraticCurveTo(hubX + ox + wob, (activeStickyFloorY + hubY) * 0.5, hubX + ox * 0.65, hubY + 14);
        rctx.stroke();
      }
      rctx.restore();
    }

    // Layer 3 (ALWAYS TOP — 100% VISIBLE EVEN OVER GIANT LEGS!): Official Dragon Brother + Crisp White Sticker Outline + 끙끙!
    rctx.save();
    const shiverX = strainIntensity > 0.02
      ? Math.sin(performance.now() * 0.001 * STRAIN_CONFIG.shakeFreqHz * Math.PI * 2) * STRAIN_CONFIG.shakeAmpPx * strainIntensity
      : 0;
    const shiverTilt = strainIntensity > 0.02
      ? Math.cos(performance.now() * 0.001 * STRAIN_CONFIG.shakeFreqHz * Math.PI * 2) * 0.07 * strainIntensity
      : 0;
    rctx.translate(chassis.position.x + shiverX, chassis.position.y);
    rctx.rotate(chassis.angle + shiverTilt);
    // Jumbo Donut Giant Mode (1.62x scale + pulsing golden aura!) or Rainbow Rocket bubble glow!
    if (activeItemType === "jumbo" && activeItemSec > 0) {
      const pulse = 1 + Math.sin(performance.now() * 0.02) * 0.06;
      const gAura = rctx.createRadialGradient(0, -14, 10, 0, -14, 54);
      gAura.addColorStop(0, "rgba(250, 204, 21, 0.55)");
      gAura.addColorStop(0.65, "rgba(236, 72, 153, 0.28)");
      gAura.addColorStop(1, "rgba(236, 72, 153, 0)");
      rctx.fillStyle = gAura;
      rctx.beginPath();
      rctx.arc(0, -14, 54, 0, Math.PI * 2);
      rctx.fill();
      rctx.scale(ITEM_CONFIG.jumbo.scale * pulse, ITEM_CONFIG.jumbo.scale * pulse);
    } else if (activeItemType === "rocket" && activeItemSec > 0) {
      rctx.save();
      rctx.strokeStyle = "rgba(56, 189, 248, 0.78)";
      rctx.fillStyle = "rgba(224, 242, 254, 0.35)";
      rctx.lineWidth = 3;
      rctx.beginPath();
      rctx.arc(0, -12, 42, 0, Math.PI * 2);
      rctx.fill();
      rctx.stroke();
      rctx.restore();
    }
    if (currentMode === "spring" && springSquash > 0.01) {
      rctx.scale(1 + springSquash * 0.4, 1 - springSquash * 0.4);
    }

    const pImg = charImages[playerCharId];
    if (pImg && pImg.complete) {
      // Crisp white sticker silhouette outline + contrast shadow so character pops over ANY drawn leg/wheel!
      const ow = LEG_RENDER_CONFIG.charOutlineWidth;
      if (ow > 0) {
        tctx.clearRect(0, 0, 96, 96);
        tctx.globalCompositeOperation = "source-over";
        tctx.drawImage(pImg, 0, 0, 96, 96);
        tctx.globalCompositeOperation = "source-atop";
        tctx.fillStyle = LEG_RENDER_CONFIG.charOutlineColor;
        tctx.fillRect(0, 0, 96, 96);
        tctx.globalCompositeOperation = "source-over";
        rctx.save();
        rctx.shadowColor = LEG_RENDER_CONFIG.charShadowColor;
        rctx.shadowBlur = LEG_RENDER_CONFIG.charShadowBlur;
        for (const [ox, oy] of [[-ow, 0], [ow, 0], [0, -ow], [0, ow], [-ow * 0.7, -ow * 0.7], [ow * 0.7, ow * 0.7]]) {
          rctx.drawImage(tintCanvas, -33 + ox, -44 + oy, 66, 66);
        }
        rctx.restore();
      }

      if (strainIntensity > 0.03) {
        const blushAlpha = STRAIN_CONFIG.minBlushAlpha + (STRAIN_CONFIG.maxBlushAlpha - STRAIN_CONFIG.minBlushAlpha) * strainIntensity;
        // Pulsing crimson heat aura behind character head
        const auraR = 32 + Math.sin(performance.now() * 0.018) * 4;
        const aura = rctx.createRadialGradient(0, -16, 8, 0, -16, auraR);
        aura.addColorStop(0, `rgba(255, 45, 65, ${(0.55 * strainIntensity).toFixed(2)})`);
        aura.addColorStop(1, "rgba(255, 45, 65, 0)");
        rctx.fillStyle = aura;
        rctx.beginPath();
        rctx.arc(0, -16, auraR, 0, Math.PI * 2);
        rctx.fill();

        // Vivid cherry-red silhouette flush
        tctx.clearRect(0, 0, 96, 96);
        tctx.globalCompositeOperation = "source-over";
        tctx.drawImage(pImg, 0, 0, 96, 96);
        tctx.globalCompositeOperation = "source-atop";
        tctx.fillStyle = `rgba(255, 24, 38, ${blushAlpha.toFixed(3)})`;
        tctx.fillRect(0, 0, 96, 96);
        tctx.globalCompositeOperation = "source-over";
        rctx.drawImage(tintCanvas, -33, -44, 66, 66);

        // Two bright cartoon hot-red cheeks right on the face!
        rctx.fillStyle = `rgba(255, 28, 52, ${(0.45 + 0.45 * strainIntensity).toFixed(2)})`;
        rctx.beginPath();
        rctx.ellipse(-11, -16, 6.5, 4.2, 0, 0, Math.PI * 2);
        rctx.ellipse(11, -16, 6.5, 4.2, 0, 0, Math.PI * 2);
        rctx.fill();
      } else {
        rctx.drawImage(pImg, -33, -44, 66, 66);
      }
      // Golden Victory Crown on Kkoryong's head when winning 1st place!
      if (raceFinished && playerWon) {
        const crownBob = Math.sin(winCeremonySec * 12) * 3;
        rctx.font = "28px sans-serif";
        rctx.textAlign = "center";
        rctx.fillText("👑", 0, -45 + crownBob);
      }
    }
    rctx.restore();

    // Foreground Translucent Animated Water Waves (wraps RIGHT IN FRONT of Kkoryong's splashing legs!)
    for (const wt of (courseItems.waters || [])) {
      if (wt.x2 < camX - 120 || wt.x1 > camX + W / totalZoom + 120) continue;
      const wtSec = performance.now() * 0.001;
      rctx.save();
      rctx.fillStyle = "rgba(56, 189, 248, 0.46)";
      rctx.beginPath();
      rctx.moveTo(wt.x1, wt.y + 8);
      for (let wx = wt.x1; wx <= wt.x2; wx += 18) {
        const wy = wt.y - 12 + Math.sin(wx * 0.08 + wtSec * 6.5) * 4;
        rctx.lineTo(wx, wy);
      }
      rctx.lineTo(wt.x2, wt.y + 8);
      rctx.closePath();
      rctx.fill();
      // Crisp white foamy wave crest
      rctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
      rctx.lineWidth = 2.6;
      rctx.beginPath();
      for (let wx = wt.x1; wx <= wt.x2; wx += 18) {
        const wy = wt.y - 12 + Math.sin(wx * 0.08 + wtSec * 6.5) * 4;
        if (wx === wt.x1) rctx.moveTo(wx, wy);
        else rctx.lineTo(wx, wy);
      }
      rctx.stroke();
      rctx.restore();
    }

    // Comic speech bubble (shows "끙끙…!" when straining, or contextual obstacle hint)
    const bubbleText = isStraining
      ? (lang === "vi" ? "Ư ư… cố lên!" : lang === "ko" ? "끙끙… 힘내라!" : "끙끙…! · Ư ư…!")
      : (speechBubble.timer > 0 ? speechBubble.text : "");
    if (bubbleText) {
      rctx.save();
      const bx = chassis.position.x + shiverX;
      const by = chassis.position.y - 62;
      rctx.font = "800 11.5px 'Pretendard', sans-serif";
      const tw = rctx.measureText(bubbleText).width + 20;
      rctx.fillStyle = isStraining ? "#fef2f2" : "rgba(255,255,255,0.96)";
      rctx.strokeStyle = isStraining ? "#ef4444" : "#ec4899";
      rctx.lineWidth = 2;
      rctx.beginPath();
      rctx.roundRect(bx - tw / 2, by - 16, tw, 26, 12);
      rctx.fill();
      rctx.stroke();
      rctx.fillStyle = isStraining ? "#b91c1c" : "#271f3e";
      rctx.textAlign = "center";
      rctx.fillText(bubbleText, bx, by + 1);
      rctx.restore();
    }

    // ③ Behind-the-player Chase Storm Cloud (expressive angry-cute dark storm cloud pursuing from behind!)
    if (raceStarted && !raceFinished && chaseCloud.active) {
      const cx = chaseCloud.x;
      const cy = chaseCloud.y;
      const tNow = performance.now() * 0.001;
      const surgePulse = chaseCloud.surging ? (1 + Math.sin(tNow * 14) * 0.08) : 1;
      rctx.save();
      rctx.translate(cx, cy);
      rctx.scale(surgePulse, surgePulse);
      // Pulsing storm aura
      const auraR = chaseCloud.surging ? 66 : 52;
      const cAura = rctx.createRadialGradient(0, 0, 12, 0, 0, auraR);
      cAura.addColorStop(0, chaseCloud.surging ? "rgba(239, 68, 68, 0.45)" : "rgba(109, 40, 217, 0.35)");
      cAura.addColorStop(1, "rgba(109, 40, 217, 0)");
      rctx.fillStyle = cAura;
      rctx.beginPath();
      rctx.arc(0, 0, auraR, 0, Math.PI * 2);
      rctx.fill();
      // Rain streaks under cloud
      rctx.strokeStyle = "rgba(196, 181, 253, 0.72)";
      rctx.lineWidth = 2.5;
      rctx.lineCap = "round";
      for (let k = -2; k <= 2; k += 1) {
        const dropOff = ((tNow * 65 + k * 17) % 24);
        rctx.beginPath();
        rctx.moveTo(k * 12, 20 + dropOff * 0.5);
        rctx.lineTo(k * 12 - 5, 32 + dropOff * 0.5);
        rctx.stroke();
      }
      // Dark purple storm cloud puffs (clean outer rim pass + seamless solid inner puffs — 0 internal overlap lines!)
      const puffs = [[-22, 6, 20], [0, -8, 26], [24, 4, 21], [4, 14, 22]];
      rctx.fillStyle = "#ddd6fe";
      for (const [px, py, pr] of puffs) {
        rctx.beginPath();
        rctx.arc(px, py, pr + 2.8, 0, Math.PI * 2);
        rctx.fill();
      }
      rctx.fillStyle = chaseCloud.surging ? "#4c1d95" : "#5b21b6";
      for (const [px, py, pr] of puffs) {
        rctx.beginPath();
        rctx.arc(px, py, pr, 0, Math.PI * 2);
        rctx.fill();
      }
      // Cute angry cartoon eyes & eyebrows looking right toward player!
      rctx.fillStyle = "#fef08a";
      rctx.beginPath();
      rctx.arc(-4, 0, 5.5, 0, Math.PI * 2);
      rctx.arc(14, 0, 5.5, 0, Math.PI * 2);
      rctx.fill();
      rctx.fillStyle = "#1e1b4b";
      rctx.beginPath();
      rctx.arc(-2, 0, 2.7, 0, Math.PI * 2);
      rctx.arc(16, 0, 2.7, 0, Math.PI * 2);
      rctx.fill();
      rctx.strokeStyle = "#fde047";
      rctx.lineWidth = 3;
      rctx.beginPath();
      rctx.moveTo(-10, -8); rctx.lineTo(1, -4);
      rctx.moveTo(20, -8); rctx.lineTo(9, -4);
      rctx.stroke();
      // Mini crackling bolt under surging cloud
      if (chaseCloud.surging && Math.sin(tNow * 22) > 0) {
        rctx.strokeStyle = "#fde047";
        rctx.lineWidth = 3;
        rctx.beginPath();
        rctx.moveTo(6, 22);
        rctx.lineTo(0, 34);
        rctx.lineTo(9, 36);
        rctx.lineTo(3, 50);
        rctx.stroke();
      }
      rctx.restore();
    }

    // Particles (including glossy blue teardrop sweat droplets!)
    for (const p of particles) {
      rctx.save();
      rctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      if (p.shape === "sweat") {
        rctx.translate(p.x, p.y);
        rctx.rotate(Math.atan2(p.vy, p.vx) - Math.PI / 2);
        rctx.fillStyle = "#38bdf8";
        rctx.strokeStyle = "#0284c7";
        rctx.lineWidth = 1.4;
        rctx.beginPath();
        rctx.moveTo(0, -p.r * 1.4);
        rctx.quadraticCurveTo(p.r, 0, 0, p.r);
        rctx.quadraticCurveTo(-p.r, 0, 0, -p.r * 1.4);
        rctx.closePath();
        rctx.fill();
        rctx.stroke();
      } else {
        rctx.fillStyle = p.color;
        rctx.beginPath();
        rctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        rctx.fill();
      }
      rctx.restore();
    }

    rctx.restore();
    } // end 2D fallback world render

    // ④ Dynamic Manga Comic Speed Lines (Downhill Wheel Zoom / Comeback Turbo / Rocket / Jumbo!)
    if (raceStarted && !raceFinished && speedLinesActive) {
      rctx.save();
      const t = performance.now() * 0.028;
      const isSuper = turboActiveSec > 0 || activeItemType === "rocket" || activeItemType === "jumbo";
      rctx.strokeStyle = isSuper ? "rgba(254, 240, 138, 0.72)" : "rgba(255, 255, 255, 0.52)";
      rctx.lineWidth = isSuper ? 3.2 : 2.2;
      rctx.lineCap = "round";
      const count = isSuper ? 12 : 8;
      for (let i = 0; i < count; i += 1) {
        const bandTop = i % 2 === 0;
        const ly = bandTop
          ? 52 + ((i * 29 + t * 9) % Math.max(36, H * 0.28))
          : H - 24 - ((i * 31 + t * 11) % Math.max(36, H * 0.28));
        const lx = W - ((t * (isSuper ? 50 : 34) + i * 89) % (W + 130));
        rctx.beginPath();
        rctx.moveTo(lx, ly);
        rctx.lineTo(lx + 54 + (i % 3) * 26, ly);
        rctx.stroke();
      }
      rctx.restore();
    }

    // ② LIVE ELEVATION & STORM CLOUD RACE RADAR BAR (Right inside top of race stage — impossible to miss!)
    radarRendered = false;
    if (raceStarted && !raceFinished && HUD_IMPACT_CONFIG.radarEnabled) {
      radarRendered = true;
      const barH = midRaceSwapOpen ? HUD_IMPACT_CONFIG.radarHeightCompact : HUD_IMPACT_CONFIG.radarHeightFull;
      const padX = 10;
      const barY = 6;
      const barW = Math.max(160, W - padX * 2);
      const innerX = padX + 12;
      const innerW = barW - 24;
      const fx = Math.max(1, course.finishX);

      rctx.save();
      // Sleek dark-glass stadium capsule
      rctx.fillStyle = "rgba(15, 23, 42, 0.66)";
      rctx.strokeStyle = "rgba(255, 255, 255, 0.36)";
      rctx.lineWidth = 1.5;
      rctx.beginPath();
      rctx.roundRect(padX, barY, barW, barH, 11);
      rctx.fill();
      rctx.stroke();

      // Sample real course elevation silhouette (finds minY..maxY automatically so uphill/gap/downhill pop!)
      const samples = 48;
      let minTY = Infinity, maxTY = -Infinity;
      const ys = [];
      for (let i = 0; i <= samples; i += 1) {
        const wx = (i / samples) * fx;
        const ty = sampleTerrainY(wx);
        ys.push({ wx, ty });
        if (ty < minTY) minTY = ty;
        if (ty > maxTY) maxTY = ty;
      }
      const spanY = Math.max(40, maxTY - minTY);
      const mapX = (wx) => innerX + Math.max(0, Math.min(1, wx / fx)) * innerW;
      const mapY = (ty) => {
        const norm = (ty - minTY) / spanY; // 0 = high peak, 1 = low ground
        return barY + 9 + norm * Math.max(8, barH - 17);
      };

      // Highlight open cliff gaps & 3D sky-water swimming pools on the elevation radar!
      for (const cg of (courseItems.cliffGaps || [])) {
        const gx1 = mapX(cg.left);
        const gx2 = mapX(cg.right);
        rctx.fillStyle = "rgba(239, 68, 68, 0.38)";
        rctx.fillRect(gx1, barY + 3, Math.max(4, gx2 - gx1), barH - 6);
        rctx.strokeStyle = "#f472b6";
        rctx.lineWidth = 1.5;
        rctx.strokeRect(gx1, barY + 3, Math.max(4, gx2 - gx1), barH - 6);
      }
      for (const wt of (courseItems.waters || [])) {
        const wx1 = mapX(wt.x1);
        const wx2 = mapX(wt.x2);
        rctx.fillStyle = "rgba(56, 189, 248, 0.45)";
        rctx.fillRect(wx1, barY + 3, Math.max(6, wx2 - wx1), barH - 6);
        rctx.strokeStyle = "#7dd3fc";
        rctx.lineWidth = 1.2;
        rctx.strokeRect(wx1, barY + 3, Math.max(6, wx2 - wx1), barH - 6);
      }

      // Draw actual terrain elevation silhouette fill + glowing ridge stroke
      rctx.beginPath();
      rctx.moveTo(innerX, barY + barH - 3);
      for (let i = 0; i <= samples; i += 1) {
        const sx = mapX(ys[i].wx);
        let sy = mapY(ys[i].ty);
        // Dip line down inside open cliff gaps so the chasm is visually unmistakable!
        for (const cg of (courseItems.cliffGaps || [])) {
          if (ys[i].wx > cg.left && ys[i].wx < cg.right) sy = barY + barH - 4;
        }
        rctx.lineTo(sx, sy);
      }
      rctx.lineTo(innerX + innerW, barY + barH - 3);
      rctx.closePath();
      const elevGrad = rctx.createLinearGradient(innerX, barY, innerX + innerW, barY);
      elevGrad.addColorStop(0, "rgba(52, 211, 153, 0.42)");
      elevGrad.addColorStop(0.52, "rgba(167, 139, 250, 0.44)");
      elevGrad.addColorStop(1, "rgba(56, 189, 248, 0.45)");
      rctx.fillStyle = elevGrad;
      rctx.fill();

      rctx.strokeStyle = "#e2e8f0";
      rctx.lineWidth = 2;
      rctx.beginPath();
      for (let i = 0; i <= samples; i += 1) {
        const sx = mapX(ys[i].wx);
        let sy = mapY(ys[i].ty);
        for (const cg of (courseItems.cliffGaps || [])) {
          if (ys[i].wx > cg.left && ys[i].wx < cg.right) sy = barY + barH - 4;
        }
        if (i === 0) rctx.moveTo(sx, sy);
        else rctx.lineTo(sx, sy);
      }
      rctx.stroke();

      // Finish checkered flag marker at right end
      rctx.font = `700 ${midRaceSwapOpen ? 10 : 12}px 'Pretendard', sans-serif`;
      rctx.textAlign = "center";
      rctx.textBaseline = "middle";
      rctx.fillText("🏁", innerX + innerW + 2, barY + barH * 0.5);

      // Chase Storm Cloud marker pulsing behind player on Course 1!
      if (chaseCloud.active) {
        const cx = mapX(Math.max(0, chaseCloud.x));
        const cy = mapY(sampleTerrainY(Math.max(20, chaseCloud.x))) - 5;
        const pulse = 1 + Math.sin(performance.now() * 0.014) * 0.14;
        rctx.save();
        rctx.translate(cx, Math.max(barY + 9, cy));
        rctx.scale(pulse, pulse);
        rctx.fillStyle = chaseCloud.surging ? "#ef4444" : "#8b5cf6";
        rctx.beginPath();
        rctx.arc(0, 0, midRaceSwapOpen ? 6.5 : 8, 0, Math.PI * 2);
        rctx.fill();
        rctx.font = `900 ${midRaceSwapOpen ? 9 : 11}px sans-serif`;
        rctx.fillText("🌩️", 0, 1);
        rctx.restore();
      }

      // Helper to draw circular dragon avatar pip on the elevation contour
      const drawRadarAvatar = (charId, wx, radius, ringColor, isMe) => {
        const ax = mapX(wx);
        const ay = Math.max(barY + radius + 1, Math.min(barY + barH - radius - 1, mapY(sampleTerrainY(Math.max(10, wx))) - (isMe ? 4 : 2)));
        rctx.save();
        if (isMe) {
          rctx.shadowColor = "#fde047";
          rctx.shadowBlur = 8;
        }
        rctx.fillStyle = "#ffffff";
        rctx.beginPath();
        rctx.arc(ax, ay, radius + 1.5, 0, Math.PI * 2);
        rctx.fill();
        const img = charImages[charId];
        if (img && img.complete && img.naturalWidth > 0) {
          rctx.save();
          rctx.beginPath();
          rctx.arc(ax, ay, radius, 0, Math.PI * 2);
          rctx.clip();
          rctx.drawImage(img, ax - radius, ay - radius, radius * 2, radius * 2);
          rctx.restore();
        }
        rctx.strokeStyle = ringColor;
        rctx.lineWidth = isMe ? 2.4 : 1.6;
        rctx.beginPath();
        rctx.arc(ax, ay, radius + 1, 0, Math.PI * 2);
        rctx.stroke();
        rctx.restore();
      };

      // Draw 3 rivals first, then player glowing ON TOP!
      const rRad = midRaceSwapOpen ? 6.5 : 8;
      for (const r of rivals) {
        drawRadarAvatar(r.id, r.x, rRad, CHARS[r.id] ? CHARS[r.id].color : "#94a3b8", false);
      }
      drawRadarAvatar(playerCharId, chassis.position.x, midRaceSwapOpen ? 8.5 : 10.5, "#fde047", true);
      rctx.restore();
    }

    // ① PROXIMITY EDGE RADAR (Left: Chasing Rival + Chase Storm Cloud | Right: Ahead Rival Target! Hidden while compact mid-swap drawer is open)
    if (raceStarted && !raceFinished && !midRaceSwapOpen) {
      const tMs = performance.now();
      const baseMidY = Math.max(106, Math.min(H - 86, H * 0.44));

      // Left edge: Chasing Rival Alert Bubble
      if (edgeRadarState.behindRival) {
        const br = edgeRadarState.behindRival;
        const ch = CHARS[br.id];
        const jx = br.danger ? Math.sin(tMs * 0.055) * 2.5 : 0;
        const jy = br.danger ? Math.cos(tMs * 0.048) * 2.2 : Math.sin(tMs * 0.008) * 2.0;
        const scale = br.danger ? 1.06 + Math.sin(tMs * 0.018) * 0.06 : 1.0;
        const pillW = 92;
        const pillH = 34;

        rctx.save();
        rctx.translate(8 + pillW * 0.5 + jx, baseMidY + jy);
        rctx.scale(scale, scale);
        rctx.translate(-pillW * 0.5, -pillH * 0.5);

        rctx.fillStyle = br.danger ? "rgba(220, 38, 38, 0.94)" : "rgba(249, 115, 22, 0.90)";
        rctx.strokeStyle = br.danger ? "#fef08a" : "#ffffff";
        rctx.lineWidth = 2.4;
        rctx.beginPath();
        rctx.roundRect(0, 0, pillW, pillH, 17);
        rctx.fill();
        rctx.stroke();

        // Rival portrait circle
        const img = charImages[br.id];
        rctx.fillStyle = "#ffffff";
        rctx.beginPath();
        rctx.arc(17, pillH / 2, 13, 0, Math.PI * 2);
        rctx.fill();
        if (img && img.complete && img.naturalWidth > 0) {
          rctx.save();
          rctx.beginPath();
          rctx.arc(17, pillH / 2, 12, 0, Math.PI * 2);
          rctx.clip();
          rctx.drawImage(img, 5, pillH / 2 - 12, 24, 24);
          rctx.restore();
        }
        rctx.fillStyle = "#ffffff";
        rctx.font = "900 10.5px 'Pretendard', sans-serif";
        rctx.textAlign = "left";
        rctx.textBaseline = "middle";
        const rTag = lang === "vi" ? `◀ ${br.meters}m sau!` : `◀ ${br.meters}m 뒤!!`;
        rctx.fillText(ch ? (lang === "vi" ? ch.vi.slice(0, 5) : ch.ko) : "라이벌", 33, 11);
        rctx.fillStyle = "#fef08a";
        rctx.font = "900 11px 'Pretendard', sans-serif";
        rctx.fillText(rTag, 33, 24);
        rctx.restore();
      }

      // Left edge: Chase Storm Cloud Danger Alert (cleanly stacked below rival bubble if both active!)
      if (edgeRadarState.cloudDistPx !== null) {
        const cm = Math.max(1, Math.round(edgeRadarState.cloudDistPx / 28));
        const urgent = edgeRadarState.cloudDistPx < 140;
        const cy = edgeRadarState.behindRival ? baseMidY + 42 : baseMidY;
        const pulse = 1 + Math.sin(tMs * (urgent ? 0.022 : 0.012)) * 0.06;
        const pillW = 94;
        const pillH = 30;
        rctx.save();
        rctx.translate(8 + pillW * 0.5, Math.min(H - 26, cy));
        rctx.scale(pulse, pulse);
        rctx.translate(-pillW * 0.5, -pillH * 0.5);
        rctx.fillStyle = urgent ? "rgba(124, 58, 237, 0.96)" : "rgba(76, 29, 149, 0.88)";
        rctx.strokeStyle = "#fde047";
        rctx.lineWidth = 2.2;
        rctx.beginPath();
        rctx.roundRect(0, 0, pillW, pillH, 15);
        rctx.fill();
        rctx.stroke();
        rctx.fillStyle = "#fef08a";
        rctx.font = "900 11px 'Pretendard', sans-serif";
        rctx.textAlign = "center";
        rctx.textBaseline = "middle";
        rctx.fillText(lang === "vi" ? `🌩️ Mây ${cm}m!` : `🌩️ 먹구름 ${cm}m!`, pillW / 2, pillH / 2 + 0.5);
        rctx.restore();
      }

      // Right edge: Ahead Rival Target Radar Bubble
      if (edgeRadarState.aheadRival) {
        const ar = edgeRadarState.aheadRival;
        const ch = CHARS[ar.id];
        const bobY = Math.sin(tMs * 0.008 + 1.2) * 2.2;
        const pillW = 92;
        const pillH = 34;

        rctx.save();
        rctx.translate(W - pillW - 8, baseMidY - pillH * 0.5 + bobY);
        rctx.fillStyle = "rgba(14, 165, 233, 0.90)";
        rctx.strokeStyle = "#fef08a";
        rctx.lineWidth = 2.2;
        rctx.beginPath();
        rctx.roundRect(0, 0, pillW, pillH, 17);
        rctx.fill();
        rctx.stroke();

        const img = charImages[ar.id];
        rctx.fillStyle = "#ffffff";
        rctx.beginPath();
        rctx.arc(pillW - 17, pillH / 2, 13, 0, Math.PI * 2);
        rctx.fill();
        if (img && img.complete && img.naturalWidth > 0) {
          rctx.save();
          rctx.beginPath();
          rctx.arc(pillW - 17, pillH / 2, 12, 0, Math.PI * 2);
          rctx.clip();
          rctx.drawImage(img, pillW - 29, pillH / 2 - 12, 24, 24);
          rctx.restore();
        }
        rctx.fillStyle = "#ffffff";
        rctx.font = "900 10.5px 'Pretendard', sans-serif";
        rctx.textAlign = "right";
        rctx.textBaseline = "middle";
        rctx.fillText(ch ? (lang === "vi" ? ch.vi.slice(0, 5) : ch.ko) : "라이벌", pillW - 33, 11);
        rctx.fillStyle = "#fef08a";
        rctx.font = "900 11px 'Pretendard', sans-serif";
        rctx.fillText(lang === "vi" ? `${ar.meters}m trước ▶` : `${ar.meters}m 앞 ▶`, pillW - 33, 24);
        rctx.restore();
      }
    }

    // Screen-space 1st-place celebration FX: Golden Flash + Huge Podium Banner + Fireworks/Confetti!
    if (raceFinished && playerWon) {
      if (!winOverlayShown) {
        // Big celebratory rainbow fireworks & confetti directly on the race stage
        renderWinConfetti(rctx);

        // Huge punching 1st-place victory headline during the 1.35s ceremony!
        const popScale = Math.min(1, 0.4 + winCeremonySec * 3.8);
        const bounce = 1 + Math.sin(winCeremonySec * 14) * 0.04;
        rctx.save();
        rctx.translate(W / 2, 74);
        rctx.scale(popScale * bounce, popScale * bounce);
        const headline = lang === "vi" ? "🏆 VÔ ĐỊCH!! 🏆" : lang === "ko" ? "🏆 1등 대우승!! 🏆" : "🏆 1등 대우승!! · VÔ ĐỊCH!!";
        rctx.font = "900 28px 'Pretendard', sans-serif";
        rctx.textAlign = "center";
        rctx.lineWidth = 8;
        rctx.strokeStyle = "#7c2d12";
        rctx.strokeText(headline, 0, 0);
        const grad = rctx.createLinearGradient(0, -24, 0, 10);
        grad.addColorStop(0, "#fef08a");
        grad.addColorStop(0.55, "#f59e0b");
        grad.addColorStop(1, "#ec4899");
        rctx.fillStyle = grad;
        rctx.fillText(headline, 0, 0);
        rctx.restore();
      }

      // Golden camera flash right at finish line impact
      if (winFlashAlpha > 0.01) {
        rctx.save();
        rctx.fillStyle = `rgba(254, 240, 138, ${winFlashAlpha.toFixed(3)})`;
        rctx.fillRect(0, 0, W, H);
        rctx.restore();
      }

      // Keep fireworks & confetti raining behind the Victory Card modal too!
      if (fxctx && winOverlayShown) {
        fxctx.setTransform(stageDpr, 0, 0, stageDpr, 0, 0);
        fxctx.clearRect(0, 0, stageW, stageH);
        renderWinConfetti(fxctx);
      }
    }
  }

  // ===== INTERACTIVE DRAW PAD =====
  function clearDrawPad() {
    dctx.clearRect(0, 0, drawCanvas.width, drawCanvas.height);
    drawPadHubGuide();
  }

  function drawPadHubGuide() {
    const cx = drawCanvas.width / 2;
    const cy = drawCanvas.height / 2;
    dctx.save();
    dctx.strokeStyle = "rgba(236,72,153,0.22)";
    dctx.setLineDash([4, 4]);
    dctx.lineWidth = 1.5;
    dctx.beginPath();
    dctx.moveTo(cx, 12);
    dctx.lineTo(cx, drawCanvas.height - 12);
    dctx.moveTo(12, cy);
    dctx.lineTo(drawCanvas.width - 12, cy);
    dctx.stroke();
    dctx.setLineDash([]);
    dctx.fillStyle = "rgba(245,158,11,0.32)";
    dctx.beginPath();
    dctx.arc(cx, cy, 8, 0, Math.PI * 2);
    dctx.fill();
    dctx.restore();
  }

  function drawPadThumbnail() {
    clearDrawPad();
    if (!currentLegStrokes.length) return;
    dctx.save();
    dctx.translate(drawCanvas.width / 2, drawCanvas.height / 2);
    dctx.globalAlpha = 0.24;
    for (const s of currentLegStrokes) {
      drawLegPolyline(dctx, s, 0, CHARS[playerCharId].legColor, "#6b21a8", 9);
    }
    dctx.restore();
  }

  function padPoint(evt) {
    const rect = drawCanvas.getBoundingClientRect();
    return {
      x: ((evt.clientX - rect.left) / rect.width) * drawCanvas.width,
      y: ((evt.clientY - rect.top) / rect.height) * drawCanvas.height,
    };
  }

  function drawOnePadStroke(pts, strokeColor) {
    if (!pts || pts.length < 2) return;
    dctx.save();
    dctx.lineCap = "round";
    dctx.lineJoin = "round";
    dctx.strokeStyle = "#271f3e";
    dctx.lineWidth = 13;
    dctx.beginPath();
    dctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i += 1) dctx.lineTo(pts[i].x, pts[i].y);
    dctx.stroke();
    dctx.strokeStyle = strokeColor;
    dctx.lineWidth = 9;
    dctx.stroke();
    dctx.restore();
  }

  function renderPendingPad() {
    clearDrawPad();
    const palette = [CHARS[playerCharId].legColor, CHARS[playerCharId].color, "#f59e0b", "#a855f7"];
    pendingStrokes.forEach((s, idx) => drawOnePadStroke(s, palette[idx % palette.length]));
    if (rawStroke.length >= 2) {
      drawOnePadStroke(rawStroke, palette[pendingStrokes.length % palette.length]);
    }
  }

  function clearPendingStrokes() {
    if (raceFinished) return;
    pendingStrokes = [];
    rawStroke = [];
    isDrawing = false;
    slowmoBadge.hidden = true;
    updatePadActionButtons();
    if (currentLegStrokes.length && !raceStarted) drawPadThumbnail();
    else clearDrawPad();
  }

  function applyPendingStrokes() {
    if (!pendingStrokes.length || raceFinished) return;
    attachStrokes(pendingStrokes, false, null);
  }

  drawCanvas.addEventListener("pointerdown", (e) => {
    if (raceFinished) return;
    e.preventDefault();
    drawCanvas.setPointerCapture(e.pointerId);
    isDrawing = true;
    if (raceStarted) {
      pendingStrokes = [];
      if (modeBanner) modeBanner.hidden = true;
      slowmoBadge.hidden = false;
      slowmoBadge.textContent = tr("slowmo");
    }
    rawStroke = [padPoint(e)];
    renderPendingPad();
  });

  drawCanvas.addEventListener("pointermove", (e) => {
    if (!isDrawing) return;
    e.preventDefault();
    const pt = padPoint(e);
    const last = rawStroke[rawStroke.length - 1];
    if (Math.hypot(pt.x - last.x, pt.y - last.y) >= 4) {
      rawStroke.push(pt);
      renderPendingPad();
    }
  });

  function finishStroke(e) {
    if (!isDrawing) return;
    if (e) e.preventDefault();
    isDrawing = false;
    // ⚡ V19 Zero-Jump Instant Draw: lifting finger during active race IMMEDIATELY snaps new legs on!
    if (raceStarted && !raceFinished) {
      let pathLen = 0;
      for (let i = 1; i < rawStroke.length; i += 1) {
        pathLen += Math.hypot(rawStroke[i].x - rawStroke[i - 1].x, rawStroke[i].y - rawStroke[i - 1].y);
      }
      const strokeCopy = rawStroke.slice();
      rawStroke = [];
      slowmoBadge.hidden = true;
      if (strokeCopy.length >= 2 && pathLen >= 14) {
        attachStrokes([strokeCopy], false, null);
      } else {
        drawPadThumbnail();
      }
      return;
    }
    if (rawStroke.length >= 2) {
      pendingStrokes.push(rawStroke.slice());
      sfxDrawPop();
    }
    rawStroke = [];
    renderPendingPad();
    updatePadActionButtons();
  }

  drawCanvas.addEventListener("pointerup", finishStroke);
  drawCanvas.addEventListener("pointercancel", finishStroke);

  if (btnClearPad) btnClearPad.addEventListener("click", () => { sfxUiClick(0.92); clearPendingStrokes(); });
  if (btnGoPad) btnGoPad.addEventListener("click", applyPendingStrokes);
  if (btnTurbo) btnTurbo.addEventListener("click", () => triggerCheerOrTurbo(false));
  if (btnSwapLeg) {
    btnSwapLeg.addEventListener("click", () => {
      if (!raceStarted || raceFinished) return;
      if (midRaceSwapOpen) closeMidRaceSwap();
      else openMidRaceSwap();
    });
  }
  if (telegraphBannerEl) {
    telegraphBannerEl.addEventListener("click", () => {
      if (!raceStarted || raceFinished || isHandDrawOnlyPhase()) return;
      if (activeTelegraph && activeTelegraph.preset && PRESETS[activeTelegraph.preset]) {
        const key = activeTelegraph.preset;
        attachStrokes(getPresetStrokes(key), true, PRESET_MODE_MAP[key] || null, PRESET_SHAPE_MAP[key] || null);
      }
    });
  }
  raceCanvas.addEventListener("pointerdown", () => {
    if (raceStarted && !raceFinished && !isDrawing) triggerCheerOrTurbo(false);
  });
  window.addEventListener("keydown", (e) => {
    if (e.code === "Space" && raceStarted && !raceFinished && !isDrawing) {
      e.preventDefault();
      triggerCheerOrTurbo(false);
    }
  });

  // ===== UI BUTTON WIRING =====
  document.querySelectorAll(".preset-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (raceFinished || isHandDrawOnlyPhase()) return;
      const key = btn.dataset.preset;
      if (PRESETS[key]) {
        document.querySelectorAll(".preset-btn").forEach((b) => b.classList.toggle("is-active", b.dataset.preset === key));
        attachStrokes(getPresetStrokes(key), true, PRESET_MODE_MAP[key] || null, PRESET_SHAPE_MAP[key] || null);
      }
    });
  });

  document.querySelectorAll(".char-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (raceStarted && !raceFinished) return;
      const id = btn.dataset.char;
      if (!CHARS[id]) return;
      playerCharId = id;
      rivals = buildThreeRivals(playerCharId);
      rivalState = rivals[0];
      rivalCharId = rivals[0].id;
      document.querySelectorAll(".char-btn").forEach((b) => b.classList.toggle("is-active", b.dataset.char === id));
      minimapPlayer.src = CHARS[playerCharId].src;
      rivals.forEach((r, i) => {
        if (minimapRivals[i]) minimapRivals[i].src = CHARS[r.id].src;
      });
      document.getElementById("brand-avatar").src = CHARS[playerCharId].src;
      updateStandingsBar();
      if (currentLegPts.length) drawPadThumbnail();
      sfxSwap();
    });
  });

  document.querySelectorAll(".course-tab").forEach((btn) => {
    btn.addEventListener("click", () => { sfxUiClick(1.06); initCourse(Number(btn.dataset.course)); });
  });

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      sfxUiClick(1.12);
      lang = btn.dataset.lang;
      try { localStorage.setItem("kkoryong-draw-lang", lang); } catch (_) {}
      updateAllText();
    });
  });

  soundBtn.addEventListener("click", () => {
    soundOn = !soundOn;
    if (window.KKORYONG_SFX) window.KKORYONG_SFX.setEnabled(soundOn);
    try { localStorage.setItem("kkoryong-draw-sound", soundOn ? "1" : "0"); } catch (_) {}
    soundBtn.textContent = soundOn ? "🔊" : "🔇";
    if (soundOn) sfxSwap();
  });

  document.getElementById("btn-restart-top").addEventListener("click", () => { sfxUiClick(0.94); initCourse(courseIdx); });
  if (btnRestartRace) btnRestartRace.addEventListener("click", () => { sfxUiClick(0.94); initCourse(courseIdx); });
  document.getElementById("btn-retry").addEventListener("click", () => { sfxUiClick(1.0); initCourse(courseIdx); });
  document.getElementById("btn-next-course").addEventListener("click", () => { sfxUiClick(1.12); initCourse((courseIdx + 1) % COURSES.length); });

  if (btnShareGhost) {
    btnShareGhost.addEventListener("click", async () => {
      const link = encodeGhostChallenge();
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(link);
        } else {
          const ta = document.createElement("textarea");
          ta.value = link;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          document.body.removeChild(ta);
        }
        showShareToast(lang === "vi"
          ? "🔥 Đã copy link thách đấu! Gửi Zalo/FB cho bạn bè!"
          : "🔥 도전장 링크 복사 완료! 카톡/Zalo에 붙여넣어 보내세요!");
      } catch (_) {
        showShareToast(link);
      }
    });
  }
  if (btnSaveCard) {
    btnSaveCard.addEventListener("click", () => downloadBragCard());
  }
  if (btnClearGhost) {
    btnClearGhost.addEventListener("click", () => {
      activeGhost = null;
      updateGhostBanner();
      initCourse(courseIdx);
    });
  }

  // ===== MAIN LOOP =====
  let lastTs = 0;
  function loop(ts) {
    const dt = lastTs ? Math.min((ts - lastTs) / 1000, 0.032) : 0.016;
    lastTs = ts;
    stepSimulation(dt);
    renderRace();
    requestAnimationFrame(loop);
  }

  // ===== EXPOSED CONFIG & DETERMINISTIC QA / TEST HANDLE =====
  const FULL_CONFIG = {
    ...MODE_CONFIG,
    modes: MODE_CONFIG,
    rival: RIVAL_CONFIG,
    legZone: LEG_ZONE_CONFIG,
    climb: CLIMB_CONFIG,
    legRender: LEG_RENDER_CONFIG,
    camera: CAMERA_CONFIG,
    items: ITEM_CONFIG,
    segments: SEGMENT_CONFIG,
    chaseCloud: CHASE_CLOUD_CONFIG,
    hudImpact: HUD_IMPACT_CONFIG,
    pureMotor: PURE_MOTOR_CONFIG,
    shapeLabels: SHAPE_LABELS,
    strain: STRAIN_CONFIG,
    obstacles: OBSTACLE_CONFIG,
    courses: COURSE_DATA,
  };
  window.KKORYONG_DRAW_RACE_CONFIG = FULL_CONFIG;
  window.KKORYONG_DRAW_RACE = {
    config: FULL_CONFIG,
    classifyDrawing,
    classifyStrokes,
    getState: () => {
      let minY = 0, maxY = 0, minX = 0, maxX = 0;
      if (currentLegStrokes.length) {
        minY = minX = Infinity;
        maxY = maxX = -Infinity;
        for (const s of currentLegStrokes) {
          for (const p of s) {
            if (p.x < minX) minX = p.x;
            if (p.x > maxX) maxX = p.x;
            if (p.y < minY) minY = p.y;
            if (p.y > maxY) maxY = p.y;
          }
        }
      }
      return {
        courseIdx,
        playerCharId,
        rivalCharId,
        raceStarted,
        raceFinished,
        midRaceSwapOpen,
        playerWon,
        playerX: Math.round(chassis ? chassis.position.x : 0),
        playerY: Math.round(chassis ? chassis.position.y : 0),
        rivalX: Math.round(rivalState ? rivalState.x : 0),
        rivalMode: rivalState ? rivalState.mode : "wheel",
        rivalSwapCount: rivals.reduce((acc, r) => acc + (r.swapCount || 0), 0),
        playerRank,
        rivals: rivals.map((r) => ({ id: r.id, mode: r.mode, shapeKind: r.shapeKind || r.mode, doodleId: r.doodleId || null, x: Math.round(r.x), swapCount: r.swapCount })),
        handDrawOnlyActive: isHandDrawOnlyPhase(),
        handDrawRemainSec: raceStarted ? Math.max(0, +(HAND_DRAW_ONLY_SEC - elapsedSec).toFixed(1)) : HAND_DRAW_ONLY_SEC,
        standings: getStandings().map((s) => ({ rank: s.rank, id: s.id, isMe: s.isMe, mode: s.mode, x: Math.round(s.x) })),
        finishX: COURSES[courseIdx].finishX,
        starsCollected,
        swapCount,
        currentMode,
        currentShapeKind,
        lastFeatures,
        springJumpCount,
        legStepCount,
        isStraining,
        strainIntensity: Number(strainIntensity.toFixed(2)),
        gruntCount,
        legBounds: {
          minY: Math.round(minY),
          maxY: Math.round(maxY),
          width: Math.round(maxX - minX),
          height: Math.round(maxY - minY),
          hubOffsetY: currentHubOffsetY,
        },
        courseObstacleTypes: (COURSES[courseIdx].obstacles || []).map((o) => o.type),
        pendingStrokeCount: pendingStrokes.length,
        attachedStrokeCount: currentLegStrokes.length,
        legBSplitMode,
        legPtsCount: currentLegPts.length,
        legRadius: Math.round(currentLegRadius),
        legAAngle: legA ? Number(legA.angle.toFixed(4)) : 0,
        legBAngle: legB ? Number(legB.angle.toFixed(4)) : 0,
        hasTwin180Legs: Boolean(legA && legB),
        legPhaseDiffDeg: (legA && legB)
          ? Math.round(((((legB.angle + legBPhaseOffset - legA.angle) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) * (180 / Math.PI))
          : 0,
        winCeremonySec: Number(winCeremonySec.toFixed(2)),
        winOverlayShown,
        winFireworkCount,
        winConfettiCount: winConfetti.length,
        winStreak,
        wheelRoundnessMult: Number(wheelRoundnessMult.toFixed(2)),
        turboCharge: Math.round(turboCharge),
        turboActiveSec: Number(turboActiveSec.toFixed(2)),
        turboCount,
        isBehind,
        finalSpurtActive,
        activeHazard,
        inWater,
        waterCount: (courseItems.waters || []).length,
        biomeGateCount: (courseItems.biomeGates || []).length,
        is3DReady: Boolean(window.KKORYONG_3D && window.KKORYONG_3D.isReady()),
        sfx: window.KKORYONG_SFX ? window.KKORYONG_SFX.getStats() : null,
        climbAssistCount,
        activeItemType,
        activeItemSec: Number(activeItemSec.toFixed(2)),
        itemsCollected,
        itemHistory: itemHistory.slice(),
        eggCount: (courseItems.eggs || []).length,
        droppedHoneyCount: (courseItems.droppedHoneys || []).length,
        hasGhost: Boolean(activeGhost),
        lastLegTitle,
        activeSegmentType: activeSegment ? activeSegment.type : null,
        activeSegmentIndex: currentSegmentIdx,
        segmentLingerSec: Number(segmentLingerSec.toFixed(2)),
        gapFallCount,
        chaseCloud: {
          active: chaseCloud.active,
          x: Math.round(chaseCloud.x),
          y: Math.round(chaseCloud.y),
          distancePx: Math.round((chassis ? chassis.position.x : 110) - chaseCloud.x),
          surging: chaseCloud.surging,
          slowSec: Number(chaseCloud.slowSec.toFixed(2)),
          hitCount: chaseCloud.hitCount,
        },
        courseSegmentTypes: (COURSES[courseIdx].segments || []).map((s) => s.type),
        hudImpact: {
          radarRendered,
          behindRivalAlert: edgeRadarState.behindRival,
          aheadRivalAlert: edgeRadarState.aheadRival,
          cloudEdgeAlertPx: edgeRadarState.cloudDistPx,
          overtakeCutinActive: overtakeCutin.timer > 0,
          overtakeCutinText: overtakeCutin.text,
          overtakeCutinCount,
          telegraphType: activeTelegraph ? activeTelegraph.type : null,
          swapBtnUrgent: Boolean(btnSwapLeg && btnSwapLeg.classList.contains("is-urgent")),
          speedLinesActive,
        },
        stageSize: {
          w: stageW,
          h: stageH,
          zoom: Number((currentZoom || 1).toFixed(2)),
          charRenderPx: Math.round(66 * (currentZoom || 1)),
        },
        lang,
      };
    },
    triggerCheerOrTurbo: () => triggerCheerOrTurbo(true),
    drawPreset: (name) => {
      if (PRESETS[name]) {
        attachStrokes(getPresetStrokes(name), true, PRESET_MODE_MAP[name] || null, PRESET_SHAPE_MAP[name] || null);
      }
    },
    drawCustomStroke: (pts) => attachStrokes([pts], false, null),
    drawCustomStrokes: (strokesArr) => attachStrokes(strokesArr, false, null),
    applyPendingStrokes,
    clearPendingStrokes,
    openMidRaceSwap,
    closeMidRaceSwap,
    teleportTo: (x, y) => {
      safeTeleportPlayer(x, typeof y === "number" ? y : null, 0, 0);
    },
    stepPhysics: (frames = 60) => {
      for (let i = 0; i < frames; i += 1) stepSimulation(1 / 60);
      renderRace();
    },
    selectCharacter: (id) => {
      const btn = document.querySelector(`.char-btn[data-char="${id}"]`);
      if (btn) btn.click();
    },
    selectCourse: (idx) => initCourse(idx),
    teleportNearFinish: () => {
      const fx = COURSES[courseIdx].finishX;
      const targetX = fx - 10;
      const targetY = sampleTerrainY(fx) - 65;
      const dx = targetX - chassis.position.x;
      const dy = targetY - chassis.position.y;
      Body.translate(chassis, { x: dx, y: dy });
      if (legA) Body.translate(legA, { x: dx, y: dy });
      if (legB) Body.translate(legB, { x: dx, y: dy });
      Body.setVelocity(chassis, { x: 8, y: 0 });
      for (let i = 0; i < 30; i += 1) stepSimulation(1 / 60);
      renderRace();
    },
    restart: () => initCourse(courseIdx),
    triggerItem: (type) => activateMagicItem(type || null),
    encodeGhostChallenge,
    decodeGhostChallenge,
    renderBragCardDataUrl,
  };

  // Load incoming Friend Ghost Challenge (?ghost=...&c=...) if present!
  try {
    const params = new URLSearchParams(window.location.search);
    const ghostParam = params.get("ghost");
    const cParam = params.get("c");
    if (ghostParam) {
      activeGhost = decodeGhostChallenge(ghostParam);
      if (activeGhost) courseIdx = activeGhost.c;
    } else if (cParam !== null && !Number.isNaN(Number(cParam))) {
      courseIdx = Math.max(0, Math.min(COURSES.length - 1, Number(cParam)));
    }
  } catch (_) {}

  if (window.KKORYONG_3D) {
    window.KKORYONG_3D.init(document.getElementById("race-gl-canvas"));
  }
  initCourse(courseIdx);
  requestAnimationFrame(loop);
})();
