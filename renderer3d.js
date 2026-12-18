/* ============================================================================
 * 꼬룡이 그려서 달린다! — V22 TRUE 2.5D Three.js WebGL Renderer (Scribble Rider Engine)
 * - 100% Real 3D Perspective Oblique Camera + Real-Time Sunlight & Shadows
 * - True 3D Sculpted Multi-Biome Sky-Track, Viaduct Pillars, Portal Arch Gates & Ocean
 * - True 3D Thick Extruded Twin-Axle Drawn Legs/Wheels/Spiders (synced to Matter.js!)
 * - 100% Original Kkoryong 4 Dragon Brother PNGs rendered in 3D lanes (Rule 17)
 * ============================================================================ */
(() => {
  "use strict";

  const S = 0.05; // 20px = 1.0 Three.js unit (crisp shadow precision & 0 Z-fighting)
  const ROAD_W = 10.4; // Wide 3D track width across Z (-5.2 .. +5.2) so all 4 racers have spacious lanes!
  const DECK_H = 2.0; // Thick sculpted 3D elevated viaduct slab

  const BIOME_STYLES = {
    asphalt:  { side: 0x94a3b8, stripe: 0x0ea5e9, pillar: 0x64748b, curb: 0xe2e8f0 },
    uphill:   { side: 0xd97706, stripe: 0xfef08a, pillar: 0x92400e, curb: 0xfde68a },
    cliff:    { side: 0x334155, stripe: 0xfacc15, pillar: 0x1e293b, curb: 0xfacc15 },
    water:    { side: 0x0284c7, stripe: 0x7dd3fc, pillar: 0x0369a1, curb: 0xbae6fd },
    downhill: { side: 0x1d4ed8, stripe: 0xfde047, pillar: 0x1e3a8a, curb: 0x7dd3fc },
    donut:    { side: 0xf59e0b, stripe: 0xf472b6, pillar: 0xdb2777, curb: 0xfbcfe8 },
    legend:   { side: 0x4c1d95, stripe: 0xfbbf24, pillar: 0x312e81, curb: 0xfde047 },
  };

  let ready = false;
  let glCanvas = null;
  let renderer = null;
  let scene = null;
  let camera = null;
  let dirLight = null;
  let hemiLight = null;

  let courseGroup = null;
  let envGroup = null;
  let dynamicGroup = null;
  let playerGroup = null;
  let playerSprite = null;
  let playerOutlineSprite = null;
  let playerShadow = null;
  let playerCrown = null;
  let playerBubble = null;
  let playerLegAGroup = null;
  let playerLegBGroup = null;
  let playerAxle = null;
  let legSignature = "";

  let rivalNodes = [];
  let starMeshes = [];
  let eggMeshes = [];
  let movingMeshes = [];
  let honeyMeshes = [];
  let waterSurfaces = [];
  let buoyMeshes = [];
  let floatingIslands = [];
  let cloudMeshes = [];
  let balloonMeshes = [];
  let sailboatMeshes = [];
  let oceanMesh = null;
  let oceanTex = null;
  let downhillTex = null;
  let finishTapeMesh = null;
  let stormCloudGroup = null;
  let particlePool = [];

  const charTextures = {};
  const charOutlineTextures = {};
  const roadTextures = {};
  const gateCache = new Map();

  let currentCourseId = "rainbow";
  let camSmoothX = 6;
  let camSmoothY = -12;
  let lastW = 0;
  let lastH = 0;

  function wx(px) { return px * S; }
  function wy(py) { return -py * S; }

  // ===== PROCEDURAL HIGH-RES 3D ROAD TEXTURES =====
  function makeRoadTexture(theme) {
    if (roadTextures[theme]) return roadTextures[theme];
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");

    if (theme === "asphalt") {
      ctx.fillStyle = "#334155";
      ctx.fillRect(0, 0, 256, 256);
      // Subtle tarmac grain
      ctx.fillStyle = "rgba(255,255,255,0.04)";
      for (let i = 0; i < 160; i += 1) {
        ctx.fillRect((i * 53) % 256, (i * 97) % 256, 4, 4);
      }
      // Red & white Formula racing kerbs along top & bottom edges (Z edges!)
      for (let x = 0; x < 256; x += 32) {
        ctx.fillStyle = (x / 32) % 2 === 0 ? "#ef4444" : "#ffffff";
        ctx.fillRect(x, 0, 32, 22);
        ctx.fillRect(x, 234, 32, 22);
      }
      // Crisp white dashed racing centerlines (2 lanes)
      ctx.fillStyle = "rgba(255,255,255,0.92)";
      ctx.fillRect(24, 122, 92, 12);
      ctx.fillRect(156, 122, 80, 12);
      ctx.fillStyle = "rgba(255,255,255,0.35)";
      ctx.fillRect(0, 26, 256, 4);
      ctx.fillRect(0, 226, 256, 4);
    } else if (theme === "uphill") {
      // Warm amber stone & wooden ribbed climbing stairs!
      ctx.fillStyle = "#f59e0b";
      ctx.fillRect(0, 0, 256, 256);
      for (let x = 0; x < 256; x += 32) {
        ctx.fillStyle = "#d97706";
        ctx.fillRect(x, 18, 12, 220);
        ctx.fillStyle = "#fef08a";
        ctx.fillRect(x + 12, 18, 5, 220);
      }
      // Side stone border rails
      ctx.fillStyle = "#92400e";
      ctx.fillRect(0, 0, 256, 20);
      ctx.fillRect(0, 236, 256, 20);
      ctx.fillStyle = "#fde68a";
      ctx.fillRect(0, 18, 256, 5);
      ctx.fillRect(0, 233, 256, 5);
    } else if (theme === "cliff") {
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(0, 0, 256, 256);
      // Bold diagonal black & yellow hazard stripes!
      ctx.fillStyle = "#facc15";
      for (let i = -256; i < 512; i += 64) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i + 32, 0);
        ctx.lineTo(i - 96, 256);
        ctx.lineTo(i - 128, 256);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(0, 0, 256, 16);
      ctx.fillRect(0, 240, 256, 16);
    } else if (theme === "water") {
      // Bright tiled sky-pool floor beneath translucent water waves!
      ctx.fillStyle = "#0284c7";
      ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = "rgba(186, 230, 253, 0.45)";
      ctx.lineWidth = 4;
      for (let x = 0; x <= 256; x += 32) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 256); ctx.stroke();
      }
      for (let y = 0; y <= 256; y += 32) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke();
      }
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, 256, 18);
      ctx.fillRect(0, 238, 256, 18);
    } else if (theme === "downhill") {
      // Electric sky-blue boost track with bright golden >>> chevrons!
      const g = ctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, "#0369a1");
      g.addColorStop(0.2, "#0ea5e9");
      g.addColorStop(0.8, "#0ea5e9");
      g.addColorStop(1, "#0369a1");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
      // Glowing gold chevrons
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 18;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (let x = 36; x < 256; x += 128) {
        ctx.beginPath();
        ctx.moveTo(x, 42);
        ctx.lineTo(x + 62, 128);
        ctx.lineTo(x, 214);
        ctx.stroke();
      }
      // Bright cyan guard kerbs
      ctx.fillStyle = "#e0f2fe";
      ctx.fillRect(0, 0, 256, 16);
      ctx.fillRect(0, 240, 256, 16);
    } else if (theme === "donut") {
      // Glossy strawberry pink frosting with rainbow sprinkles!
      ctx.fillStyle = "#f472b6";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#fbcfe8";
      ctx.fillRect(0, 0, 256, 22);
      ctx.fillRect(0, 234, 256, 22);
      const cols = ["#fef08a", "#38bdf8", "#4ade80", "#ffffff", "#fb923c"];
      for (let i = 0; i < 42; i += 1) {
        ctx.save();
        ctx.translate((i * 59 + 18) % 240, 32 + ((i * 83) % 192));
        ctx.rotate(i * 0.7);
        ctx.fillStyle = cols[i % cols.length];
        ctx.fillRect(-10, -3.5, 20, 7);
        ctx.restore();
      }
    } else {
      // Legend Royal Violet Starlight Marble with gold racing lanes!
      ctx.fillStyle = "#5b21b6";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#fbbf24";
      ctx.fillRect(0, 0, 256, 20);
      ctx.fillRect(0, 236, 256, 20);
      ctx.fillStyle = "rgba(254, 240, 138, 0.85)";
      ctx.fillRect(28, 122, 92, 12);
      ctx.fillRect(156, 122, 76, 12);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
    roadTextures[theme] = tex;
    if (theme === "downhill") downhillTex = tex;
    return tex;
  }

  function makeOceanTexture() {
    if (oceanTex) return oceanTex;
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#0284c7";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 40; i += 1) {
      ctx.fillStyle = i % 2 === 0 ? "rgba(125, 211, 252, 0.36)" : "rgba(255, 255, 255, 0.28)";
      ctx.beginPath();
      ctx.roundRect((i * 61) % 230, (i * 43) % 245, 26 + (i % 3) * 14, 5, 3);
      ctx.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(36, 20);
    if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
    oceanTex = tex;
    return tex;
  }

  function makeSignTexture(text, bgColor) {
    const key = `${text}|${bgColor}`;
    if (gateCache.has(key)) return gateCache.get(key);
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 128;
    const ctx = c.getContext("2d");
    ctx.fillStyle = bgColor || "#0ea5e9";
    ctx.beginPath();
    ctx.roundRect(10, 10, 492, 108, 34);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 10;
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 50px 'Pretendard', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = "rgba(0,0,0,0.35)";
    ctx.shadowBlur = 8;
    ctx.fillText(text, 256, 66);
    const tex = new THREE.CanvasTexture(c);
    if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
    gateCache.set(key, tex);
    return tex;
  }

  function makeCheckeredTexture() {
    const key = "__checkered__";
    if (gateCache.has(key)) return gateCache.get(key);
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 96;
    const ctx = c.getContext("2d");
    for (let r = 0; r < 3; r += 1) {
      for (let col = 0; col < 8; col += 1) {
        ctx.fillStyle = (r + col) % 2 === 0 ? "#111827" : "#ffffff";
        ctx.fillRect(col * 32, r * 32, 32, 32);
      }
    }
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, 248, 88);
    const tex = new THREE.CanvasTexture(c);
    if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
    gateCache.set(key, tex);
    return tex;
  }

  function getCharTextures(charId, imgEl) {
    if (charTextures[charId]) return { main: charTextures[charId], outline: charOutlineTextures[charId] };

    // Always try both JS Image object AND already-loaded DOM <img> button (100% immune to CORS/cache race!)
    let srcImg = (imgEl && imgEl.complete && imgEl.naturalWidth > 0) ? imgEl : null;
    if (!srcImg && typeof document !== "undefined") {
      const domImg = document.querySelector(`.char-btn[data-char="${charId}"] img`);
      if (domImg && domImg.complete && domImg.naturalWidth > 0) srcImg = domImg;
    }
    if (!srcImg) return null;

    // Crisp original official sprite texture (Rule 17 — zero modification!)
    let tex = null;
    try {
      const mainC = document.createElement("canvas");
      mainC.width = 256;
      mainC.height = 256;
      const mctx = mainC.getContext("2d");
      // Subtle crisp white sticker rim so official Kkoryong dragon pops vividly over 3D sky & tracks!
      const tmp = document.createElement("canvas");
      tmp.width = 256;
      tmp.height = 256;
      const tctx = tmp.getContext("2d");
      tctx.drawImage(srcImg, 14, 14, 228, 228);
      tctx.globalCompositeOperation = "source-atop";
      tctx.fillStyle = "#ffffff";
      tctx.fillRect(0, 0, 256, 256);

      const ow = 7;
      for (const [ox, oy] of [[-ow, 0], [ow, 0], [0, -ow], [0, ow], [-5, -5], [5, 5], [-5, 5], [5, -5]]) {
        mctx.drawImage(tmp, ox, oy);
      }
      mctx.drawImage(srcImg, 14, 14, 228, 228);

      tex = new THREE.CanvasTexture(mainC);
    } catch (_) {
      tex = new THREE.Texture(srcImg);
    }
    if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
    tex.needsUpdate = true;
    charTextures[charId] = tex;
    charOutlineTextures[charId] = tex;
    return { main: tex, outline: tex };
  }

  // ===== BUILD TRUE 3D THICK SCULPTED DRAWN LEGS / WHEELS / SPIDER =====
  function build3DStrokeMesh(strokesArr, fillHex, outlineHex, depthZ = 0.56) {
    const group = new THREE.Group();
    if (!strokesArr || !strokesArr.length) return group;

    const fillMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(fillHex || "#10b981"),
      roughness: 0.34,
      metalness: 0.14,
    });
    const rimMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(outlineHex || "#1e1b4b"),
      roughness: 0.5,
      metalness: 0.2,
    });

    const beamThick = 0.52;
    for (const pts of strokesArr) {
      if (!pts || pts.length < 2) continue;
      for (let i = 0; i < pts.length - 1; i += 1) {
        const ax = pts[i].x * S;
        const ay = -pts[i].y * S;
        const bx = pts[i + 1].x * S;
        const by = -pts[i + 1].y * S;
        const dx = bx - ax;
        const dy = by - ay;
        const len = Math.hypot(dx, dy);
        if (len < 0.04) continue;

        // Outer dark rim casing (gives iconic Voodoo cartoon 3D bevel!)
        const outerGeo = new THREE.BoxGeometry(len + beamThick * 0.35, beamThick + 0.14, depthZ - 0.08);
        const outerMesh = new THREE.Mesh(outerGeo, rimMat);
        outerMesh.position.set((ax + bx) * 0.5, (ay + by) * 0.5, 0);
        outerMesh.rotation.z = Math.atan2(dy, dx);
        outerMesh.castShadow = true;
        group.add(outerMesh);

        // Bright inner sculpted 3D core protruding slightly on Z faces!
        const innerGeo = new THREE.BoxGeometry(len + 0.04, beamThick - 0.02, depthZ + 0.06);
        const innerMesh = new THREE.Mesh(innerGeo, fillMat);
        innerMesh.position.set((ax + bx) * 0.5, (ay + by) * 0.5, 0);
        innerMesh.rotation.z = Math.atan2(dy, dx);
        innerMesh.castShadow = true;
        group.add(innerMesh);
      }
      // Rounded 3D cylinder joints at every vertex
      const capGeo = new THREE.CylinderGeometry(beamThick * 0.52, beamThick * 0.52, depthZ + 0.05, 10);
      capGeo.rotateX(Math.PI / 2);
      for (let i = 0; i < pts.length; i += 1) {
        const cap = new THREE.Mesh(capGeo, fillMat);
        cap.position.set(pts[i].x * S, -pts[i].y * S, 0);
        cap.castShadow = true;
        group.add(cap);
      }
    }

    // Gleaming metallic gold hub bolt
    const boltGeo = new THREE.CylinderGeometry(0.36, 0.36, depthZ + 0.24, 12);
    boltGeo.rotateX(Math.PI / 2);
    const bolt = new THREE.Mesh(boltGeo, new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.25, metalness: 0.55 }));
    group.add(bolt);

    return group;
  }

  function clearGroup(grp) {
    while (grp.children.length) {
      const ch = grp.children.pop();
      grp.remove(ch);
    }
  }

  // ===== INITIALIZE THREE.JS WEBGL ENGINE =====
  function init(canvasEl) {
    if (!window.THREE || !canvasEl) return false;
    try {
      glCanvas = canvasEl;
      glCanvas.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
        ready = false;
      }, false);
      renderer = new THREE.WebGLRenderer({
        canvas: glCanvas,
        antialias: true,
        alpha: false,
        powerPreference: "default",
      });
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      if (THREE.sRGBEncoding) renderer.outputEncoding = THREE.sRGBEncoding;

      scene = new THREE.Scene();
      scene.background = new THREE.Color(0x7dd3fc);
      scene.fog = new THREE.Fog(0xbae6fd, 68, 220);

      camera = new THREE.PerspectiveCamera(40, 1.5, 0.5, 420);

      hemiLight = new THREE.HemisphereLight(0xf0f9ff, 0x0369a1, 0.88);
      scene.add(hemiLight);

      dirLight = new THREE.DirectionalLight(0xfffbeb, 1.05);
      dirLight.castShadow = true;
      dirLight.shadow.mapSize.width = 1024;
      dirLight.shadow.mapSize.height = 1024;
      dirLight.shadow.camera.near = 2;
      dirLight.shadow.camera.far = 95;
      dirLight.shadow.camera.left = -28;
      dirLight.shadow.camera.right = 28;
      dirLight.shadow.camera.top = 26;
      dirLight.shadow.camera.bottom = -26;
      dirLight.shadow.bias = -0.0008;
      scene.add(dirLight);
      scene.add(dirLight.target);

      envGroup = new THREE.Group();
      courseGroup = new THREE.Group();
      dynamicGroup = new THREE.Group();
      scene.add(envGroup);
      scene.add(courseGroup);
      scene.add(dynamicGroup);

      // Build reusable Player 3D Rig (Kkoryong riding proudly ON TOP of a sleek 3D kart saddle — 100% unobstructed!)
      playerGroup = new THREE.Group();
      const charGeo = new THREE.PlaneGeometry(3.45, 3.45);
      playerSprite = new THREE.Mesh(
        charGeo,
        new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.12, side: THREE.DoubleSide })
      );
      playerSprite.position.set(0, 1.68, 0.30);
      playerSprite.renderOrder = 10;
      playerGroup.add(playerSprite);

      // Cute glossy 3D Mini Kart Saddle connecting Kkoryong to the twin 3D axle!
      const saddle = new THREE.Mesh(
        new THREE.BoxGeometry(1.65, 0.46, 1.55),
        new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.3, metalness: 0.2 })
      );
      saddle.position.set(0, 0.16, 0);
      saddle.castShadow = true;
      playerGroup.add(saddle);

      // Soft contact shadow disc underneath Kkoryong
      const shGeo = new THREE.CircleGeometry(1.55, 18);
      shGeo.rotateX(-Math.PI / 2);
      playerShadow = new THREE.Mesh(
        shGeo,
        new THREE.MeshBasicMaterial({ color: 0x0f172a, transparent: true, opacity: 0.30, depthWrite: false })
      );
      playerGroup.add(playerShadow);

      // Shiny metallic gold axle shaft linking front & back 3D wheels/legs!
      const axGeo = new THREE.CylinderGeometry(0.18, 0.18, 2.75, 10);
      axGeo.rotateX(Math.PI / 2);
      playerAxle = new THREE.Mesh(axGeo, new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.25, metalness: 0.65 }));
      playerGroup.add(playerAxle);

      // Rainbow bubble shield (for Rocket item)
      playerBubble = new THREE.Mesh(
        new THREE.SphereGeometry(2.35, 20, 16),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.30, roughness: 0.1, metalness: 0.2 })
      );
      playerBubble.position.set(0, 1.15, 0);
      playerBubble.visible = false;
      playerGroup.add(playerBubble);

      // Golden 3D Victory Crown
      playerCrown = new THREE.Mesh(
        new THREE.ConeGeometry(0.55, 0.75, 5),
        new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xd97706, emissiveIntensity: 0.35, roughness: 0.25, metalness: 0.6 })
      );
      playerCrown.position.set(0, 3.35, 0.22);
      playerCrown.visible = false;
      playerGroup.add(playerCrown);

      playerLegAGroup = new THREE.Group();
      playerLegBGroup = new THREE.Group();
      playerGroup.add(playerLegAGroup);
      playerGroup.add(playerLegBGroup);
      scene.add(playerGroup);

      // Build 3D Chase Storm Cloud (cute-angry dark purple cluster + glowing lightning bolt!)
      stormCloudGroup = new THREE.Group();
      const cloudMat = new THREE.MeshStandardMaterial({ color: 0x4c1d95, roughness: 0.75 });
      for (const [cx, cy, cz, cr] of [[-1.1, 0, 0, 1.0], [0, 0.45, 0.2, 1.35], [1.15, 0.05, -0.1, 1.05], [0.3, -0.2, -0.6, 0.9]]) {
        const sp = new THREE.Mesh(new THREE.SphereGeometry(cr, 12, 10), cloudMat);
        sp.position.set(cx, cy, cz);
        sp.castShadow = true;
        stormCloudGroup.add(sp);
      }
      const boltMesh = new THREE.Mesh(
        new THREE.ConeGeometry(0.32, 1.6, 4),
        new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xfacc15, emissiveIntensity: 0.7 })
      );
      boltMesh.rotation.z = Math.PI;
      boltMesh.position.set(0, -1.25, 0.5);
      stormCloudGroup.add(boltMesh);
      stormCloudGroup.visible = false;
      scene.add(stormCloudGroup);

      // Reusable 3D Particle Pool (64 vibrant spheres for dust, water splash, stars, turbo fire!)
      const pGeo = new THREE.SphereGeometry(0.24, 7, 6);
      for (let i = 0; i < 64; i += 1) {
        const pm = new THREE.Mesh(pGeo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 }));
        pm.visible = false;
        scene.add(pm);
        particlePool.push(pm);
      }

      ready = true;
      return true;
    } catch (err) {
      console.warn("KKORYONG_3D init fallback to 2D:", err);
      ready = false;
      return false;
    }
  }

  // ===== BUILD LUSH 3D SKY-WORLD ENVIRONMENT (OCEAN, MOUNTAINS, FLOATING ISLANDS, CLOUDS, SAILBOATS) =====
  function buildEnvironment(course) {
    clearGroup(envGroup);
    floatingIslands = [];
    cloudMeshes = [];
    balloonMeshes = [];
    sailboatMeshes = [];

    const cid = course.id || "rainbow";
    currentCourseId = cid;
    const skyColor = cid === "rainbow" ? 0x60c5f7 : cid === "donut" ? 0xf9a8d4 : 0x4f46e5;
    const fogColor = cid === "rainbow" ? 0xbbe6fd : cid === "donut" ? 0xfde2eb : 0x818cf8;
    scene.background = new THREE.Color(skyColor);
    scene.fog = new THREE.Fog(fogColor, 62, 235);

    const trackLen = wx((course.finishX || 3900) + 1200);
    const oceanY = wy((course.floorY || 340) + 270);

    // 1) Huge Shimmering 3D Ocean Plane below the elevated sky-track!
    const oTex = makeOceanTexture();
    oTex.repeat.set(Math.max(36, Math.ceil(trackLen / 14)), 20);
    const oCol = cid === "rainbow" ? 0x0ea5e9 : cid === "donut" ? 0xf472b6 : 0x312e81;
    const oceanMat = new THREE.MeshStandardMaterial({
      color: oCol,
      map: oTex,
      roughness: 0.28,
      metalness: 0.15,
    });
    oceanMesh = new THREE.Mesh(new THREE.PlaneGeometry(trackLen + 280, 260), oceanMat);
    oceanMesh.rotation.x = -Math.PI / 2;
    oceanMesh.position.set(trackLen * 0.48, oceanY, -42);
    oceanMesh.receiveShadow = true;
    envGroup.add(oceanMesh);

    // 2) True 3D Low-Poly Faceted Snow-Capped Mountains along the distant horizon!
    const mtnMat = new THREE.MeshStandardMaterial({
      color: cid === "rainbow" ? 0x60a5fa : cid === "donut" ? 0xf472b6 : 0x6366f1,
      flatShading: true,
      roughness: 0.85,
    });
    const snowMat = new THREE.MeshStandardMaterial({
      color: cid === "donut" ? 0xfff1f2 : 0xffffff,
      flatShading: true,
      roughness: 0.65,
    });
    for (let mx = -30; mx <= trackLen + 50; mx += 26) {
      const h = 18 + ((Math.abs(Math.floor(mx)) * 7) % 16);
      const r = 13 + ((Math.abs(Math.floor(mx)) * 5) % 8);
      const mz = -46 - ((Math.abs(Math.floor(mx)) * 3) % 24);
      const mtn = new THREE.Mesh(new THREE.ConeGeometry(r, h, 5), mtnMat);
      mtn.position.set(mx, oceanY + h * 0.48, mz);
      mtn.rotation.y = mx * 0.13;
      envGroup.add(mtn);

      const capH = h * 0.34;
      const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.35, capH, 5), snowMat);
      cap.position.set(mx, oceanY + h * 0.48 + (h - capH) * 0.5 + 0.08, mz);
      cap.rotation.y = mx * 0.13;
      envGroup.add(cap);
    }

    // 3) True 3D Floating Sky-Islands with Hanging Waterfalls & Landmarks!
    const rockMat = new THREE.MeshStandardMaterial({
      color: cid === "donut" ? 0xd97706 : cid === "legend" ? 0x5b21b6 : 0xb45309,
      flatShading: true,
      roughness: 0.85,
    });
    const grassMat = new THREE.MeshStandardMaterial({
      color: cid === "donut" ? 0xf472b6 : cid === "legend" ? 0xa78bfa : 0x22c55e,
      roughness: 0.65,
    });
    const wfMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.72, side: THREE.DoubleSide });
    for (let ix = 8; ix <= trackLen + 30; ix += 34) {
      const grp = new THREE.Group();
      const baseY = oceanY + 14 + ((Math.floor(ix) % 3) * 4.5);
      const iz = -18 - ((Math.floor(ix) % 2) * 10);
      grp.position.set(ix, baseY, iz);

      const cone = new THREE.Mesh(new THREE.ConeGeometry(4.4, 5.2, 6), rockMat);
      cone.rotation.x = Math.PI;
      cone.position.y = -2.6;
      grp.add(cone);

      const turf = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 4.5, 1.0, 8), grassMat);
      turf.position.y = 0.2;
      grp.add(turf);

      // Cute 3D landmark on top (Fairytale Castle Tower / Candy Lollipop / Glowing Crystal)
      if (cid === "rainbow") {
        const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.3, 3.0, 8), new THREE.MeshStandardMaterial({ color: 0xfef3c7 }));
        tower.position.set(-0.6, 2.0, 0);
        grp.add(tower);
        const roof = new THREE.Mesh(new THREE.ConeGeometry(1.6, 2.2, 8), new THREE.MeshStandardMaterial({ color: 0xef4444 }));
        roof.position.set(-0.6, 4.5, 0);
        grp.add(roof);
        // Cascading waterfall ribbon!
        const wf = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 12), wfMat);
        wf.position.set(2.2, -5.8, 2.2);
        grp.add(wf);
      } else if (cid === "donut") {
        const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 3.2, 8), new THREE.MeshStandardMaterial({ color: 0xffffff }));
        stick.position.set(0, 2.1, 0);
        grp.add(stick);
        const pop = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.55, 16), new THREE.MeshStandardMaterial({ color: 0xec4899 }));
        pop.rotation.x = Math.PI / 2;
        pop.position.set(0, 4.2, 0);
        grp.add(pop);
      } else {
        const cry = new THREE.Mesh(
          new THREE.OctahedronGeometry(1.7, 0),
          new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 0.4, flatShading: true })
        );
        cry.scale.set(0.7, 1.8, 0.7);
        cry.position.set(0, 2.8, 0);
        grp.add(cry);
      }

      envGroup.add(grp);
      floatingIslands.push({ grp, baseY, phase: ix * 0.25 });
    }

    // 4) Fluffy 3D Volumetric Clouds + Colorful 3D Hot-Air Balloons!
    const clMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92 });
    for (let cx = -15; cx <= trackLen + 40; cx += 24) {
      const cg = new THREE.Group();
      const cy = oceanY + 26 + ((Math.abs(Math.floor(cx)) * 5) % 9);
      const cz = -15 - ((Math.abs(Math.floor(cx)) * 7) % 24);
      for (const [ox, oy, oz, r] of [[-1.6, 0, 0, 1.4], [0, 0.6, 0.2, 2.0], [1.8, 0.1, -0.1, 1.5]]) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), clMat);
        puff.position.set(ox, oy, oz);
        cg.add(puff);
      }
      cg.position.set(cx, cy, cz);
      envGroup.add(cg);
      cloudMeshes.push(cg);
    }

    const bCols = [0xf43f5e, 0xf59e0b, 0x0ea5e9, 0xa855f7];
    const balloonCount = Math.max(10, Math.ceil(trackLen / 34));
    for (let i = 0; i < balloonCount; i += 1) {
      const bg = new THREE.Group();
      const bx = 10 + i * 32;
      const by = oceanY + 22 + (i % 3) * 4;
      const bz = -20 - (i % 2) * 14;
      const env = new THREE.Mesh(new THREE.SphereGeometry(1.7, 12, 10), new THREE.MeshStandardMaterial({ color: bCols[i % bCols.length], roughness: 0.4 }));
      env.scale.set(1, 1.18, 1);
      bg.add(env);
      const bsk = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.65, 0.85), new THREE.MeshStandardMaterial({ color: 0xb45309 }));
      bsk.position.y = -2.45;
      bg.add(bsk);
      bg.position.set(bx, by, bz);
      envGroup.add(bg);
      balloonMeshes.push({ grp: bg, baseY: by, phase: i * 1.3 });
    }

    // 5) Miniature 3D Sailboats gliding on the ocean across the full 1-minute track!
    const boatCount = Math.max(8, Math.ceil(trackLen / 38));
    for (let i = 0; i < boatCount; i += 1) {
      const sg = new THREE.Group();
      const hull = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.55, 1.1), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
      sg.add(hull);
      const sail = new THREE.Mesh(new THREE.ConeGeometry(1.1, 2.4, 3), new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xffffff : 0xfef08a }));
      sail.position.set(0.1, 1.5, 0);
      sg.add(sail);
      const sx = 14 + i * 36;
      sg.position.set(sx, oceanY + 0.35, -14 - (i % 3) * 8);
      envGroup.add(sg);
      sailboatMeshes.push({ grp: sg, speed: 0.55 + (i % 3) * 0.25, maxX: trackLen + 40 });
    }
  }

  // ===== BUILD TRUE 3D MULTI-BIOME ELEVATED SKY-TRACK & OBSTACLES =====
  function syncCourse(course, staticVisuals, courseItems, movingBlocks, lang) {
    if (!ready) return;
    buildEnvironment(course);
    clearGroup(courseGroup);
    clearGroup(dynamicGroup);
    starMeshes = [];
    eggMeshes = [];
    movingMeshes = [];
    honeyMeshes = [];
    waterSurfaces = [];
    buoyMeshes = [];
    rivalNodes = [];
    finishTapeMesh = null;

    const oceanY = wy((course.floorY || 340) + 270);

    // 1) True 3D Sculpted Elevated Track Slabs + Viaduct Support Pillars!
    for (const v of (staticVisuals || [])) {
      if (v.type === "slope") {
        if (v.isPitFloor) continue;
        const theme = v.theme || (course.id === "donut" ? "donut" : course.id === "legend" ? "legend" : "asphalt");
        const st = BIOME_STYLES[theme] || BIOME_STYLES.asphalt;

        const x1 = wx(v.x1);
        const y1 = wy(v.y1);
        const x2 = wx(v.x2);
        const y2 = wy(v.y2);
        const dx = x2 - x1;
        const dy = y2 - y1;
        const len = Math.max(0.2, Math.hypot(dx, dy));
        const ang = Math.atan2(dy, dx);

        // Clone texture per segment length so road stripes/chevrons stay crisp & unstretched!
        const baseTex = makeRoadTexture(theme);
        const topTex = (theme === "downhill") ? baseTex : baseTex.clone();
        if (theme !== "downhill") {
          topTex.needsUpdate = true;
          topTex.repeat.set(Math.max(1, len / 7.5), 1);
        } else {
          topTex.repeat.set(Math.max(1, len / 6.5), 1);
        }

        const sideMat = new THREE.MeshStandardMaterial({ color: st.side, roughness: 0.55 });
        const topMat = new THREE.MeshStandardMaterial({ map: topTex, roughness: theme === "water" ? 0.2 : 0.65 });
        const mats = [sideMat, sideMat, topMat, sideMat, sideMat, sideMat];

        const slab = new THREE.Mesh(new THREE.BoxGeometry(len + 0.16, DECK_H, ROAD_W), mats);
        const nx = -Math.sin(ang);
        const ny = Math.cos(ang);
        slab.position.set(
          (x1 + x2) * 0.5 - nx * (DECK_H * 0.5),
          (y1 + y2) * 0.5 - ny * (DECK_H * 0.5),
          0
        );
        slab.rotation.z = ang;
        slab.receiveShadow = true;
        slab.castShadow = true;
        courseGroup.add(slab);

        // Bright architectural front racing accent stripe along the 3D slab side!
        const stripe = new THREE.Mesh(
          new THREE.BoxGeometry(len + 0.18, 0.32, 0.14),
          new THREE.MeshStandardMaterial({ color: st.stripe, emissive: st.stripe, emissiveIntensity: 0.15 })
        );
        stripe.position.set(slab.position.x, slab.position.y, ROAD_W * 0.5 + 0.04);
        stripe.rotation.z = ang;
        courseGroup.add(stripe);

        // Sleek back guardrail bar along the far Z edge of the highway!
        const rail = new THREE.Mesh(
          new THREE.BoxGeometry(len + 0.12, 0.42, 0.34),
          new THREE.MeshStandardMaterial({ color: st.curb, roughness: 0.4 })
        );
        rail.position.set(
          (x1 + x2) * 0.5 + nx * 0.22,
          (y1 + y2) * 0.5 + ny * 0.22,
          -ROAD_W * 0.5 + 0.22
        );
        rail.rotation.z = ang;
        rail.castShadow = true;
        courseGroup.add(rail);

        // 3D Viaduct Support Pillars dropping cleanly down into the 3D Ocean!
        const pillarMat = new THREE.MeshStandardMaterial({ color: st.pillar, roughness: 0.72 });
        const stepP = 11.5;
        const firstP = Math.ceil((x1 + 2.5) / stepP) * stepP;
        for (let px = firstP; px <= x2 - 2.2; px += stepP) {
          const t = (px - x1) / Math.max(0.01, x2 - x1);
          const topY = y1 + (y2 - y1) * t - DECK_H + 0.1;
          const pH = Math.max(2, topY - oceanY + 2);
          const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.25, pH, 10), pillarMat);
          pil.position.set(px, topY - pH * 0.5, 0);
          pil.receiveShadow = true;
          courseGroup.add(pil);

          // Twin arch capital cross-beam beneath the 3D deck
          const cap = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.9, ROAD_W * 0.86), pillarMat);
          cap.position.set(px, topY - 0.35, 0);
          courseGroup.add(cap);
        }
      } else if (v.type === "box") {
        // 3D Stairs / Wall blocks spanning the full 3D road!
        const bm = new THREE.Mesh(
          new THREE.BoxGeometry(v.w * S, v.h * S, ROAD_W * 0.94),
          new THREE.MeshStandardMaterial({ color: new THREE.Color(v.fill || "#f59e0b"), roughness: 0.45 })
        );
        bm.position.set(wx(v.x), wy(v.y), 0);
        bm.castShadow = true;
        bm.receiveShadow = true;
        courseGroup.add(bm);
      } else if (v.type === "ice") {
        const im = new THREE.Mesh(
          new THREE.BoxGeometry(v.w * S, 0.38, ROAD_W * 0.92),
          new THREE.MeshStandardMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.85, roughness: 0.08, metalness: 0.25 })
        );
        im.position.set(wx(v.x), wy(v.y) + 0.12, 0);
        im.receiveShadow = true;
        courseGroup.add(im);
      } else if (v.type === "sticky") {
        const sm = new THREE.Mesh(
          new THREE.BoxGeometry(v.w * S, 0.35, ROAD_W * 0.88),
          new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.18, metalness: 0.08 })
        );
        sm.position.set(wx(v.x), wy(v.y) + 0.1, 0);
        sm.receiveShadow = true;
        courseGroup.add(sm);
      } else if (v.type === "trampoline") {
        const tm = new THREE.Mesh(
          new THREE.BoxGeometry(v.w * S, 0.55, ROAD_W * 0.86),
          new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x047857, emissiveIntensity: 0.25, roughness: 0.35 })
        );
        tm.position.set(wx(v.x), wy(v.y) + 0.18, 0);
        tm.castShadow = true;
        courseGroup.add(tm);
      } else if (v.type === "gapCushion") {
        const cm = new THREE.Mesh(
          new THREE.BoxGeometry(v.w * S, 0.65, ROAD_W * 0.9),
          new THREE.MeshStandardMaterial({ color: 0xc084fc, roughness: 0.4 })
        );
        cm.position.set(wx(v.x), wy(v.y) + 0.15, 0);
        courseGroup.add(cm);
      } else if (v.type === "wind") {
        // Translucent swirling 3D cyan breeze rings!
        const ringMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.38, side: THREE.DoubleSide });
        for (let k = -1; k <= 1; k += 1) {
          const rg = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.12, 8, 20), ringMat);
          rg.rotation.y = Math.PI / 2;
          rg.position.set(wx(v.x) + k * 4.2, wy(v.y) + 0.5, 0);
          courseGroup.add(rg);
        }
      }
    }

    // 2) Shimmering Translucent 3D Splash Water Pools + Floating Lane Buoys!
    for (const wt of (courseItems.waters || [])) {
      const x1 = wx(wt.x1);
      const x2 = wx(wt.x2);
      const len = Math.max(1, x2 - x1);
      const ySurf = wy(wt.y) + 0.62;
      const wMesh = new THREE.Mesh(
        new THREE.BoxGeometry(len, 0.95, ROAD_W * 0.96),
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x0284c7,
          emissiveIntensity: 0.18,
          transparent: true,
          opacity: 0.58,
          roughness: 0.12,
        })
      );
      wMesh.position.set((x1 + x2) * 0.5, ySurf - 0.15, 0);
      courseGroup.add(wMesh);
      waterSurfaces.push({ mesh: wMesh, baseY: ySurf - 0.15 });

      // Floating 3D red & white swimming lane buoys!
      const bGeo = new THREE.SphereGeometry(0.28, 10, 8);
      for (let bx = x1 + 1.2; bx < x2 - 0.8; bx += 2.2) {
        const isRed = Math.floor(bx / 2.2) % 2 === 0;
        const bMat = new THREE.MeshStandardMaterial({ color: isRed ? 0xef4444 : 0xffffff, roughness: 0.3 });
        for (const bz of [-ROAD_W * 0.42, ROAD_W * 0.42]) {
          const buoy = new THREE.Mesh(bGeo, bMat);
          buoy.position.set(bx, ySurf + 0.32, bz);
          courseGroup.add(buoy);
          buoyMeshes.push({ mesh: buoy, baseY: ySurf + 0.32, phase: bx * 0.8 + bz });
        }
      }
    }

    // 3) Grand 3D Biome Portal Arch Gates spanning BOTH sides of the 3D highway!
    for (const gate of (courseItems.biomeGates || [])) {
      const gx = wx(gate.x);
      const gy = wy(gate.y);
      const col = new THREE.Color(gate.color || "#0ea5e9");
      const pilMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 });
      const accMat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.3 });

      const gGrp = new THREE.Group();
      gGrp.position.set(gx, gy, 0);
      for (const pz of [-ROAD_W * 0.5 - 0.15, ROAD_W * 0.5 + 0.15]) {
        const colMesh = new THREE.Mesh(new THREE.BoxGeometry(0.7, 7.6, 0.7), pilMat);
        colMesh.position.set(0, 3.8, pz);
        colMesh.castShadow = true;
        gGrp.add(colMesh);
        const band = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.2, 0.76), accMat);
        band.position.set(0, 5.2, pz);
        gGrp.add(band);
      }
      // Overhead 3D gantry beam spanning across Z
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.9, ROAD_W + 1.2), accMat);
      beam.position.set(0, 7.6, 0);
      beam.castShadow = true;
      gGrp.add(beam);

      // Crisp Signboard angled toward the oblique 2.5D camera!
      const txt = lang === "vi" ? (gate.labelVi || gate.labelKo) : gate.labelKo;
      const sign = new THREE.Mesh(
        new THREE.PlaneGeometry(5.8, 1.45),
        new THREE.MeshBasicMaterial({ map: makeSignTexture(txt, gate.color), transparent: true, side: THREE.DoubleSide })
      );
      sign.position.set(0.45, 7.8, 0);
      sign.rotation.y = 0.25;
      gGrp.add(sign);
      courseGroup.add(gGrp);
    }

    // 4) Grand 3D Checkered Sky-Podium Finish Arch + Snappable Finish Tape!
    const fx = wx(course.finishX);
    const fy = wy(course.floorY || 340);
    // Find actual finish height from last slope
    let finishY = fy;
    for (const v of (staticVisuals || [])) {
      if (v.type === "slope" && !v.isPitFloor && course.finishX >= v.x1 - 5 && course.finishX <= v.x2 + 5) {
        const t = (course.finishX - v.x1) / Math.max(1, v.x2 - v.x1);
        finishY = wy(v.y1 + (v.y2 - v.y1) * t);
        break;
      }
    }
    const fGrp = new THREE.Group();
    fGrp.position.set(fx, finishY, 0);
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.25, metalness: 0.55 });
    for (const pz of [-ROAD_W * 0.5 - 0.2, ROAD_W * 0.5 + 0.2]) {
      const fPil = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 9.2, 10), new THREE.MeshStandardMaterial({ color: 0xffffff }));
      fPil.position.set(0, 4.6, pz);
      fPil.castShadow = true;
      fGrp.add(fPil);
      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.65, 12, 10), goldMat);
      finial.position.set(0, 9.4, pz);
      fGrp.add(finial);
    }
    const gantry = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 2.3, ROAD_W + 1.4),
      new THREE.MeshStandardMaterial({ map: makeCheckeredTexture(), roughness: 0.4 })
    );
    gantry.position.set(0, 8.2, 0);
    gantry.castShadow = true;
    fGrp.add(gantry);

    finishTapeMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.42, ROAD_W + 0.2),
      new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xf43f5e, emissiveIntensity: 0.25 })
    );
    finishTapeMesh.position.set(0, 1.85, 0);
    fGrp.add(finishTapeMesh);
    courseGroup.add(fGrp);

    // 5) Collectible 3D Rotating Gold Stars!
    const starMat = new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 0.35, roughness: 0.2, metalness: 0.5 });
    const starGeo = new THREE.OctahedronGeometry(0.88, 0);
    for (const st of (courseItems.stars || [])) {
      const m = new THREE.Mesh(starGeo, starMat);
      m.position.set(wx(st.x), wy(st.y), 0.4);
      m.scale.set(1, 1.15, 0.45);
      m.castShadow = true;
      dynamicGroup.add(m);
      starMeshes.push({ mesh: m, ref: st, baseY: wy(st.y) });
    }

    // 6) Bobbing 3D Rainbow Magic Dragon Eggs!
    const eggGeo = new THREE.SphereGeometry(0.75, 14, 12);
    const eggMat = new THREE.MeshStandardMaterial({ color: 0xfbcfe8, emissive: 0xf472b6, emissiveIntensity: 0.25, roughness: 0.18, metalness: 0.15 });
    for (const eg of (courseItems.eggs || [])) {
      const m = new THREE.Mesh(eggGeo, eggMat);
      m.scale.set(0.86, 1.18, 0.86);
      m.position.set(wx(eg.x), wy(eg.y), 0.4);
      m.castShadow = true;
      dynamicGroup.add(m);
      eggMeshes.push({ mesh: m, ref: eg, baseY: wy(eg.y) });
    }

    // 7) Moving 3D Platforms!
    for (const mb of (movingBlocks || [])) {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(mb.w * S, mb.h * S + 0.35, ROAD_W * 0.88),
        new THREE.MeshStandardMaterial({ color: 0xa855f7, emissive: 0x7e22ce, emissiveIntensity: 0.2, roughness: 0.3 })
      );
      m.castShadow = true;
      m.receiveShadow = true;
      dynamicGroup.add(m);
      movingMeshes.push({ mesh: m, ref: mb });
    }

    // Reset smooth camera to start line
    camSmoothX = wx(110);
    camSmoothY = wy((course.floorY || 340) - 65);
    legSignature = "";
  }

  // ===== SYNC PLAYER'S 3D SCULPTED DRAWN LEGS / WHEELS / SPIDER =====
  function syncPlayerLegs(legAStrokes, legBStrokes, mode, shapeKind, fillColor, backColor) {
    if (!ready) return;
    const sig = `${mode}|${shapeKind}|${fillColor}|${legAStrokes.length}|${legBStrokes.length}|${legAStrokes[0] ? Math.round(legAStrokes[0][0].x * 10) + ":" + legAStrokes[0].length : 0}`;
    if (sig === legSignature) return;
    legSignature = sig;

    clearGroup(playerLegAGroup);
    clearGroup(playerLegBGroup);

    const hasTwinB = legBStrokes && legBStrokes.length > 0;
    const frontMesh = build3DStrokeMesh(legAStrokes, fillColor, "#1e1b4b", 0.56);

    if (mode === "spring") {
      // Spring sits centered directly underneath Kkoryong!
      frontMesh.position.set(0, 0, 0);
      playerLegAGroup.add(frontMesh);
      playerAxle.visible = false;
    } else if (hasTwinB) {
      // 🦵 TRUE 180° TWIN ALTERNATING 3D LEGS (Front Axle Z=+1.18 & Back Axle Z=-1.18!)
      frontMesh.position.set(0, 0, 1.18);
      playerLegAGroup.add(frontMesh);
      const backMesh = build3DStrokeMesh(legBStrokes, backColor || fillColor, "#1e1b4b", 0.52);
      backMesh.position.set(0, 0, -1.18);
      playerLegBGroup.add(backMesh);
      playerAxle.visible = true;
    } else {
      // ⭕ Wheel / △ Triangle / □ Square / 🕷️ 6-Leg Spider: TRUE SCRIBBLE-RIDER 3D TWIN WHEELS ON FRONT & BACK AXLES!
      frontMesh.position.set(0, 0, 1.18);
      playerLegAGroup.add(frontMesh);
      const mirrorBack = build3DStrokeMesh(legAStrokes, backColor || fillColor, "#1e1b4b", 0.52);
      mirrorBack.position.set(0, 0, -1.18);
      playerLegAGroup.add(mirrorBack);
      playerAxle.visible = true;
    }
  }

  // ===== RIVAL 3D DYNAMIC SHAPE PRESETS (Triangle, Square, Star, 6-Leg Spider, 180° Twin Long Legs, Spring, Wheel!) =====
  const RIVAL_SHAPE_STROKES = {
    triangle: [[{ x: 0, y: -23 }, { x: 22, y: 18 }, { x: -22, y: 18 }, { x: 0, y: -23 }]],
    square:   [[{ x: -19, y: -19 }, { x: 19, y: -19 }, { x: 19, y: 19 }, { x: -19, y: 19 }, { x: -19, y: -19 }]],
    star:     [Array.from({ length: 11 }, (_, k) => {
      const rad = k % 2 === 0 ? 25 : 11;
      const a = -Math.PI / 2 + (k * Math.PI) / 5;
      return { x: Math.cos(a) * rad, y: Math.sin(a) * rad };
    })],
    longleg:  [[{ x: 0, y: 0 }, { x: 3, y: 16 }, { x: 5, y: 31 }]],
    hook:     [[{ x: 0, y: 0 }, { x: 3, y: 15 }, { x: 5, y: 27 }, { x: 18, y: 30 }]],
  };
  const RIVAL_SHAPE_COLORS = {
    wheel:    "#0ea5e9",
    triangle: "#f59e0b",
    square:   "#ec4899",
    star:     "#eab308",
    spider:   "#10b981",
    longleg:  "#22c55e",
    hook:     "#14b8a6",
    spring:   "#8b5cf6",
    chaos:    "#f97316",
  };

  function syncRivalLegMesh(rn, r, presets, modeConfig) {
    const sk = r.shapeKind || (r.mode === "legs" ? "hook" : r.mode === "chaos" ? "triangle" : r.mode);
    const sig = `${r.id}|${r.mode}|${sk}|${r.doodleId || ""}|${r.isGhost ? 1 : 0}`;
    if (sig === rn.legSig) return;
    rn.legSig = sig;

    clearGroup(rn.legGrp);
    clearGroup(rn.legBGrp);

    const col = (sk === "doodle" && r.doodleColor)
      ? r.doodleColor
      : (RIVAL_SHAPE_COLORS[sk] || (modeConfig[r.mode] && modeConfig[r.mode].color) || "#0ea5e9");
    let strokes = null;
    if (r.isGhost && r.customStrokes && r.customStrokes.length) {
      strokes = r.customStrokes;
    } else if (sk === "doodle" && r.doodleStrokes && r.doodleStrokes.length) {
      strokes = r.doodleStrokes;
    } else if (sk === "spider" && presets && presets.spider) {
      strokes = presets.spider.map((s) => s.map((p) => ({ x: p.x * 0.62, y: p.y * 0.62 })));
    } else if (sk === "spring" && presets && presets.zigzag) {
      strokes = [presets.zigzag.map((p) => ({ x: p.x * 0.56, y: p.y * 0.56 + 10 }))];
    } else if (sk === "wheel" && presets && presets.wheel) {
      strokes = [presets.wheel.map((p) => ({ x: p.x * 0.62, y: p.y * 0.62 }))];
    } else if (RIVAL_SHAPE_STROKES[sk]) {
      strokes = RIVAL_SHAPE_STROKES[sk];
    } else if (r.chaosPts && r.chaosPts.length >= 2) {
      strokes = [r.chaosPts.map((p) => ({ x: p.x * 0.65, y: p.y * 0.65 }))];
    } else {
      strokes = RIVAL_SHAPE_STROKES.triangle;
    }

    const isTwin180 = (sk === "longleg" || sk === "hook" || (sk === "doodle" && r.doodleTwin));
    const mFront = build3DStrokeMesh(strokes, col, "#1e1b4b", 0.36);
    if (sk === "spring") {
      mFront.position.set(0, 0, 0);
      rn.legGrp.add(mFront);
      rn.axle.visible = false;
      rn.isTwin180 = false;
    } else if (isTwin180) {
      // Genuine 180° opposite alternating 3D legs on front & back rival axles!
      mFront.position.set(0, 0, 0.88);
      rn.legGrp.add(mFront);
      const mBack = build3DStrokeMesh(strokes, col, "#1e1b4b", 0.36);
      mBack.position.set(0, 0, -0.88);
      rn.legBGrp.add(mBack);
      rn.axle.visible = true;
      rn.isTwin180 = true;
    } else {
      mFront.position.set(0, 0, 0.88);
      rn.legGrp.add(mFront);
      const mBack = build3DStrokeMesh(strokes, col, "#1e1b4b", 0.36);
      mBack.position.set(0, 0, -0.88);
      rn.legGrp.add(mBack);
      rn.axle.visible = true;
      rn.isTwin180 = false;
    }
  }

  // ===== BUILD / SYNC 3D RIVAL DRAGON BROTHERS IN PARALLEL 3D LANES =====
  function ensureRivals(rivals, charImages, presets, modeConfig) {
    if (rivalNodes.length === rivals.length) return;
    for (const rn of rivalNodes) dynamicGroup.remove(rn.grp);
    rivalNodes = [];

    // All 3 rivals race in spacious parallel 3D lanes BEHIND player Kkoryong (Z=+2.15) -> 100% clear visibility!
    const laneZs = [-3.55, -1.65, 0.20];
    rivals.forEach((r, idx) => {
      const grp = new THREE.Group();
      const sprite = new THREE.Mesh(
        new THREE.PlaneGeometry(2.90, 2.90),
        new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.12, side: THREE.DoubleSide })
      );
      sprite.position.set(0, 1.58, 0.26);
      sprite.renderOrder = 6 + idx;
      grp.add(sprite);

      // Cute mini kart saddle + shiny gold axle + dynamic 3D sculpted legs/wheels (rebuilt per shapeKind!)
      const saddle = new THREE.Mesh(
        new THREE.BoxGeometry(1.22, 0.34, 1.15),
        new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.35 })
      );
      saddle.position.set(0, 0.14, 0);
      grp.add(saddle);

      const axGeo = new THREE.CylinderGeometry(0.14, 0.14, 2.0, 8);
      axGeo.rotateX(Math.PI / 2);
      const axle = new THREE.Mesh(axGeo, new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.3, metalness: 0.55 }));
      axle.position.y = -0.35;
      grp.add(axle);

      const legGrp = new THREE.Group();
      legGrp.position.y = -0.35;
      grp.add(legGrp);

      const legBGrp = new THREE.Group();
      legBGrp.position.y = -0.35;
      grp.add(legBGrp);

      // Ground contact shadow
      const shGeo = new THREE.CircleGeometry(1.25, 14);
      shGeo.rotateX(-Math.PI / 2);
      const sh = new THREE.Mesh(shGeo, new THREE.MeshBasicMaterial({ color: 0x0f172a, transparent: true, opacity: 0.26, depthWrite: false }));
      grp.add(sh);

      dynamicGroup.add(grp);
      rivalNodes.push({ grp, sprite, legGrp, legBGrp, axle, shadow: sh, laneZ: laneZs[idx % laneZs.length], legSig: "", isTwin180: false });
    });
  }

  // ===== MAIN 3D FRAME RENDER =====
  function render(st) {
    if (!ready || !renderer || !scene || !camera) return;
    const W = st.W || 540;
    const H = st.H || 360;
    const dpr = st.dpr || 1;
    if (W !== lastW || H !== lastH) {
      lastW = W;
      lastH = H;
      renderer.setPixelRatio(Math.min(dpr, 2));
      renderer.setSize(W, H, false);
      camera.aspect = W / Math.max(1, H);
      camera.updateProjectionMatrix();
    }

    const nowSec = performance.now() * 0.001;

    // 1) Update Player 3D Position, Texture, Strain Blush, Legs, & Powerups!
    const px = wx(st.playerX);
    const py = wy(st.raceStarted ? st.playerY : (st.floorUnderPlayerY - 46));
    const hubOffY = -st.hubOffsetY * S - 0.18;
    const jumboScale = st.isJumbo ? 1.38 : 1.0;

    playerGroup.position.set(px, py, 2.15);
    playerGroup.scale.set(jumboScale, jumboScale, jumboScale);

    // Character sprites are rendered razor-sharp on the 2D overlay via projectToScreen (100% immune to WebGL texture/CORS/Z-clip issues!)
    playerSprite.visible = false;
    // Red blush tint when straining!
    if (st.strainIntensity > 0.05) {
      const b = Math.min(1, st.strainIntensity);
      playerSprite.material.color.setRGB(1, 1 - b * 0.42, 1 - b * 0.42);
      playerSprite.position.x = Math.sin(nowSec * 38) * 0.14 * b;
    } else {
      playerSprite.material.color.setRGB(1, 1, 1);
      playerSprite.position.x = 0;
    }
    // Gentle spring squash on sprite
    if (st.currentMode === "spring" && st.springSquash > 0.01) {
      playerSprite.scale.set(1 + st.springSquash * 0.35, 1 - st.springSquash * 0.35, 1);
      playerLegAGroup.scale.set(1 + st.springSquash * 0.55, 1 - st.springSquash * 0.55, 1);
    } else {
      playerSprite.scale.set(1, 1, 1);
      playerLegAGroup.scale.set(1, 1, 1);
    }
    playerSprite.rotation.z = -st.chassisAngle * 0.55;
    playerBubble.visible = Boolean(st.isRocket);
    playerCrown.visible = Boolean(st.raceFinished && st.playerWon);
    if (playerCrown.visible) {
      playerCrown.rotation.y = nowSec * 3;
      playerCrown.position.y = 2.7 + Math.sin(nowSec * 10) * 0.16;
    }

    // Sync 3D Leg Rotations (Exact mathematical mirror of Matter.js 2D angles!)
    syncPlayerLegs(st.legAStrokes, st.legBStrokes, st.currentMode, st.currentShapeKind, st.legColor, st.legBackColor);
    playerLegAGroup.position.set(0, hubOffY, 0);
    playerLegBGroup.position.set(0, hubOffY, 0);
    playerAxle.position.set(0, hubOffY, 0);
    playerLegAGroup.rotation.z = st.currentMode === "spring" ? 0 : -st.legAAngle;
    playerLegBGroup.rotation.z = -(st.legBAngle + st.legBPhaseOffset);

    // Contact shadow right on the 3D road beneath Kkoryong
    const floorWorldY = wy(st.floorUnderPlayerY);
    playerShadow.position.set(0, floorWorldY - py + 0.08, 0);
    const heightAboveFloor = Math.max(0, py - floorWorldY - 1.5);
    const shScale = Math.max(0.35, 1 - heightAboveFloor * 0.08);
    playerShadow.scale.set(shScale, shScale, 1);

    // 2) Update 3D Rivals in their own parallel depth lanes (ALWAYS visible — both on Start Grid & during Race!)
    ensureRivals(st.rivals || [], st.charImages, st.presets, st.modeConfig);
    (st.rivals || []).forEach((r, idx) => {
      const rn = rivalNodes[idx];
      if (!rn) return;
      rn.grp.visible = true;
      rn.sprite.visible = false;
      const rx = wx(r.x);
      const rFloorPx = st.sampleTerrainY(r.x);
      const rTargetYPx = st.raceStarted ? r.y : (rFloorPx - 46);
      const ry = wy(rTargetYPx);
      rn.grp.position.set(rx, ry, rn.laneZ);
      syncRivalLegMesh(rn, r, st.presets, st.modeConfig);
      rn.legGrp.rotation.z = r.mode === "spring" ? 0 : -r.angle;
      if (rn.isTwin180) {
        rn.legBGrp.rotation.z = -(r.angle + Math.PI);
      }
      const rFloorY = wy(rFloorPx);
      rn.shadow.position.set(0, rFloorY - ry + 0.08, 0);
    });

    // 3) Animate 3D Stars, Eggs, Moving Platforms, Water Waves, Buoys, Islands, Ocean & Downhill Chevrons!
    for (const sm of starMeshes) {
      sm.mesh.visible = !sm.ref.taken;
      if (!sm.ref.taken) {
        sm.mesh.rotation.y = nowSec * 2.8 + sm.baseY;
        sm.mesh.position.y = sm.baseY + Math.sin(nowSec * 3.5 + sm.mesh.position.x) * 0.25;
      }
    }
    for (const em of eggMeshes) {
      em.mesh.visible = !em.ref.taken;
      if (!em.ref.taken) {
        em.mesh.rotation.y = nowSec * 2.0 + em.ref.phase;
        em.mesh.position.y = em.baseY + Math.sin(nowSec * 4 + em.ref.phase) * 0.28;
      }
    }
    for (const mm of movingMeshes) {
      mm.mesh.position.set(wx(mm.ref.body.position.x), wy(mm.ref.body.position.y), 0);
    }
    for (const ws of waterSurfaces) {
      ws.mesh.position.y = ws.baseY + Math.sin(nowSec * 5.2) * 0.08;
    }
    for (const bm of buoyMeshes) {
      bm.mesh.position.y = bm.baseY + Math.sin(nowSec * 5.2 + bm.phase) * 0.12;
    }
    for (const isl of floatingIslands) {
      isl.grp.position.y = isl.baseY + Math.sin(nowSec * 1.1 + isl.phase) * 0.35;
    }
    for (const bl of balloonMeshes) {
      bl.grp.position.y = bl.baseY + Math.sin(nowSec * 1.5 + bl.phase) * 0.45;
    }
    for (const sb of sailboatMeshes) {
      sb.grp.position.x += sb.speed * 0.016;
      if (sb.grp.position.x > sb.maxX) sb.grp.position.x = -12;
    }
    if (oceanTex) {
      oceanTex.offset.x = (nowSec * 0.06) % 1;
    }
    if (downhillTex) {
      // Animated glowing golden >>> boost chevrons flowing downhill!
      downhillTex.offset.x = -((nowSec * 0.85) % 1);
    }
    if (finishTapeMesh) {
      finishTapeMesh.visible = !st.raceFinished;
    }

    // 4) Update 3D Chase Storm Cloud!
    if (st.chaseCloud && st.chaseCloud.active && st.raceStarted && !st.raceFinished) {
      stormCloudGroup.visible = true;
      stormCloudGroup.position.set(wx(st.chaseCloud.x), wy(st.chaseCloud.y) + 0.6, 0.6);
      const pulse = st.chaseCloud.surging ? (1.12 + Math.sin(nowSec * 14) * 0.08) : 1.0;
      stormCloudGroup.scale.set(pulse, pulse, pulse);
    } else {
      stormCloudGroup.visible = false;
    }

    // 5) Sync 3D Particles Pool!
    const pts = st.particles || [];
    for (let i = 0; i < particlePool.length; i += 1) {
      const pm = particlePool[i];
      if (i < pts.length) {
        const pt = pts[i];
        pm.visible = true;
        pm.position.set(wx(pt.x), wy(pt.y), 0.75 + (i % 5) * 0.18);
        const sc = Math.max(0.35, (pt.r || 4) * 0.17 * (pt.life / Math.max(0.01, pt.maxLife)));
        pm.scale.set(sc, sc, sc);
        if (pt.color && pt.color.startsWith("#")) pm.material.color.set(pt.color);
        else pm.material.color.set(0xffffff);
        pm.material.opacity = Math.max(0.15, Math.min(0.95, pt.life / Math.max(0.01, pt.maxLife)));
      } else {
        pm.visible = false;
      }
    }

    // 6) Smooth True 2.5D Oblique Perspective Camera (Scribble Rider 3/4 Elevated Angle!)
    const isPortrait = (W / Math.max(1, H)) < 0.92;
    const targetCamX = px;
    const targetCamY = py;
    // Snap immediately on teleport / cliff respawn so Kkoryong is NEVER left off-screen!
    if (Math.hypot(targetCamX - camSmoothX, targetCamY - camSmoothY) > 7.5) {
      camSmoothX = targetCamX;
      camSmoothY = targetCamY;
    } else {
      camSmoothX += (targetCamX - camSmoothX) * 0.28;
      camSmoothY += (targetCamY - camSmoothY) * 0.20;
    }

    const winZoom = (st.raceFinished && st.playerWon) ? Math.max(0.80, 1 - Math.min(0.20, st.winCeremonySec * 0.22)) : 1.0;
    const shakeX = st.shakeTime > 0 ? (Math.random() - 0.5) * 0.45 : 0;
    const shakeY = st.shakeTime > 0 ? (Math.random() - 0.5) * 0.45 : 0;

    if (isPortrait) {
      // Mobile Portrait 3/4 Oblique 2.5D Camera: generous elevated angle showing road width, 3D legs & upcoming horizon!
      camera.position.set(
        camSmoothX + 2.4 + shakeX,
        camSmoothY + 8.2 * winZoom + shakeY,
        27.8 * winZoom
      );
      camera.lookAt(camSmoothX + 3.2, camSmoothY - 0.2, -0.4);
    } else {
      // Desktop Wide Cinema 2.5D Oblique Camera!
      camera.position.set(
        camSmoothX + 4.8 + shakeX,
        camSmoothY + 7.2 * winZoom + shakeY,
        21.8 * winZoom
      );
      camera.lookAt(camSmoothX + 6.2, camSmoothY - 0.2, -0.4);
    }

    // Sunlight shadow frustum follows player seamlessly!
    dirLight.position.set(camSmoothX + 12, camSmoothY + 28, 18);
    dirLight.target.position.set(camSmoothX + 3, camSmoothY, 0);
    dirLight.target.updateMatrixWorld();

    renderer.render(scene, camera);
  }

  function projectToScreen(worldPxX, worldPxY, W, H, laneZ = 2.15, worldOffsetY = 0.85, worldHeight = 3.25) {
    if (!ready || !camera) return null;
    camera.updateMatrixWorld();
    const baseY = wy(worldPxY) + worldOffsetY;
    const v = new THREE.Vector3(wx(worldPxX), baseY, laneZ);
    const vTop = new THREE.Vector3(wx(worldPxX), baseY + worldHeight, laneZ);
    v.project(camera);
    vTop.project(camera);
    const sx = (v.x * 0.5 + 0.5) * W;
    const sy = (-v.y * 0.5 + 0.5) * H;
    const syTop = (-vTop.y * 0.5 + 0.5) * H;
    return {
      x: sx,
      y: sy,
      pxSize: Math.max(24, Math.min(220, Math.abs(sy - syTop))),
      inView: v.z >= -1 && v.z <= 1 && sx > -140 && sx < W + 140 && sy > -140 && sy < H + 140,
    };
  }

  window.KKORYONG_3D = {
    init,
    syncCourse,
    syncPlayerLegs,
    render,
    projectToScreen,
    getLaneConfig: () => ({ playerZ: 2.15, rivalZs: [-3.55, -1.65, 0.20] }),
    isReady: () => ready,
  };
})();
