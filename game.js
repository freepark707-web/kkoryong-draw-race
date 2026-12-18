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
      pWheel: "바퀴", pHook: "갈고리", pZig: "번개",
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
      pWheel: "바퀴", pHook: "갈고리", pZig: "번개",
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
      pWheel: "Bánh xe", pHook: "Móc leo", pZig: "Tia chớp",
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

  // ===== AUDIO ENGINE (Web Audio SFX + Authentic KO & Google Northern Hanoi VI MP3s) =====
  let soundOn = true;
  try {
    if (localStorage.getItem("kkoryong-draw-sound") === "0") soundOn = false;
  } catch (_) {}
  let audioCtx = null;
  let activeVoice = null;
  let voiceTimer = 0;

  function ensureCtx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    return audioCtx;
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

  function sfxSwap() {
    tone(360, 0.1, "triangle", 0.14, 0, 740);
    tone(660, 0.12, "sine", 0.1, 0.05, 990);
  }
  function sfxStar(n) {
    const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66];
    const f = scale[n % scale.length];
    tone(f, 0.14, "sine", 0.14, 0, f * 1.15);
    tone(f * 1.5, 0.14, "triangle", 0.08, 0.04);
  }
  function sfxBounce() {
    tone(220, 0.22, "sine", 0.16, 0, 680);
  }
  function sfxBoost() {
    tone(420, 0.25, "sawtooth", 0.08, 0, 1120);
  }
  function sfxGrunt(intensity = 0.5) {
    // Cute cartoon "끙~!" / "으으~!" strain vocal wobble (kid-friendly, never scary)
    const base = 170 + intensity * 45;
    tone(base, 0.16, "triangle", 0.11, 0, base * 0.84);
    tone(base * 1.18, 0.14, "sine", 0.07, 0.07, base * 1.32);
  }
  function sfxEggCrack() {
    tone(520, 0.08, "triangle", 0.16, 0, 880);
    tone(780, 0.11, "sine", 0.14, 0.05, 1240);
    tone(1046, 0.14, "sine", 0.12, 0.11, 1480);
  }
  function sfxJumbo() {
    tone(180, 0.18, "sawtooth", 0.12, 0, 440);
    tone(260, 0.22, "triangle", 0.14, 0.08, 660);
  }
  function sfxRocket() {
    tone(320, 0.28, "sawtooth", 0.09, 0, 1280);
    tone(640, 0.22, "sine", 0.11, 0.06, 1520);
  }
  function sfxThunder() {
    tone(240, 0.12, "sawtooth", 0.13, 0, 95);
    tone(880, 0.08, "square", 0.09, 0.04, 320);
    tone(150, 0.22, "triangle", 0.12, 0.09, 68);
  }
  function sfxHoneyDrop() {
    tone(420, 0.14, "sine", 0.13, 0, 220);
    tone(260, 0.16, "triangle", 0.11, 0.07, 190);
  }
  function sfxFirework(delay = 0) {
    if (!soundOn) return;
    const ctx = ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    // Crisp firework POP burst + sparkling high chimes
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
    // Sparkle cascade notes
    [1318.5, 1567.98, 2093.0].forEach((f, idx) => {
      tone(f, 0.14, "sine", 0.065, delay + 0.04 + idx * 0.045, f * 1.08);
    });
  }

  function sfxWin() {
    // Grand Mario-Kart / Olympic podium brass fanfare + 3 booming fireworks!
    const melody = [
      { f: 523.25, t: 0.00, d: 0.14 }, // C5
      { f: 659.25, t: 0.12, d: 0.14 }, // E5
      { f: 783.99, t: 0.24, d: 0.14 }, // G5
      { f: 1046.5, t: 0.36, d: 0.30 }, // C6!
      { f: 783.99, t: 0.64, d: 0.14 }, // G5
      { f: 1046.5, t: 0.78, d: 0.62 }, // C6!! (grand hold)
    ];
    for (const n of melody) {
      tone(n.f, n.d, "triangle", 0.16, n.t);
      tone(n.f * 0.5, n.d, "sawtooth", 0.06, n.t);
      tone(n.f * 1.5, n.d * 0.85, "sine", 0.055, n.t + 0.01);
    }
    // Final shimmering triumphant C-major chord
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f) => {
      tone(f, 0.75, "sine", 0.06, 0.80);
    });
    sfxFirework(0.18);
    sfxFirework(0.55);
    sfxFirework(0.95);
  }
  function sfxLose() {
    [440, 392, 330, 293.66].forEach((f, i) => tone(f, 0.2, "sine", 0.11, i * 0.1));
  }
  function sfxCheerTap(pct = 50) {
    const f = 360 + pct * 4.2;
    tone(f, 0.08, "triangle", 0.09, 0, f * 1.18);
  }
  function sfxTurboLaunch() {
    tone(320, 0.34, "sawtooth", 0.09, 0, 1180);
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.18, "triangle", 0.11, i * 0.045));
  }
  function sfxOvertaken() {
    tone(520, 0.11, "square", 0.06, 0, 390);
    tone(390, 0.14, "square", 0.06, 0.12, 310);
  }
  function sfxOvertake() {
    tone(587.33, 0.11, "triangle", 0.12, 0, 880);
    tone(880, 0.16, "sine", 0.11, 0.09, 1174.66);
  }
  function sfxHeartbeat() {
    tone(92, 0.09, "sine", 0.11, 0, 58);
    tone(84, 0.11, "sine", 0.09, 0.14, 52);
  }
  function sfxSticky() {
    // Squelchy cartoon honey/glue stick sound!
    tone(190, 0.12, "triangle", 0.10, 0, 95);
    tone(120, 0.10, "sine", 0.08, 0.08, 240);
  }
  function sfxSlip() {
    // Classic cartoon banana/ice slide whistle!
    tone(420, 0.14, "sine", 0.10, 0, 980);
    tone(980, 0.14, "sine", 0.08, 0.13, 360);
  }
  function sfxWind() {
    tone(260, 0.22, "sine", 0.06, 0, 175);
  }

  function speakVoice(key) {
    if (!soundOn) return;
    window.clearTimeout(voiceTimer);
    if (activeVoice) {
      try { activeVoice.pause(); activeVoice.currentTime = 0; } catch (_) {}
      activeVoice = null;
    }
    const queue = lang === "ko"
      ? [`assets/audio/ko_${key}.mp3`]
      : lang === "vi"
        ? [`assets/audio/vi_${key}.mp3`]
        : [`assets/audio/ko_${key}.mp3`, `assets/audio/vi_${key}.mp3`];
    let i = 0;
    const next = () => {
      if (!soundOn || i >= queue.length) return;
      const a = new Audio(queue[i++]);
      a.volume = 0.88;
      activeVoice = a;
      a.onended = () => {
        if (activeVoice === a && i < queue.length) voiceTimer = window.setTimeout(next, 90);
      };
      a.play().catch(() => {});
    };
    next();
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
  };

  // Explicit mapping for the 3 template buttons
  const PRESET_MODE_MAP = {
    wheel: "wheel",
    hook: "legs",
    zigzag: "spring",
  };

  // ===== PRESET LEG SHAPES (Normalized around (0,0), radius ~48) =====
  const PRESETS = {
    wheel: (() => {
      const pts = [];
      for (let i = 0; i <= 12; i += 1) {
        const a = (Math.PI * 2 * i) / 12;
        pts.push({ x: Math.cos(a) * 44, y: Math.sin(a) * 44 });
      }
      return pts;
    })(),
    hook: [
      { x: 0, y: 0 }, { x: 16, y: 12 }, { x: 34, y: 24 },
      { x: 52, y: 28 }, { x: 58, y: 10 }, { x: 52, y: -12 },
    ],
    zigzag: [
      { x: -16, y: -44 }, { x: 20, y: -22 }, { x: -20, y: 0 },
      { x: 20, y: 22 }, { x: -16, y: 44 },
    ],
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

  // Declarative course definitions (Long cozy comedic races ~35-50s + escalating obstacles!)
  const COURSE_DATA = [
    {
      id: "rainbow",
      finishX: 5200,
      floorY: 320,
      skyTop: "#7dd3fc",
      skyBot: "#fef9c3",
      groundTop: "#34d399",
      groundBody: "#059669",
      rivalSpeed: 90,
      obstacles: [
        { type: "step",   x: 920,  w: 68,  h: CLIMB_CONFIG.stepHeightPx, steps: 2 },
        { type: "ice",    x: 1840, w: 360, h: 14 },
        { type: "slope",  x: 2740, w: 340, rise: 78, flatAfter: 260 },
        { type: "bounce", x: 3960, w: 88,  h: 18 },
      ],
      stars: [[480, 255], [960, 210], [1840, 255], [2900, 190], [3220, 170], [3980, 125], [4680, 245]],
      eggs: [[720, 266], [1560, 266], [2540, 266], [3620, 212], [4420, 266]],
    },
    {
      id: "donut",
      finishX: 5800,
      floorY: 320,
      skyTop: "#fbcfe8",
      skyBot: "#fef3c7",
      groundTop: "#f472b6",
      groundBody: "#db2777",
      rivalSpeed: 98,
      obstacles: [
        { type: "sticky", x: 1020, w: 280, h: 14 },
        { type: "wind",   x: 2220, w: 360, h: 150, forceX: -0.0028 },
        { type: "wall",   x: 3420, w: 46,  h: CLIMB_CONFIG.wallHeightPx },
        { type: "moving", x: 4580, w: 130, h: 20, axis: "y", range: 26, speedHz: 0.45 },
      ],
      stars: [[520, 255], [1040, 235], [2240, 230], [3420, 185], [4580, 185], [5280, 245]],
      eggs: [[780, 266], [1760, 266], [2980, 266], [4120, 266], [5060, 266]],
    },
    {
      id: "legend",
      finishX: 6400,
      floorY: 320,
      skyTop: "#a5b4fc",
      skyBot: "#fde68a",
      groundTop: "#8b5cf6",
      groundBody: "#6d28d9",
      rivalSpeed: 106,
      obstacles: [
        { type: "gap",    x: 960,  w: 160, depth: 74 },
        { type: "sticky", x: 1960, w: 270, h: 14 },
        { type: "wind",   x: 3020, w: 340, h: 150, forceX: -0.0030 },
        { type: "moving", x: 4080, w: 130, h: 20, axis: "x", range: 56, speedHz: 0.42 },
        { type: "wall",   x: 5040, w: 48,  h: CLIMB_CONFIG.wallHeightPx + 2 },
        { type: "bounce", x: 5620, w: 90,  h: 18 },
      ],
      stars: [[480, 255], [960, 215], [1980, 235], [3020, 225], [4080, 210], [5040, 180], [5680, 145], [6080, 245]],
      eggs: [[700, 266], [1620, 266], [2680, 266], [3720, 266], [4720, 266], [5880, 266]],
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
    const obsList = (course.obstacles || []).slice().sort((a, b) => a.x - b.x);
    let cursorX = -160;
    let curY = baseY;

    // Build ground terrain segments & place each config-defined obstacle cleanly
    for (const ob of obsList) {
      if (ob.type === "slope") {
        const startX = ob.x - ob.w / 2;
        if (startX > cursorX) addSlope(world, cursorX, curY, startX, curY);
        const endY = curY - (ob.rise || 70);
        addSlope(world, startX, curY, startX + ob.w, endY);
        const flatW = ob.flatAfter || 220;
        addSlope(world, startX + ob.w, endY, startX + ob.w + flatW, endY);
        // Gentle downhill back to baseY
        addSlope(world, startX + ob.w + flatW, endY, startX + ob.w + flatW + 220, baseY);
        cursorX = startX + ob.w + flatW + 220;
        curY = baseY;
      } else if (ob.type === "gap") {
        const leftEdge = ob.x - ob.w / 2;
        const rightEdge = ob.x + ob.w / 2;
        if (leftEdge > cursorX) addSlope(world, cursorX, curY, leftEdge, curY);
        const pitY = curY + (ob.depth || 74);
        // Gentle shallow walls + soft jelly cushion at bottom (kid-friendly, never fatal!)
        addSlope(world, leftEdge, curY, leftEdge + 26, pitY);
        addSlope(world, leftEdge + 26, pitY, rightEdge - 26, pitY);
        addSlope(world, rightEdge - 26, pitY, rightEdge, curY);
        items.gaps.push({ x: ob.x, y: pitY - 8, w: ob.w - 40, h: 16, cooldown: 0 });
        staticVisuals.push({ type: "gapCushion", x: ob.x, y: pitY - 8, w: ob.w - 40, h: 16 });
        cursorX = rightEdge;
      } else {
        // Ensure continuous floor underneath non-terrain obstacles
        const neededEnd = ob.x + (ob.w || 100) + 120;
        if (neededEnd > cursorX) {
          addSlope(world, cursorX, curY, neededEnd, curY);
          cursorX = neededEnd;
        }
        const yFloor = curY;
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

    // Final runway past finish line
    addSlope(world, cursorX, curY, course.finishX + 360, curY);

    // Collectible stars from course data
    for (const [sx, sy] of (course.stars || [])) {
      items.stars.push({ x: sx, y: sy, r: 15, taken: false });
    }
    // 100% Kkoryong-Original Magic Dragon Eggs along the track!
    for (const [ex, ey] of (course.eggs || [])) {
      items.eggs.push({ x: ex, y: ey, r: ITEM_CONFIG.eggRadius, taken: false, phase: Math.random() * Math.PI * 2 });
    }
  }

  const COURSES = COURSE_DATA;

  function addSlope(world, x1, y1, x2, y2) {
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
      friction: 0.96,
      restitution: 0.06,
      label: "ground",
      collisionFilter: { category: CAT_GROUND },
    });
    World.add(world, body);
    staticVisuals.push({ type: "slope", x1, y1, x2, y2, ang, len, body });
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
  const spurtBadge = document.getElementById("spurt-badge");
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
  let activeHazard = null;      // "sticky" | "ice" | "wind" | null (real terrain handicap!)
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
  let speechBubble = { text: "", timer: 0 };

  let courseItems = { stars: [], eggs: [], droppedHoneys: [], trampolines: [], boosters: [], ceilings: [], zones: [] };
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

  function buildThreeRivals(pId) {
    const others = CHAR_IDS.filter((c) => c !== pId);
    // Guarantee ALL 3 rivals get 3 STRICTLY DISTINCT leg shapes (0 duplicates!)
    const distinctModes = shuffleArray(RIVAL_CONFIG.modes).slice(0, others.length);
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
      return {
        id: gCharId,
        isGhost: Boolean(useGhost),
        ghostTime: useGhost ? activeGhost.t : null,
        customStrokes: useGhost ? activeGhost.strokes : null,
        x: 110 - idx * 4,
        y: 270,
        yLaneOffset: -6 - idx * 7,
        alpha: useGhost ? 0.96 : 0.88 - idx * 0.06,
        angle: 0,
        mode: useGhost ? (activeGhost.m || "chaos") : distinctModes[idx],
        chaosPts: chaosVariants[idx % chaosVariants.length],
        paceBias: 0.94 + Math.random() * 0.12,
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
    document.getElementById("preset-lbl").textContent = tr("presetLbl");
    document.getElementById("p-wheel").textContent = tr("pWheel");
    document.getElementById("p-hook").textContent = tr("pHook");
    document.getElementById("p-zig").textContent = tr("pZig");
    document.getElementById("char-lbl").textContent = tr("charLbl");
    document.getElementById("restart-lbl").textContent = tr("restartLbl");
    if (redrawLbl) redrawLbl.textContent = lang === "vi" ? "Vẽ lại" : lang === "ko" ? "다시 그리기" : "다시 그리기";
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
  }

  function updateTurboUI() {
    if (appEl) appEl.classList.toggle("is-racing", raceStarted);
    syncStageCanvasSize();
    if (!turboDock || !turboBarFill || !btnTurbo || !turboBtnLbl) return;
    const racing = raceStarted && !raceFinished;
    if (padActionsDraw) padActionsDraw.hidden = racing;
    turboDock.hidden = !racing;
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
    const locked = raceStarted || raceFinished;

    if (padCol) padCol.classList.toggle("is-locked", locked);
    if (padTitleEl) padTitleEl.textContent = locked ? tr("padLockedTitle") : tr("padTitle");
    if (padWaterEl) padWaterEl.textContent = locked ? tr("padLockedWater") : tr("padWater");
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
    const baseText = tr("goStartLbl");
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

  function normalizeStrokes(rawStrokes, mode = "legs") {
    const valid = (rawStrokes || []).filter((s) => Array.isArray(s) && s.length >= 2);
    if (!valid.length) return [[{ x: -24, y: 0 }, { x: 0, y: 26 }, { x: 24, y: 0 }]];
    const perLimit = valid.length >= 3 ? 8 : valid.length === 2 ? 11 : 15;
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

    if (mode === "wheel" || mode === "chaos") {
      // Classic bold rotating wheel / polygon centered around character axle
      const capR = mode === "wheel" ? LEG_ZONE_CONFIG.wheelRadiusMax : LEG_ZONE_CONFIG.chaosRadiusMax;
      const centered = resampled.map((s) => s.map((p) => ({ x: p.x - cx, y: p.y - cy })));
      let maxR = 1;
      for (const s of centered) {
        for (const p of s) maxR = Math.max(maxR, Math.hypot(p.x, p.y));
      }
      const desiredR = Math.max(30, Math.min(capR, maxR * 0.72));
      const scale = desiredR / maxR;
      return centered.map((s) => s.map((p) => ({ x: p.x * scale, y: p.y * scale })));
    }

    // Legs & Spring: bold natural span sprouting cleanly downward from hip/waist pivot
    const scaleX = LEG_ZONE_CONFIG.maxWidth / w;
    const scaleY = LEG_ZONE_CONFIG.maxHeight / h;
    const scale = Math.min(scaleX, scaleY, 0.88);
    const minScale = Math.max(scale, Math.min(34 / Math.max(w, h), scaleX, scaleY));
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
    if (!rawPts || rawPts.length < 3) {
      return { mode: "chaos", features: { aspect: 1, closeRatio: 1, xReversals: 0, yReversals: 0, downProngs: 0, radialCV: 1 } };
    }

    // Simplify stroke gently (min 6px step) to avoid hand-jitter false reversals
    const pts = [rawPts[0]];
    for (let i = 1; i < rawPts.length; i += 1) {
      const prev = pts[pts.length - 1];
      if (Math.hypot(rawPts[i].x - prev.x, rawPts[i].y - prev.y) >= 6) {
        pts.push(rawPts[i]);
      }
    }
    if (pts[pts.length - 1] !== rawPts[rawPts.length - 1]) pts.push(rawPts[rawPts.length - 1]);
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

    // Count sharp corners (turns >= 72°) — separates sharp triangles/squares from smooth circles!
    let sharpCorners = 0;
    let prevSegAng = null;
    for (let i = 1; i < pts.length; i += 1) {
      const dx = pts[i].x - pts[i - 1].x;
      const dy = pts[i].y - pts[i - 1].y;
      if (Math.hypot(dx, dy) < 10) continue;
      const a = Math.atan2(dy, dx);
      if (prevSegAng !== null) {
        let d = Math.abs(a - prevSegAng);
        if (d > Math.PI) d = Math.PI * 2 - d;
        if (d >= 1.25) sharpCorners += 1;
      }
      prevSegAng = a;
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
    };

    // 1) Forgiving hand-drawn circle / oval -> WHEEL (smooth loop, NOT a sharp triangle/square!)
    const isClosedPolygon = closeRatio <= 0.45 && absTurn >= 3.1;
    const isSmoothWheel = absTurn >= 3.1 && closeRatio <= 0.58 && aspect >= 0.52 && aspect <= 1.95
      && radialCV <= 0.24 && sharpCorners <= 1 && xReversals <= 3 && yReversals <= 3;
    if (isSmoothWheel) {
      return { mode: "wheel", features };
    }
    // Sharp closed polygons (triangle △, square □, diamond ◇) -> CHAOS (clunky tumbling, NEVER spring!)
    if (isClosedPolygon) {
      return { mode: "chaos", features };
    }
    // 2) True OPEN zig-zag / multi-loop coil -> SPRING (requires open stroke + repeated back-and-forth!)
    const isTallZigZag = closeRatio > 0.45 && height >= width * 0.92 && xReversals >= 3;
    const isDenseCoil = closeRatio > 0.45 && xReversals >= 4;
    if (isTallZigZag || isDenseCoil) {
      return { mode: "spring", features };
    }
    // 3) Two or more downward protrusions -> LEGS
    if (downProngs >= 2) {
      return { mode: "legs", features };
    }
    // 4) Everything else -> CHAOS
    return { mode: "chaos", features };
  }

  // Multi-stroke classifier: supports drawing 2 separate legs, wheel+spokes, multi-stroke chaos, etc.!
  function classifyStrokes(rawStrokes) {
    const valid = (rawStrokes || []).filter((s) => Array.isArray(s) && s.length >= 2);
    if (!valid.length) return classifyDrawing([]);
    if (valid.length === 1) return classifyDrawing(valid[0]);

    // Check if any stroke is a clear closed round outer wheel (e.g. circle + spokes!)
    const perStroke = valid.map((s) => classifyDrawing(s));
    const wheelHit = perStroke.find((r) => r.mode === "wheel");
    if (wheelHit) {
      return { mode: "wheel", features: { ...wheelHit.features, strokeCount: valid.length } };
    }

    // Compute combined bounding box & lowest tip of each separate stroke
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

    // Count distinct downward-extending stroke tips separated horizontally -> 2+ legs!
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
    };

    // 2+ separate strokes extending downward (e.g. left leg + right leg!) -> LEGS!
    if (downProngs >= 2) {
      return { mode: "legs", features };
    }
    // Tall zig-zag / multi-coil -> SPRING (require >=3 X reversals so ordinary shapes don't false-trigger!)
    if (height >= width * 0.92 && totalXRev >= 3) {
      return { mode: "spring", features };
    }
    return { mode: "chaos", features };
  }

  function showModeBanner(modeId) {
    if (!modeBanner) return;
    const cfg = MODE_CONFIG[modeId] || MODE_CONFIG.chaos;
    modeBanner.textContent = cfg.label[lang] || cfg.label.both;
    modeBanner.style.background = cfg.color;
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

  function sfxStep() {
    tone(190 + (stridePhase > 0 ? 45 : 0), 0.06, "triangle", 0.08, 0, 130);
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
      density: (modeCfg.id === "chaos" || modeCfg.id === "wheel") ? 0.0032 : 0.0014,
      friction: modeCfg.friction,
      frictionAir: 0.012,
      restitution: modeCfg.restitution,
      label: "leg",
      collisionFilter: {
        category: CAT_PLAYER,
        mask: CAT_GROUND | CAT_OBSTACLE,
        group: -1,
      },
    });
    if (modeCfg.id === "spring") {
      // Spring MUST stay strictly vertical (NEVER spin/rotate on impact!)
      Body.setInertia(compound, Infinity);
    }

    // CRITICAL: Compute exact local hub offset from Matter's shifted center-of-mass!
    const hubOffset = Vector.sub({ x: hubX, y: hubY }, compound.position);
    const pin = Constraint.create({
      bodyA: chassis,
      pointA: { x: 0, y: hubOffsetY },
      bodyB: compound,
      pointB: hubOffset,
      stiffness: 1,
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

  function attachStrokes(rawStrokes, isPreset = false, forcedMode = null) {
    if (!world || !chassis || raceStarted || raceFinished) return;
    const validRaw = (rawStrokes || []).filter((s) => Array.isArray(s) && s.length >= 2);
    if (!validRaw.length) return;

    const classified = forcedMode
      ? { mode: forcedMode, features: { preset: true, strokeCount: validRaw.length } }
      : classifyStrokes(validRaw);
    currentMode = MODE_CONFIG[classified.mode] ? classified.mode : "chaos";
    lastFeatures = classified.features;
    const modeCfg = MODE_CONFIG[currentMode];

    // ① Always fit strokes strictly inside the under-feet Leg Zone (both freehand AND presets!)
    const normStrokes = normalizeStrokes(validRaw, currentMode);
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
    currentHubOffsetY = (currentMode === "wheel" || currentMode === "chaos")
      ? LEG_ZONE_CONFIG.wheelHubOffsetY
      : LEG_ZONE_CONFIG.hubOffsetY;

    removeCurrentLegs();

    // CRITICAL: Lift chassis above terrain so newly drawn legs NEVER spawn embedded inside the floor!
    const floorY = sampleTerrainY(chassis.position.x);
    const footClearance = (currentMode === "wheel" || currentMode === "chaos")
      ? currentHubOffsetY + currentLegRadius
      : currentHubOffsetY + maxDownY;
    const safeChassisY = floorY - footClearance - 8;
    if (chassis.position.y > safeChassisY) {
      Body.setPosition(chassis, { x: chassis.position.x, y: safeChassisY });
    }
    Body.setVelocity(chassis, { x: Math.max(0, chassis.velocity.x), y: Math.min(0, chassis.velocity.y) });
    Body.setAngle(chassis, 0);
    Body.setAngularVelocity(chassis, 0);

    const hubX = chassis.position.x;
    const hubY = chassis.position.y + currentHubOffsetY;

    legBSplitMode = false;
    if (currentMode === "wheel") {
      // TRUE DRAWN-SHAPE WHEEL: Rolls physically on the user's ACTUAL drawn curve (bumpy oval wobbles, smooth circle flies!)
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
    } else if (currentMode === "legs" && normStrokes.length >= 2) {
      // User drew 2+ separate legs! Split them directly into Leg A & Leg B so they walk independently!
      legAStrokes = normStrokes.filter((_, i) => i % 2 === 0);
      legBStrokes = normStrokes.filter((_, i) => i % 2 === 1);
      legBSplitMode = true;
      const builtA = createMultiStrokeLeg(hubX, hubY, legAStrokes, 0, modeCfg, currentHubOffsetY);
      const builtB = createMultiStrokeLeg(hubX, hubY, legBStrokes, 0, modeCfg, currentHubOffsetY);
      legA = builtA.body;
      pinA = builtA.pin;
      legB = builtB.body;
      pinB = builtB.pin;
      World.add(world, [legA, legB, pinA, pinB]);
    } else if (currentMode === "legs") {
      // Single-stroke legs (e.g. M or ^ or hook): both legs stay downward under feet (no upside-down flip!)
      legAStrokes = normStrokes;
      legBStrokes = normStrokes;
      legBSplitMode = true;
      const builtA = createMultiStrokeLeg(hubX, hubY, normStrokes, 0, modeCfg, currentHubOffsetY);
      const builtB = createMultiStrokeLeg(hubX, hubY, normStrokes, 0, modeCfg, currentHubOffsetY);
      legA = builtA.body;
      pinA = builtA.pin;
      legB = builtB.body;
      pinB = builtB.pin;
      World.add(world, [legA, legB, pinA, pinB]);
    } else {
      // Chaos: single raw polygon rotating cleanly around Kkoryong's pelvis (shows EXACT drawn △ / □ shape!)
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
    slowmoBadge.hidden = true;

    const firstStart = !hasDrawnOnce;
    hasDrawnOnce = true;
    raceStarted = true;
    swapCount += 1;
    hintBanner.hidden = true;
    updatePadActionButtons();

    showModeBanner(currentMode);

    spawnParticles(hubX, hubY, modeCfg.color, 18);
    sfxSwap();
    if (firstStart) {
      speakVoice("start");
    } else if (swapCount % 2 === 0) {
      speakVoice("swap");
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
    courseItems = { stars: [], eggs: [], droppedHoneys: [], trampolines: [], boosters: [], ceilings: [], zones: [], ices: [], stickies: [], winds: [], gaps: [], steps: [] };
    particles = [];

    // Left start wall so player never rolls off backward
    addBox(world, -30, 180, 60, 480, "#94a3b8", "#475569", "wall");

    buildCourseFromData(COURSES[courseIdx], world, courseItems);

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
    currentMode = "chaos";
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
    updateGhostBanner();
    speechBubble = { text: "", timer: 0 };
    if (appEl) appEl.classList.remove("is-racing");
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

    // Bullet-time slow motion while player is drawing multi-stroke legs mid-race!
    const editingMidRace = (isDrawing || pendingStrokes.length > 0) && raceStarted && !raceFinished;
    const timeScale = editingMidRace ? 0.14 : 1.0;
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
      const prevHazard = activeHazard;
      activeHazard = onSticky ? "sticky" : onIce ? "ice" : inWind ? "wind" : null;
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

      // Compute mode-specific real handicap multipliers (Spring beats Sticky, Legs/Spikes beat Ice & Wind! Jumbo & Rocket crush hazards!)
      const stickyActive = onSticky && currentMode !== "spring" && turboActiveSec <= 0 && !isJumbo && !isRocket;
      const stickyOmegaMult = stickyActive ? OBSTACLE_CONFIG.sticky.omegaMult : 1.0;
      const stickySpeedMult = stickyActive ? 0.22 : 1.0;
      const iceSpinMult = (onIce && !isRocket) ? (currentMode === "wheel" ? OBSTACLE_CONFIG.ice.wheelSpinMult : 1.25) : 1.0;
      const iceGripMult = (onIce && !isJumbo && !isRocket) ? (currentMode === "wheel" ? OBSTACLE_CONFIG.ice.wheelGripMult : OBSTACLE_CONFIG.ice.legGripMult) : 1.0;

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

      if (currentMode === "wheel") {
        // ⭕ TRUE DRAWN-SHAPE WHEEL: Sticks in honey (slow spin), slips & wheelspins on ice!
        const effSpeed = mCfg.speed * wheelRoundnessMult * turboMult * stickySpeedMult * iceGripMult;
        const targetW = mCfg.motorOmega * wheelRoundnessMult * turboMult * stickyOmegaMult * iceSpinMult * timeScale;
        Body.setAngularVelocity(legA, targetW);
        if (legA.angularVelocity < targetW * 0.55) {
          Body.setAngle(legA, legA.angle + targetW * 0.4);
        }
        if (legContactFrames > 0) {
          legContactFrames -= 1;
          const actualW = Math.max(0, legA.angularVelocity);
          const gripFactor = onIce ? 0.34 : stickyActive ? 0.24 : 0.72;
          const rollVx = Math.min(effSpeed, actualW * Math.max(20, currentLegRadius * gripFactor));
          if (onIce) {
            // Slippery ice inertia: low grip (slips/skids slowly when accelerating, keeps sliding momentum!)
            Body.setVelocity(chassis, {
              x: chassis.velocity.x * 0.94 + rollVx * 0.06,
              y: chassis.velocity.y,
            });
          } else if (chassis.velocity.x < rollVx) {
            Body.setVelocity(chassis, {
              x: chassis.velocity.x * 0.68 + rollVx * 0.32,
              y: chassis.velocity.y,
            });
          }
          if (chassis.velocity.x < effSpeed) {
            Body.applyForce(chassis, chassis.position, { x: mCfg.traction * turboMult * iceGripMult * stickySpeedMult * timeScale, y: 0 });
          }
        }
      } else if (currentMode === "spring") {
        // 🌀 SPRING MODE: Strictly vertical boing-jump (jumps RIGHT OVER sticky honey!)
        Body.setAngle(legA, 0);
        Body.setAngularVelocity(legA, 0);
        springTimerMs -= effMs;
        springSquash *= Math.exp(-effDt * 8);

        if (springTimerMs > 0 && springTimerMs < 150 && legContactFrames > 0) {
          springSquash = Math.min(0.32, (150 - springTimerMs) / 450);
        }
        if (legContactFrames > 0) {
          legContactFrames -= 1;
          if (chassis.velocity.x < mCfg.speed * turboMult) {
            Body.applyForce(chassis, chassis.position, { x: mCfg.traction * turboMult * timeScale, y: 0 });
          }
          if (springTimerMs <= 0 && !isDrawing) {
            springTimerMs = mCfg.jumpIntervalMs * (turboActiveSec > 0 ? 0.8 : 1.0);
            springSquash = 0;
            springJumpCount += 1;
            const fwd = Math.min(mCfg.speed * turboMult, Math.max(chassis.velocity.x + 1.2, 2.5 * turboMult));
            Body.setVelocity(chassis, { x: fwd, y: -mCfg.jumpImpulse });
            Body.setVelocity(legA, { x: fwd, y: -mCfg.jumpImpulse });
            sfxBounce();
            spawnParticles(chassis.position.x, chassis.position.y + currentLegRadius * 0.8, mCfg.color, 12);
          }
        }
      } else if (currentMode === "legs") {
        // 🦵 LEGS MODE: Grips ice & pushes through wind well, but gets bogged down in sticky honey!
        strideTimerMs -= effMs * (turboActiveSec > 0 ? 1.3 : stickyActive ? 0.45 : 1.0);
        if (strideTimerMs <= 0) {
          strideTimerMs = mCfg.strideIntervalMs;
          stridePhase = -stridePhase;
          if (legContactFrames > 0 && !isDrawing) {
            legStepCount += 1;
            const stepMax = mCfg.speed * turboMult * stickySpeedMult * iceGripMult;
            const nextVx = Math.min(stepMax, Math.max(chassis.velocity.x + 0.9 * stickySpeedMult, 2.2 * turboMult * stickySpeedMult * iceGripMult));
            const nextVy = launchGraceTimer > 0 ? chassis.velocity.y : Math.max(-2.6, Math.min(chassis.velocity.y, 2.0));
            Body.setVelocity(chassis, { x: nextVx, y: nextVy });
            Body.applyForce(chassis, chassis.position, { x: mCfg.strideForce * turboMult * stickySpeedMult * timeScale, y: 0 });
            sfxStep();
            spawnParticles(chassis.position.x - 6, chassis.position.y + currentLegRadius * 0.7, mCfg.color, 4);
          }
        }
        const targetAngA = stridePhase * (stickyActive ? 0.12 : 0.22);
        const targetAngB = -stridePhase * (stickyActive ? 0.12 : 0.22);
        const wA = Math.max(-0.07, Math.min(0.07, (targetAngA - legA.angle) * 0.14)) * timeScale;
        const wB = legB ? Math.max(-0.07, Math.min(0.07, (targetAngB - legB.angle) * 0.14)) * timeScale : 0;
        Body.setAngularVelocity(legA, wA);
        if (legB) Body.setAngularVelocity(legB, wB);
        if (legContactFrames > 0) {
          legContactFrames -= 1;
          if (chassis.velocity.x < mCfg.speed * turboMult * stickySpeedMult * iceGripMult) {
            Body.applyForce(chassis, chassis.position, { x: mCfg.traction * turboMult * stickySpeedMult * timeScale, y: 0 });
          }
          if (chassis.velocity.y < -0.5 && launchGraceTimer <= 0) {
            Body.setVelocity(chassis, { x: chassis.velocity.x, y: chassis.velocity.y * 0.35 });
          }
        }
      } else {
        // 💥 CHAOS MODE: True corner-over-corner rolling; spiky corners grip ice nicely, but stick in honey!
        const effSpeed = mCfg.speed * turboMult * stickySpeedMult * iceGripMult;
        const targetW = mCfg.motorOmega * turboMult * stickyOmegaMult * iceSpinMult * timeScale;
        Body.setAngularVelocity(legA, targetW);
        if (legA.angularVelocity < targetW * 0.55) {
          Body.setAngle(legA, legA.angle + targetW * 0.45);
        }
        if (legB) Body.setAngularVelocity(legB, targetW);
        if (legContactFrames > 0) {
          legContactFrames -= 1;
          const actualW = Math.max(0, legA.angularVelocity);
          const rollVx = Math.min(effSpeed, actualW * Math.max(20, currentLegRadius * (stickyActive ? 0.24 : 0.62)));
          if (chassis.velocity.x < rollVx) {
            Body.setVelocity(chassis, {
              x: chassis.velocity.x * 0.72 + rollVx * 0.28,
              y: chassis.velocity.y,
            });
          }
          if (chassis.velocity.x < effSpeed) {
            Body.applyForce(chassis, chassis.position, { x: mCfg.traction * turboMult * stickySpeedMult * timeScale, y: 0 });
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

      // Kid-safe guaranteed "영차!" climb boost measured by REAL horizontal progress (100% unstickable in ANY mode!)
      if (!editingMidRace) {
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

      // ③ Sticky (끈끈이): ACTUALLY STICKS wheels/legs/chaos down to 0.42 max speed + gooey bubbles!
      if (stickyActive) {
        Body.setVelocity(chassis, {
          x: Math.min(chassis.velocity.x * OBSTACLE_CONFIG.sticky.dampingX, OBSTACLE_CONFIG.sticky.maxSpeed),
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

      // ③ Wind (바람): ACTUALLY PUSHES backward (Spring in mid-air gets blown back hard; Legs resist best!)
      if (inWind && turboActiveSec <= 0) {
        const airborne = legContactFrames <= 0;
        const pushBack = currentMode === "spring" && airborne
          ? OBSTACLE_CONFIG.wind.springAirPush
          : currentMode === "legs"
            ? OBSTACLE_CONFIG.wind.legPush
            : OBSTACLE_CONFIG.wind.wheelPush;
        Body.setVelocity(chassis, {
          x: Math.max(-1.2, chassis.velocity.x - pushBack * timeScale),
          y: chassis.velocity.y,
        });
      }

      // ③ Gap cushion (틈 바닥 젤리 쿠션 — 유아용이라 빠지지 않고 퐁당 튕겨 올라옴!)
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

      if (launchGraceTimer > 0) launchGraceTimer = Math.max(0, launchGraceTimer - effDt);

      // Smart climb-aware anti-bounce:
      // - Wheel/Chaos: allow gentle natural contour-wobble (-1.9/-2.0) so bumpy ovals & polygons roll cleanly!
      // - Legs cruising on flats: 0 bouncing (-1.2); climbing when slowed: -4.2
      const nonSpringUpCap = (currentMode === "chaos" || currentMode === "wheel")
        ? (chassis.velocity.x > 1.3 ? -2.0 : -4.2)
        : (chassis.velocity.x > 1.6 ? -1.2 : -4.5);
      const maxUpVel = currentMode === "spring" ? -(MODE_CONFIG.spring.jumpImpulse + 1.2) : nonSpringUpCap;
      if (launchGraceTimer <= 0 && chassis.velocity.y < maxUpVel) {
        Body.setVelocity(chassis, { x: chassis.velocity.x, y: maxUpVel });
      }

      // Safety floor recovery (never fall endlessly off-screen)
      if (chassis.position.y > 460) {
        Body.setPosition(chassis, { x: chassis.position.x + 20, y: 210 });
        Body.setVelocity(chassis, { x: 2.5, y: -3 });
      }
    }

    Engine.update(engine, Math.max(2, effDt * 1000));

    // Keep Spring strictly upright (0 rotation) after physics step too!
    if (legA && currentMode === "spring") {
      Body.setAngle(legA, 0);
      Body.setAngularVelocity(legA, 0);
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

    // Update ALL 3 Rival Dragon Brothers (each keeps its 1 distinct leg mode for the ENTIRE race!)
    if (raceStarted && !raceFinished) {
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
        if (r.honeySlowSec > 0) obstacleMult *= 0.28;
        const baseSpd = (r.isGhost && r.ghostTime)
          ? ((course.finishX - 110) / Math.max(8, r.ghostTime))
          : (course.rivalSpeed * modeMult * r.paceBias);
        const rivalSpd = r.stunSec > 0 ? 0 : baseSpd * obstacleMult;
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

    // Smooth Cinema Camera Zoom & Tracking (character BIG & crystal clear on both mobile & desktop!)
    syncStageCanvasSize();
    const targetZoom = getTargetCameraZoom();
    currentZoom += (targetZoom - currentZoom) * CAMERA_CONFIG.zoomLerp;
    const viewWorldW = stageW / currentZoom;
    const viewWorldH = stageH / currentZoom;
    const anchorYRatio = stageH > stageW * 1.15 ? CAMERA_CONFIG.portraitAnchorYRatio : CAMERA_CONFIG.playerAnchorYRatio;
    const targetCamX = Math.max(-20, chassis.position.x - viewWorldW * CAMERA_CONFIG.playerAnchorXRatio);
    const targetCamY = Math.max(-240, Math.min(85, chassis.position.y - viewWorldH * anchorYRatio));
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

      // 4-Dragon Overtake / Overtaken rank-change drama!
      if (elapsedSec > 1.2 && playerRank !== prevPlayerRank) {
        if (playerRank > prevPlayerRank) {
          sfxOvertaken();
          speechBubble = {
            text: lang === "vi"
              ? `😱 Xuống hạng ${playerRank}! Bấm cổ vũ!`
              : lang === "ko"
                ? `😱 ${playerRank}등으로 밀렸다!! 응원 탭!`
                : `😱 ${playerRank}등! 추월당했다!! · Hạng ${playerRank}!`,
            timer: 2.0,
          };
        } else {
          sfxOvertake();
          spawnParticles(chassis.position.x, chassis.position.y - 22, "#fde047", 18);
          speechBubble = {
            text: lang === "vi"
              ? `🔥 Lên hạng ${playerRank} rồi!!`
              : lang === "ko"
                ? `🔥 역전!! ${playerRank}등 탈환!!`
                : `🔥 ${playerRank}등 탈환!! · Lên hạng ${playerRank}!`,
            timer: 2.0,
          };
        }
        prevPlayerRank = playerRank;
      }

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
    let bestY = 300;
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
      speakVoice("win");
    } else {
      winStreak = 0;
      spawnParticles(chassis.position.x, chassis.position.y - 20, "#94a3b8", 20);
      sfxLose();
      speakVoice("lose");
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
    const baseY = Math.max(H * 0.56, Math.min(H, horizonY));
    // 1) Rich multi-stop sky gradient
    const sky = rctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, course.skyTop);
    sky.addColorStop(0.62, course.skyBot);
    sky.addColorStop(1, "#ffffff");
    rctx.fillStyle = sky;
    rctx.fillRect(0, 0, W, H);

    rctx.save();
    if (course.id === "rainbow") {
      // Rotating happy sun in upper-right sky
      const sunX = W - 76;
      const sunY = 62;
      rctx.save();
      rctx.translate(sunX, sunY);
      rctx.rotate(nowSec * 0.25);
      rctx.strokeStyle = "rgba(254, 240, 138, 0.75)";
      rctx.lineWidth = 4;
      rctx.lineCap = "round";
      for (let i = 0; i < 10; i += 1) {
        const a = (Math.PI * 2 * i) / 10;
        rctx.beginPath();
        rctx.moveTo(Math.cos(a) * 28, Math.sin(a) * 28);
        rctx.lineTo(Math.cos(a) * 40, Math.sin(a) * 40);
        rctx.stroke();
      }
      rctx.restore();
      rctx.fillStyle = "#fde047";
      rctx.beginPath();
      rctx.arc(sunX, sunY, 22, 0, Math.PI * 2);
      rctx.fill();

      // Giant soft 6-band pastel rainbow arch (slow parallax, anchored cleanly to horizon!)
      const rbX = ((270 - camX * 0.06) % (W + 460) + (W + 460)) % (W + 460) - 180;
      const rbColors = ["#fda4af", "#fdba74", "#fde047", "#86efac", "#7dd3fc", "#c4b5fd"];
      const rbRadius = Math.max(210, Math.min(340, baseY * 0.72));
      rctx.save();
      rctx.globalAlpha = 0.42;
      rbColors.forEach((col, idx) => {
        rctx.strokeStyle = col;
        rctx.lineWidth = 10;
        rctx.beginPath();
        rctx.arc(rbX, baseY - 12, rbRadius - idx * 10, Math.PI, 0);
        rctx.stroke();
      });
      rctx.restore();

      // Floating colorful hot-air balloons
      const balloonCols = ["#f43f5e", "#f59e0b", "#38bdf8", "#a855f7"];
      const balloonCount = Math.max(4, Math.ceil(W / 200) + 1);
      for (let i = 0; i < balloonCount; i += 1) {
        const bx = ((i * 210 + 90 - camX * 0.12) % (W + 240) + (W + 240)) % (W + 240) - 80;
        const by = 68 + (i % 2) * 38 + Math.sin(nowSec * 1.4 + i * 2) * 6;
        rctx.fillStyle = balloonCols[i % balloonCols.length];
        rctx.beginPath();
        rctx.arc(bx, by, 16, 0, Math.PI * 2);
        rctx.fill();
        rctx.fillStyle = "rgba(255,255,255,0.35)";
        rctx.beginPath();
        rctx.arc(bx - 4, by - 4, 6, 0, Math.PI * 2);
        rctx.fill();
        rctx.strokeStyle = "#92400e";
        rctx.lineWidth = 1.4;
        rctx.beginPath();
        rctx.moveTo(bx - 5, by + 15); rctx.lineTo(bx - 3, by + 23);
        rctx.moveTo(bx + 5, by + 15); rctx.lineTo(bx + 3, by + 23);
        rctx.stroke();
        rctx.fillStyle = "#b45309";
        rctx.fillRect(bx - 5, by + 22, 10, 6);
      }
    } else if (course.id === "donut") {
      // Twinkling candy sprinkles in sky
      const sprCols = ["#f472b6", "#fbbf24", "#34d399", "#38bdf8", "#ffffff"];
      const sprCount = Math.max(18, Math.ceil(W / 32));
      for (let i = 0; i < sprCount; i += 1) {
        const sx = ((i * 93 - camX * 0.08) % (W + 60) + (W + 60)) % (W + 60) - 20;
        const sy = 26 + ((i * 47) % Math.max(140, Math.round(baseY * 0.55)));
        rctx.save();
        rctx.translate(sx, sy);
        rctx.rotate(i * 0.8 + nowSec * 0.4);
        rctx.fillStyle = sprCols[i % sprCols.length];
        rctx.globalAlpha = 0.65;
        rctx.fillRect(-4, -1.6, 8, 3.2);
        rctx.restore();
      }
      // Floating pastel donuts in far sky
      const icingCols = ["#f472b6", "#fb923c", "#a78bfa"];
      const donutCount = Math.max(3, Math.ceil(W / 240) + 1);
      for (let i = 0; i < donutCount; i += 1) {
        const dx = ((i * 250 + 110 - camX * 0.1) % (W + 260) + (W + 260)) % (W + 260) - 80;
        const dy = 74 + (i % 2) * 38 + Math.sin(nowSec * 1.3 + i) * 5;
        rctx.fillStyle = "#f59e0b";
        rctx.beginPath(); rctx.arc(dx, dy, 22, 0, Math.PI * 2); rctx.fill();
        rctx.fillStyle = icingCols[i % icingCols.length];
        rctx.beginPath(); rctx.arc(dx, dy, 18, 0, Math.PI * 2); rctx.fill();
        rctx.fillStyle = course.skyBot;
        rctx.beginPath(); rctx.arc(dx, dy, 7, 0, Math.PI * 2); rctx.fill();
      }
    } else {
      // Legend Course: Golden crescent moon + twinkling stars + fairytale castle silhouettes!
      rctx.fillStyle = "#fef08a";
      rctx.beginPath(); rctx.arc(W - 76, 56, 22, 0, Math.PI * 2); rctx.fill();
      rctx.fillStyle = course.skyTop;
      rctx.beginPath(); rctx.arc(W - 67, 50, 19, 0, Math.PI * 2); rctx.fill();

      const starCount = Math.max(24, Math.ceil(W / 24));
      for (let i = 0; i < starCount; i += 1) {
        const sx = ((i * 89 - camX * 0.05) % (W + 40) + (W + 40)) % (W + 40) - 10;
        const sy = 18 + ((i * 53) % Math.max(135, Math.round(baseY * 0.55)));
        const tw = 0.4 + 0.6 * Math.abs(Math.sin(nowSec * 2.2 + i));
        rctx.fillStyle = `rgba(254, 249, 195, ${tw.toFixed(2)})`;
        rctx.beginPath(); rctx.arc(sx, sy, 1.5 + (i % 3) * 0.8, 0, Math.PI * 2); rctx.fill();
      }
      // Distant fairytale castles anchored cleanly to horizon
      const castleCount = Math.max(3, Math.ceil(W / 280) + 1);
      for (let i = 0; i < castleCount; i += 1) {
        const cx = ((i * 290 + 130 - camX * 0.16) % (W + 320) + (W + 320)) % (W + 320) - 110;
        rctx.fillStyle = "rgba(109, 40, 217, 0.24)";
        rctx.fillRect(cx - 28, baseY - 145, 56, 75);
        rctx.fillRect(cx - 38, baseY - 170, 18, 100);
        rctx.fillRect(cx + 20, baseY - 170, 18, 100);
        rctx.fillRect(cx - 10, baseY - 195, 20, 125);
        rctx.fillStyle = "rgba(245, 158, 11, 0.45)";
        // Spire roofs
        for (const [rx, ry, rw] of [[cx - 29, baseY - 170, 12], [cx + 29, baseY - 170, 12], [cx, baseY - 195, 14]]) {
          rctx.beginPath();
          rctx.moveTo(rx - rw, ry);
          rctx.lineTo(rx, ry - 26);
          rctx.lineTo(rx + rw, ry);
          rctx.closePath();
          rctx.fill();
        }
      }
    }

    // 2) Fluffy multi-puff parallax clouds (all 3 courses)
    rctx.fillStyle = "rgba(255,255,255,0.82)";
    const cloudCount = Math.max(6, Math.ceil((W + 240) / 195) + 1);
    for (let i = 0; i < cloudCount; i += 1) {
      const cx = ((i * 195 - camX * 0.2) % (W + 240) + (W + 240)) % (W + 240) - 90;
      const cy = 36 + (i % 3) * 38;
      rctx.beginPath();
      rctx.arc(cx, cy, 19, 0, Math.PI * 2);
      rctx.arc(cx + 20, cy - 7, 25, 0, Math.PI * 2);
      rctx.arc(cx + 44, cy, 18, 0, Math.PI * 2);
      rctx.fill();
    }

    // 3) Back layered rolling hills (0.28x parallax) + themed hilltop landmarks anchored cleanly behind road!
    const backHillCol = course.id === "rainbow" ? "#86efac" : course.id === "donut" ? "#f9a8d4" : "#c4b5fd";
    const frontHillCol = course.id === "rainbow" ? "#4ade80" : course.id === "donut" ? "#f472b6" : "#a78bfa";
    const hillSpan = W + 300;
    const hillCount = Math.max(6, Math.ceil(hillSpan / 220) + 1);
    rctx.fillStyle = backHillCol;
    for (let i = 0; i < hillCount; i += 1) {
      const hx = ((i * 220 - camX * 0.28) % hillSpan + hillSpan) % hillSpan - 110;
      rctx.beginPath();
      rctx.arc(hx, baseY + 28, 138, Math.PI, 0);
      rctx.fill();

      // Cute landmark perched on every 2nd hill!
      if (i % 2 === 0) {
        const ly = baseY - 106;
        if (course.id === "rainbow") {
          // Turning fairytale windmill!
          rctx.fillStyle = "#fef3c7";
          rctx.fillRect(hx - 7, ly - 24, 14, 28);
          rctx.fillStyle = "#ef4444";
          rctx.beginPath(); rctx.arc(hx, ly - 24, 8, Math.PI, 0); rctx.fill();
          rctx.save();
          rctx.translate(hx, ly - 22);
          rctx.rotate(nowSec * 1.1 + i);
          rctx.strokeStyle = "#92400e";
          rctx.lineWidth = 2.6;
          for (let b = 0; b < 4; b += 1) {
            rctx.rotate(Math.PI / 2);
            rctx.beginPath(); rctx.moveTo(0, 0); rctx.lineTo(0, -18); rctx.stroke();
            rctx.fillStyle = "rgba(255,255,255,0.9)";
            rctx.fillRect(1, -17, 5, 11);
          }
          rctx.restore();
        } else if (course.id === "donut") {
          // Giant pastel swirl lollipop!
          rctx.strokeStyle = "#ffffff";
          rctx.lineWidth = 3;
          rctx.beginPath(); rctx.moveTo(hx, ly + 4); rctx.lineTo(hx, ly - 26); rctx.stroke();
          rctx.fillStyle = i % 4 === 0 ? "#fb7185" : "#38bdf8";
          rctx.beginPath(); rctx.arc(hx, ly - 32, 13, 0, Math.PI * 2); rctx.fill();
          rctx.strokeStyle = "#ffffff";
          rctx.lineWidth = 2;
          rctx.beginPath(); rctx.arc(hx, ly - 32, 7, 0, Math.PI * 1.6); rctx.stroke();
        } else {
          // Glowing crystal spire!
          rctx.fillStyle = "#fde047";
          rctx.beginPath();
          rctx.moveTo(hx - 7, ly + 4); rctx.lineTo(hx, ly - 28); rctx.lineTo(hx + 7, ly + 4);
          rctx.closePath(); rctx.fill();
        }
        rctx.fillStyle = backHillCol;
      }
    }

    // 4) Mid foreground rolling hills (0.45x parallax)
    rctx.fillStyle = frontHillCol;
    rctx.globalAlpha = 0.55;
    const frontSpan = W + 280;
    const frontCount = Math.max(6, Math.ceil(frontSpan / 210) + 1);
    for (let i = 0; i < frontCount; i += 1) {
      const hx = ((i * 210 + 95 - camX * 0.45) % frontSpan + frontSpan) % frontSpan - 100;
      rctx.beginPath();
      rctx.arc(hx, baseY + 52, 118, Math.PI, 0);
      rctx.fill();
    }
    // Fill solid meadow band below hills so tall portrait screens never have a white gap behind slopes
    if (baseY + 24 < H) {
      rctx.globalAlpha = 0.45;
      rctx.fillStyle = backHillCol;
      rctx.fillRect(0, baseY + 18, W, H - baseY);
    }
    rctx.restore();
  }

  function renderTrackScenery(course, viewWorldW = 540) {
    // Rich world-space trackside props: festival bunting, trees/mushrooms/candies/crystals & distance mileposts!
    const visStart = Math.max(0, Math.floor((camX - 180) / 260) * 260);
    const visEnd = Math.min(course.finishX - 140, camX + viewWorldW + 220);

    // 1) Festive colorful triangle bunting garland strung behind the track!
    const flagCols = ["#f43f5e", "#f59e0b", "#fde047", "#34d399", "#38bdf8", "#a855f7"];
    for (let px = visStart; px <= visEnd; px += 260) {
      const py = sampleTerrainY(px);
      const nx = px + 260;
      const ny = sampleTerrainY(nx);
      // Wooden/candy garland poles
      rctx.fillStyle = course.id === "donut" ? "#f472b6" : course.id === "legend" ? "#fbbf24" : "#d97706";
      rctx.fillRect(px - 3, py - 92, 6, 94);
      if (nx <= course.finishX) {
        rctx.strokeStyle = "rgba(255,255,255,0.75)";
        rctx.lineWidth = 2;
        rctx.beginPath();
        rctx.moveTo(px, py - 88);
        rctx.quadraticCurveTo((px + nx) / 2, Math.min(py, ny) - 64, nx, ny - 88);
        rctx.stroke();
        // Hanging pennant flags
        for (let k = 1; k <= 5; k += 1) {
          const t = k / 6;
          const fx = px + (nx - px) * t;
          const sag = 4 * t * (1 - t) * 24;
          const fy = py + (ny - py) * t - 88 + sag;
          rctx.fillStyle = flagCols[(Math.floor(px / 260) + k) % flagCols.length];
          rctx.beginPath();
          rctx.moveTo(fx - 7, fy);
          rctx.lineTo(fx + 7, fy);
          rctx.lineTo(fx, fy + 14);
          rctx.closePath();
          rctx.fill();
        }
      }

      // Cute themed roadside tree / candy / crystal bush between poles
      const propX = px + 125;
      const propY = sampleTerrainY(propX);
      if (course.id === "rainbow") {
        // Puffy storybook tree + red spotted mushroom
        rctx.fillStyle = "#b45309";
        rctx.fillRect(propX - 5, propY - 34, 10, 36);
        rctx.fillStyle = "#16a34a";
        rctx.beginPath();
        rctx.arc(propX, propY - 46, 20, 0, Math.PI * 2);
        rctx.arc(propX - 13, propY - 36, 14, 0, Math.PI * 2);
        rctx.arc(propX + 13, propY - 36, 14, 0, Math.PI * 2);
        rctx.fill();
        // Red mushroom
        rctx.fillStyle = "#fef3c7";
        rctx.fillRect(propX + 24, propY - 12, 6, 12);
        rctx.fillStyle = "#ef4444";
        rctx.beginPath(); rctx.arc(propX + 27, propY - 12, 9, Math.PI, 0); rctx.fill();
        rctx.fillStyle = "#ffffff";
        rctx.beginPath(); rctx.arc(propX + 25, propY - 16, 2, 0, Math.PI * 2); rctx.arc(propX + 30, propY - 15, 1.8, 0, Math.PI * 2); rctx.fill();
      } else if (course.id === "donut") {
        // Candy tree + marshmallow puff
        rctx.fillStyle = "#ffffff";
        rctx.fillRect(propX - 4, propY - 36, 8, 38);
        rctx.fillStyle = "#ec4899";
        rctx.beginPath(); rctx.arc(propX, propY - 44, 18, 0, Math.PI * 2); rctx.fill();
        rctx.strokeStyle = "#fde047";
        rctx.lineWidth = 3;
        rctx.beginPath(); rctx.arc(propX, propY - 44, 10, 0, Math.PI * 1.4); rctx.stroke();
      } else {
        // Glowing golden crystal cluster
        rctx.fillStyle = "#8b5cf6";
        rctx.beginPath(); rctx.moveTo(propX - 10, propY); rctx.lineTo(propX - 3, propY - 36); rctx.lineTo(propX + 6, propY); rctx.fill();
        rctx.fillStyle = "#fde047";
        rctx.beginPath(); rctx.moveTo(propX + 2, propY); rctx.lineTo(propX + 11, propY - 26); rctx.lineTo(propX + 18, propY); rctx.fill();
      }
    }

    // 2) Cute distance signposts every 1000px ("1000m" -> "25%", "50%", "75%" progress!)
    for (let dist = 1000; dist < course.finishX - 300; dist += 1000) {
      if (dist < camX - 100 || dist > camX + raceCanvas.width + 100) continue;
      const sy = sampleTerrainY(dist);
      rctx.fillStyle = "#78350f";
      rctx.fillRect(dist - 3, sy - 46, 6, 48);
      rctx.fillStyle = "#fffbeb";
      rctx.strokeStyle = "#f59e0b";
      rctx.lineWidth = 2.2;
      rctx.beginPath();
      rctx.roundRect(dist - 26, sy - 66, 52, 22, 6);
      rctx.fill();
      rctx.stroke();
      rctx.fillStyle = "#92400e";
      rctx.font = "900 10.5px sans-serif";
      rctx.textAlign = "center";
      rctx.fillText(`${Math.round((dist / course.finishX) * 100)}% →`, dist, sy - 51);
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

    // Lush 3-Theme Storybook Multi-Layer Parallax Background!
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

    // Draw Finish Gate (Checkered Banner + Snappable Red/Gold Finish Tape!)
    const fx = course.finishX;
    const fy = sampleTerrainY(fx);
    rctx.fillStyle = "#ffffff";
    rctx.fillRect(fx - 6, fy - 150, 12, 155);
    for (let r = 0; r < 4; r += 1) {
      for (let c = 0; c < 6; c += 1) {
        rctx.fillStyle = (r + c) % 2 === 0 ? "#111827" : "#ffffff";
        rctx.fillRect(fx + 6 + c * 11, fy - 148 + r * 11, 11, 11);
      }
    }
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

    // Draw terrain & obstacles
    for (const v of staticVisuals) {
      if (v.type === "slope") {
        // Fill below slope cleanly to bottom
        rctx.fillStyle = course.groundBody;
        rctx.beginPath();
        rctx.moveTo(v.x1, v.y1);
        rctx.lineTo(v.x2, v.y2);
        rctx.lineTo(v.x2, v.y2 + 720);
        rctx.lineTo(v.x1, v.y1 + 720);
        rctx.closePath();
        rctx.fill();
        // Top grass/frosting stripe
        rctx.strokeStyle = course.groundTop;
        rctx.lineWidth = 14;
        rctx.lineCap = "round";
        rctx.beginPath();
        rctx.moveTo(v.x1, v.y1 + 4);
        rctx.lineTo(v.x2, v.y2 + 4);
        rctx.stroke();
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
      }
    }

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

    // Layer 1 (Back): Leg B (semi-transparent behind body)
    if (legB && legBStrokes.length) {
      rctx.save();
      rctx.globalAlpha = LEG_RENDER_CONFIG.legBackAlpha;
      rctx.translate(hubX, hubY);
      const backAng = (currentMode === "legs" || legBSplitMode) ? legB.angle : legB.angle + Math.PI;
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

    // Anime comic speedlines during Comeback Rainbow Turbo!
    if (raceStarted && !raceFinished && turboActiveSec > 0) {
      rctx.save();
      const t = performance.now() * 0.025;
      rctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
      rctx.lineWidth = 3;
      rctx.lineCap = "round";
      for (let i = 0; i < 9; i += 1) {
        const ly = 26 + ((i * 41 + t * 18) % (H - 52));
        const lx = W - ((t * 42 + i * 97) % (W + 140));
        rctx.beginPath();
        rctx.moveTo(lx, ly);
        rctx.lineTo(lx + 68 + (i % 3) * 24, ly);
        rctx.stroke();
      }
      rctx.restore();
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
    if (raceStarted || raceFinished) return;
    pendingStrokes = [];
    rawStroke = [];
    isDrawing = false;
    slowmoBadge.hidden = true;
    updatePadActionButtons();
    if (currentLegStrokes.length) drawPadThumbnail();
    else clearDrawPad();
  }

  function applyPendingStrokes() {
    if (!pendingStrokes.length || raceStarted || raceFinished) return;
    attachStrokes(pendingStrokes, false, null);
  }

  drawCanvas.addEventListener("pointerdown", (e) => {
    if (raceStarted || raceFinished) return;
    e.preventDefault();
    drawCanvas.setPointerCapture(e.pointerId);
    isDrawing = true;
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
    if (rawStroke.length >= 2) {
      pendingStrokes.push(rawStroke.slice());
    }
    rawStroke = [];
    renderPendingPad();
    updatePadActionButtons();
  }

  drawCanvas.addEventListener("pointerup", finishStroke);
  drawCanvas.addEventListener("pointercancel", finishStroke);

  if (btnClearPad) btnClearPad.addEventListener("click", clearPendingStrokes);
  if (btnGoPad) btnGoPad.addEventListener("click", applyPendingStrokes);
  if (btnTurbo) btnTurbo.addEventListener("click", () => triggerCheerOrTurbo(false));
  raceCanvas.addEventListener("pointerdown", () => {
    if (raceStarted && !raceFinished) triggerCheerOrTurbo(false);
  });
  window.addEventListener("keydown", (e) => {
    if (e.code === "Space" && raceStarted && !raceFinished) {
      e.preventDefault();
      triggerCheerOrTurbo(false);
    }
  });

  // ===== UI BUTTON WIRING =====
  document.querySelectorAll(".preset-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (raceStarted || raceFinished) return;
      const key = btn.dataset.preset;
      if (PRESETS[key]) attachStrokes([PRESETS[key]], true, PRESET_MODE_MAP[key] || null);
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
    btn.addEventListener("click", () => initCourse(Number(btn.dataset.course)));
  });

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      lang = btn.dataset.lang;
      try { localStorage.setItem("kkoryong-draw-lang", lang); } catch (_) {}
      updateAllText();
    });
  });

  soundBtn.addEventListener("click", () => {
    soundOn = !soundOn;
    try { localStorage.setItem("kkoryong-draw-sound", soundOn ? "1" : "0"); } catch (_) {}
    soundBtn.textContent = soundOn ? "🔊" : "🔇";
    if (soundOn) sfxSwap();
  });

  document.getElementById("btn-restart-top").addEventListener("click", () => initCourse(courseIdx));
  if (btnRestartRace) btnRestartRace.addEventListener("click", () => initCourse(courseIdx));
  document.getElementById("btn-retry").addEventListener("click", () => initCourse(courseIdx));
  document.getElementById("btn-next-course").addEventListener("click", () => initCourse((courseIdx + 1) % COURSES.length));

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
        playerWon,
        playerX: Math.round(chassis ? chassis.position.x : 0),
        playerY: Math.round(chassis ? chassis.position.y : 0),
        rivalX: Math.round(rivalState ? rivalState.x : 0),
        rivalMode: rivalState ? rivalState.mode : "wheel",
        rivalSwapCount: rivals.reduce((acc, r) => acc + (r.swapCount || 0), 0),
        playerRank,
        rivals: rivals.map((r) => ({ id: r.id, mode: r.mode, x: Math.round(r.x), swapCount: r.swapCount })),
        standings: getStandings().map((s) => ({ rank: s.rank, id: s.id, isMe: s.isMe, mode: s.mode, x: Math.round(s.x) })),
        finishX: COURSES[courseIdx].finishX,
        starsCollected,
        swapCount,
        currentMode,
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
        climbAssistCount,
        activeItemType,
        activeItemSec: Number(activeItemSec.toFixed(2)),
        itemsCollected,
        itemHistory: itemHistory.slice(),
        eggCount: (courseItems.eggs || []).length,
        droppedHoneyCount: (courseItems.droppedHoneys || []).length,
        hasGhost: Boolean(activeGhost),
        lastLegTitle,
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
      if (PRESETS[name]) attachStrokes([PRESETS[name]], true, PRESET_MODE_MAP[name] || null);
    },
    drawCustomStroke: (pts) => attachStrokes([pts], false, null),
    drawCustomStrokes: (strokesArr) => attachStrokes(strokesArr, false, null),
    applyPendingStrokes,
    clearPendingStrokes,
    teleportTo: (x, y) => {
      const targetY = typeof y === "number" ? y : sampleTerrainY(x) - currentHubOffsetY - currentLegRadius - 6;
      const dx = x - chassis.position.x;
      const dy = targetY - chassis.position.y;
      Body.translate(chassis, { x: dx, y: dy });
      if (legA) Body.translate(legA, { x: dx, y: dy });
      if (legB) Body.translate(legB, { x: dx, y: dy });
      Body.setVelocity(chassis, { x: 0, y: 0 });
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

  initCourse(courseIdx);
  requestAnimationFrame(loop);
})();
