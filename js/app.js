/* =========================================================
   💗 app.js — the whole love story
   scenes: intro → cupid → balloons → letter
   ========================================================= */
(() => {
  "use strict";

  /* ---------- elements ---------- */
  const $ = (sel) => document.querySelector(sel);
  const introScene = $("#scene-intro");
  const cupidScene = $("#scene-cupid");
  const birthdayScene = $("#scene-birthday");
  const letterScene = $("#scene-letter");

  const startBtn = $("#startBtn");
  const soundToggle = $("#soundToggle");
  const flashEl = $("#flash");

  const cupidStage = $("#cupidStage");
  const bowWrap = $("#bowWrap");
  const bowSvg = $("#bowSvg");
  const bowString = $("#bowString");
  const arrowWrap = $("#arrowWrap");
  const arrowSvg = $("#arrowSvg");
  const arrowTail = $("#arrowTail");
  const heartWrap = $("#heartWrap");
  const heartSvg = $("#heartSvg");
  const dragMe = $("#dragMe");

  const balloonField = $("#balloonField");
  const balloonHint = $("#balloonHint");
  const balloonCount = $("#balloonCount");

  const wishBtn = $("#wishBtn");
  const wishMsg = $("#wishMsg");
  const wishSection = $(".wish");
  const wishLanterns = $("#wishLanterns");
  const finalHeart = $("#finalHeart");
  const finaleSecret = $("#finaleSecret");

  const giftSection = $("#giftSection");
  const giftStage = $("#giftStage");
  const giftBox = $("#giftBox");
  const giftTitle = $("#giftTitle");
  const giftReveal = $("#giftReveal");
  const giftVideo = $("#giftVideo");
  const giftVideoShell = $("#giftVideoShell");
  const giftPoster = $("#giftPoster");
  const giftFallback = $("#giftFallback");
  const giftToggle = $("#giftToggle");
  const giftSeek = $("#giftSeek");
  const giftTime = $("#giftTime");
  const giftSoundBtn = $("#giftSoundBtn");
  const giftMenuBtn = $("#giftMenuBtn");
  const giftMenu = $("#giftMenu");
  const giftDownload = $("#giftDownload");

  const scrollProgress = $("#scrollProgress");
  const petalsWrap = $("#petals");

  /* ---------- engines ---------- */
  const audio = new AudioEngine();
  const fx = new ParticleFX($("#fx"));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canHover = window.matchMedia("(hover: hover)").matches;

  /* ---------- state ---------- */
  let currentScene = "intro";
  let cupidActive = true;
  let dragging = false;
  let dragId = null;
  let dragStart = { x: 0, y: 0 };
  let pullPx = 0;
  let cupidTilt = -17; // degrees, recomputed to aim at the heart

  const BALLOON_TOTAL = 10;
  const MAX_ACTIVE_BALLOONS = 8;
  const MIN_ACTIVE_BALLOONS = 3;
  let balloonsActive = false;
  let balloonsSpawned = 0;
  let balloonsPopped = 0;
  let activeBalloons = 0;
  let spawnTimer = null;
  let laneBag = [];

  let giftOpened = false;
  let giftVideoFailed = false;
  let giftSourceIndex = 0;
  let giftPlayRequested = false;
  let giftLoadingTimer = null;
  let giftUserPaused = false;
  let finaleTaps = 0;
  let scrollQueued = false;

  const NOCK = { x: 62, y: 230 };          // bow-string nock in SVG space
  const SVG_W = 300, SVG_H = 460;
  const ARROW_TIP_RATIO = 258 / 260;

  // drop the birthday movie in as assets/gift.mp4 (or .webm)
  const GIFT_VIDEO_CANDIDATES = ["assets/gift.mp4", "assets/gift.webm"];

  /* =========================================================
     ambient hearts
     ========================================================= */
  function buildAmbient() {
    const wrap = $("#ambient");
    const glyphs = ["💗", "💕", "💖", "✨", "🎀", "🩷"];
    const n = reduceMotion ? 4 : 11;
    for (let i = 0; i < n; i++) {
      const s = document.createElement("span");
      s.className = "float-heart";
      s.textContent = glyphs[(Math.random() * glyphs.length) | 0];
      s.style.left = `${Math.random() * 100}vw`;
      s.style.fontSize = `${12 + Math.random() * 26}px`;
      s.style.animationDuration = `${16 + Math.random() * 18}s`;
      s.style.animationDelay = `${-Math.random() * 32}s`;
      s.style.setProperty("--o", (0.1 + Math.random() * 0.22).toFixed(2));
      wrap.appendChild(s);
    }
  }

  function buildPetals() {
    if (!petalsWrap || reduceMotion) return;
    const colors = ["#ffb6d3", "#ff9ec7", "#f3b6ff", "#ffd9b8", "#ffc2dd"];
    const count = window.innerWidth < 700 ? 6 : 10;
    for (let i = 0; i < count; i++) {
      const p = document.createElement("span");
      p.className = "petal";
      p.style.left = `${Math.random() * 100}%`;
      p.style.setProperty("--w", `${6 + Math.random() * 8}px`);
      p.style.setProperty("--pc", colors[(Math.random() * colors.length) | 0]);
      p.style.setProperty("--dur", `${18 + Math.random() * 16}s`);
      p.style.setProperty("--delay", `${-Math.random() * 30}s`);
      p.style.setProperty("--drift", `${-28 + Math.random() * 76}px`);
      p.style.setProperty("--po", (0.18 + Math.random() * 0.3).toFixed(2));
      petalsWrap.appendChild(p);
    }
  }

  /* =========================================================
     audio toggle
     ========================================================= */
  function paintSoundBtn() {
    const on = audio.enabled;
    soundToggle.classList.toggle("muted", !on);
    soundToggle.setAttribute("aria-label", on ? "Mute sound" : "Unmute sound");
  }

  function initSoundPreference() {
    try {
      const saved = localStorage.getItem("anisha-sound");
      if (saved === "off") audio.enabled = false;
    } catch (err) { /* private mode */ }
    paintSoundBtn();
  }

  soundToggle.addEventListener("click", () => {
    audio.init();
    audio.setEnabled(!audio.enabled);
    try {
      localStorage.setItem("anisha-sound", audio.enabled ? "on" : "off");
    } catch (err) { /* private mode */ }
    paintSoundBtn();
    if (audio.enabled) { audio.click(); setTimeout(() => audio.sparkle(), 60); }
  });

  function unlockAudio() {
    audio.init();
  }

  /* =========================================================
     scene switching
     ========================================================= */
  const sceneMap = {
    intro: introScene,
    cupid: cupidScene,
    birthday: birthdayScene,
    letter: letterScene
  };

  function setScene(name, { scrollable = false } = {}) {
    Object.keys(sceneMap).forEach((key) => {
      if (key !== name) sceneMap[key].hidden = true;
    });
    const el = sceneMap[name];
    el.hidden = false;
    currentScene = name;

    document.body.classList.toggle("lock-scroll", !scrollable);
    document.body.classList.toggle("is-letter", name === "letter");
    if (scrollable) window.scrollTo(0, 0);
    if (name !== "letter") scrollProgress.style.transform = "scaleX(0)";
    else requestAnimationFrame(updateScrollProgress);

    el.classList.remove("scene-enter");
    void el.offsetWidth;
    el.classList.add("scene-enter");
  }

  function flash() {
    flashEl.classList.remove("go");
    void flashEl.offsetWidth;
    flashEl.classList.add("go");
  }

  /* =========================================================
     intro → cupid
     ========================================================= */
  startBtn.addEventListener("click", () => {
    if (startBtn.disabled) return;
    startBtn.disabled = true;
    unlockAudio();
    audio.click();
    setTimeout(() => audio.sparkle(), 90);

    flash();
    setScene("cupid");
    requestAnimationFrame(updateTilt);
    setTimeout(updateTilt, 380); // after the scene-in animation settles
    setTimeout(() => audio.whoosh(0.6, 0.09), 80);
    setTimeout(() => audio.chime(), 620);

    // give the hint a little attention pulse
    setTimeout(() => {
      dragMe.classList.remove("hide");
    }, 900);

    setTimeout(() => { startBtn.disabled = false; }, 1200);
  });

  /* =========================================================
     CUPID — pull the bowstring, release, arrow flies
     ========================================================= */
  function nockScreenPos() {
    const ctm = bowSvg.getScreenCTM();
    if (!ctm) {
      const r = bowSvg.getBoundingClientRect();
      return {
        x: r.left + (NOCK.x / SVG_W) * r.width,
        y: r.top + (NOCK.y / SVG_H) * r.height
      };
    }
    const pt = bowSvg.createSVGPoint();
    pt.x = NOCK.x;
    pt.y = NOCK.y;
    const p = pt.matrixTransform(ctm);
    return { x: p.x, y: p.y };
  }

  function unitPx() {
    const m = bowSvg.getScreenCTM();
    if (!m) return bowSvg.getBoundingClientRect().width / SVG_W || 1;
    return Math.hypot(m.a, m.b) || 1;
  }

  function heartCenter() {
    const r = heartWrap.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }

  // Tilt the whole bow around its nock so the arrow points at the heart.
  // Rotating around the nock keeps the nock in place, so one pass is enough.
  function updateTilt() {
    if (cupidScene.hidden) return;
    const n = nockScreenPos();
    const h = heartCenter();
    let deg = (Math.atan2(h.y - n.y, h.x - n.x) * 180) / Math.PI;
    deg = Math.max(-30, Math.min(-4, deg));
    cupidTilt = deg;
    bowWrap.style.setProperty("--tilt", `${deg.toFixed(2)}deg`);
    setString(NOCK.x - pullPx / unitPx(), NOCK.y);
  }

  function setString(nx, ny) {
    bowString.setAttribute("d", `M62 52 L ${nx} ${ny} L 62 408`);
  }

  function setArrow(pull) {
    arrowWrap.style.transform = `translate(${-pull}px, -50%)`;
  }

  function maxPullPx() {
    const n = nockScreenPos();
    const room = n.x - 2; // keep the arrow tail on-screen on tiny phones
    return Math.max(52, Math.min(190, bowWrap.clientWidth * 0.7, room));
  }

  function isNearNock(e) {
    const n = nockScreenPos();
    const d = Math.hypot(e.clientX - n.x, e.clientY - n.y);
    const arrowR = arrowWrap.getBoundingClientRect();
    const nearArrow =
      e.clientX >= arrowR.left - 26 && e.clientX <= arrowR.right + 26 &&
      e.clientY >= arrowR.top - 30 && e.clientY <= arrowR.bottom + 30;
    return d < Math.max(120, bowWrap.clientWidth * 0.6) || nearArrow;
  }

  function applyPull(px) {
    pullPx = px;
    setString(NOCK.x - px / unitPx(), NOCK.y);
    setArrow(px);
  }

  function resetStringAndArrow(animate = false) {
    const from = arrowWrap.style.transform || "translate(0px, -50%)";
    setString(NOCK.x, NOCK.y);
    pullPx = 0;
    if (animate) {
      const anim = arrowWrap.animate(
        [{ transform: from }, { transform: "translate(0px, -50%)" }],
        { duration: 300, easing: "cubic-bezier(.22,.9,.32,1.15)" }
      );
      anim.onfinish = () => { arrowWrap.style.transform = "translate(0px, -50%)"; };
    } else {
      arrowWrap.style.transform = "translate(0px, -50%)";
    }
  }

  function vibrateString(duration = 430) {
    if (reduceMotion) { setString(NOCK.x, NOCK.y); return; }
    const start = performance.now();
    function frame(now) {
      const t = Math.min(1, (now - start) / duration);
      if (t >= 1) { setString(NOCK.x, NOCK.y); return; }
      const off = Math.sin(t * Math.PI * 9) * 15 * (1 - t);
      setString(NOCK.x + off, NOCK.y);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  cupidStage.addEventListener("pointerdown", (e) => {
    if (!cupidActive || dragging) return;
    if (!isNearNock(e)) return;
    e.preventDefault();

    dragging = true;
    dragId = e.pointerId;
    dragStart = { x: e.clientX, y: e.clientY };
    pullPx = 0;

    cupidStage.classList.add("grabbing");
    dragMe.classList.add("hide");
    audio.drawStart();
    try { cupidStage.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  });

  cupidStage.addEventListener("pointermove", (e) => {
    if (!dragging || e.pointerId !== dragId) return;
    e.preventDefault();

    const rawX = e.clientX - dragStart.x;
    const rawY = e.clientY - dragStart.y;
    const rad = (cupidTilt * Math.PI) / 180;

    // project the drag onto the bow's local back-direction (-X)
    const proj = rawX * -Math.cos(rad) + rawY * -Math.sin(rad);
    const max = maxPullPx();
    const px = Math.max(0, Math.min(max, proj));

    applyPull(px);
    audio.drawUpdate(px / max);
  });

  function endDrag(e) {
    if (!dragging || (e && e.pointerId !== dragId)) return;
    dragging = false;
    dragId = null;
    cupidStage.classList.remove("grabbing");

    if (pullPx > 34) {
      fireArrow();
    } else {
      audio.drawStop();
      audio.click();
      resetStringAndArrow(true);
      setTimeout(() => dragMe.classList.remove("hide"), 600);
    }
  }

  cupidStage.addEventListener("pointerup", endDrag);
  cupidStage.addEventListener("pointercancel", endDrag);

  // Follow the arrow's line of travel through the heart's real SVG outline.
  function heartPierceSpan() {
    const path = heartSvg.querySelector("path");
    const ctm = heartSvg.getScreenCTM();
    const n = nockScreenPos();
    const rad = (cupidTilt * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);

    if (path && ctm && typeof path.isPointInFill === "function") {
      const inv = ctm.inverse();
      const maxDist = Math.hypot(window.innerWidth, window.innerHeight) * 1.3;
      let entry = null;
      let exit = null;

      try {
        for (let d = 0; d < maxDist; d += 2) {
          const p = heartSvg.createSVGPoint();
          p.x = n.x + cos * d;
          p.y = n.y + sin * d;
          const local = p.matrixTransform(inv);
          if (path.isPointInFill(local)) {
            if (entry === null) entry = d;
            exit = d;
          } else if (entry !== null) {
            break;
          }
        }
      } catch (err) {
        entry = null;
      }

      if (entry !== null && exit !== null) return { entry, exit };
    }

    // fallback: intersect the ray with the heart's on-screen bounds
    const r = heartWrap.getBoundingClientRect();
    let near = -Infinity;
    let far = Infinity;
    const axis = (origin, dir, min, max) => {
      if (Math.abs(dir) < 0.0001) {
        return origin >= min && origin <= max ? [-Infinity, Infinity] : [Infinity, -Infinity];
      }
      let t1 = (min - origin) / dir;
      let t2 = (max - origin) / dir;
      if (t1 > t2) [t1, t2] = [t2, t1];
      return [t1, t2];
    };
    const [xNear, xFar] = axis(n.x, cos, r.left, r.right);
    const [yNear, yFar] = axis(n.y, sin, r.top, r.bottom);
    near = Math.max(xNear, yNear);
    far = Math.min(xFar, yFar);

    if (!Number.isFinite(near) || !Number.isFinite(far) || far <= near || far <= 0) {
      const c = heartCenter();
      const dist = Math.hypot(c.x - n.x, c.y - n.y);
      return { entry: Math.max(0, dist - 24), exit: dist + 24 };
    }
    return { entry: Math.max(0, near), exit: far };
  }

  function onArrowEntry(point) {
    audio.impact();
    heartWrap.classList.add("hit");
    cupidStage.classList.add("shake");
    setTimeout(() => cupidStage.classList.remove("shake"), 500);

    fx.heartBurst(point.x, point.y, 16, 0.8);
    fx.sparkleBurst(point.x, point.y, 12);
  }

  function onArrowThrough(point) {
    audio.chimeSoft();
    fx.heartBurst(point.x, point.y, 11, 0.75);
    fx.sparkleBurst(point.x, point.y, 10);

    // reveal the tail on the near side: head out the far side, fletching out the near side
    arrowTail.classList.add("show");

    const c = heartCenter();
    setTimeout(() => audio.heartbeat(), 280);
    setTimeout(() => heartbeatPulse(c.x, c.y), 560);
    setTimeout(goToBirthday, 2400);
  }

  function fireArrow() {
    if (!cupidActive) return;
    cupidActive = false;
    dragging = false;
    cupidStage.classList.remove("grabbing");

    audio.shoot();
    vibrateString();

    const n = nockScreenPos();
    const rad = (cupidTilt * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const arrowW = arrowWrap.clientWidth;
    const span = heartPierceSpan();

    // first the head breaks the skin, then it pushes clean out the far side
    const entryTip = span.entry + Math.min(6, arrowW * 0.025);
    const protrude = Math.max(24, Math.min(70, arrowW * 0.25));
    const finalTip = span.exit + protrude;

    // position the near-side tail opposite the head, as if one long arrow went through
    const tailOut = Math.max(34, Math.min(72, arrowW * 0.28));
    const tailAt = entryTip - tailOut;
    arrowTail.style.width = `${arrowW}px`;
    arrowTail.style.setProperty("--tail-clip", `${tailOut + 18}px`);
    arrowTail.style.transform = `translate(${tailAt}px, -50%)`;
    arrowTail.classList.remove("show");

    const startTip = Math.max(0, arrowW * ARROW_TIP_RATIO - pullPx);
    const contactTravel = Math.max(0, entryTip - startTip);
    const finalTravel = Math.max(contactTravel, finalTip - startTip);
    const baseX = -pullPx;
    const contactAt = baseX + contactTravel;
    const finalAt = baseX + finalTravel;
    const from = `translate(${baseX}px, -50%)`;
    const contact = `translate(${contactAt}px, -50%)`;
    const through = `translate(${finalAt}px, -50%)`;

    const entryPoint = { x: n.x + cos * entryTip, y: n.y + sin * entryTip };
    const exitPoint = { x: n.x + cos * finalTip, y: n.y + sin * finalTip };

    const flight = arrowWrap.animate(
      [{ transform: from }, { transform: contact }],
      { duration: reduceMotion ? 40 : 150, easing: "cubic-bezier(.18,.72,.26,1)", fill: "forwards" }
    );

    flight.onfinish = () => {
      arrowWrap.style.transform = contact;
      try { flight.cancel(); } catch (err) { /* ignore */ }
      onArrowEntry(entryPoint);

      const pierce = () => {
        const anim = arrowWrap.animate(
          [{ transform: contact }, { transform: through }],
          { duration: reduceMotion ? 40 : 220, easing: "cubic-bezier(.46,.02,.7,.16)", fill: "forwards" }
        );

        anim.onfinish = () => {
          arrowWrap.style.transform = through;
          try { anim.cancel(); } catch (err) { /* ignore */ }
          arrowSvg.classList.add("quiver");
          onArrowThrough(exitPoint);
        };
      };

      // no waiting at contact — the arrow keeps travelling straight through
      pierce();
    };
  }

  function heartbeatPulse(x, y) {
    const c = heartCenter();
    fx.heartBurst(x || c.x, y || c.y, 10, 0.6);
  }

  /* =========================================================
     balloons
     ========================================================= */
  const PALETTES = [
    ["#ff5c93", "#ffb0cc"], ["#ff4d6d", "#ffb3c1"], ["#e0245e", "#ff8fb8"],
    ["#d98bff", "#f0c8ff"], ["#ff9e6b", "#ffd1a6"], ["#ff6b9d", "#ffc2dd"],
    ["#f06292", "#ffd1e6"], ["#c86bff", "#e8b6ff"], ["#ff8a65", "#ffd0b8"],
    ["#ff87ab", "#ffd6e8"]
  ];

  const LANES = [11, 19, 27, 35, 43, 57, 65, 73, 81, 89];

  function nextLane() {
    if (!laneBag.length) {
      laneBag = LANES.slice();
      for (let i = laneBag.length - 1; i > 0; i--) {
        const j = (Math.random() * (i + 1)) | 0;
        [laneBag[i], laneBag[j]] = [laneBag[j], laneBag[i]];
      }
    }
    return laneBag.pop() + (Math.random() * 4 - 2);
  }

  function spawnBalloon() {
    if (!balloonsActive || balloonsPopped >= BALLOON_TOTAL) return;
    if (activeBalloons >= MAX_ACTIVE_BALLOONS) return;

    const i = balloonsSpawned++;
    const [c, c2] = PALETTES[i % PALETTES.length];
    const lane = nextLane();
    const size = (0.84 + Math.random() * 0.3).toFixed(2);
    const dur = (8.2 + Math.random() * 4.2).toFixed(2);

    const slot = document.createElement("div");
    slot.className = "balloon-slot";
    slot.style.cssText = `--l:${lane.toFixed(1)};--s:${size};--dur:${dur}s;`;

    const bob = document.createElement("div");
    bob.className = "balloon-bob";

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "balloon";
    btn.style.cssText = `--c:${c};--c2:${c2};`;
    btn.dataset.color = c;
    btn.setAttribute("aria-label", `Pop balloon ${i + 1}`);

    btn.innerHTML = `
      <svg class="balloon-string" viewBox="0 0 20 100" aria-hidden="true">
        <path d="M10 2 C 4 22, 16 40, 9 60 C 4 74, 12 86, 10 98"/>
      </svg>`;

    btn.addEventListener("pointerenter", () => {
      if (canHover && balloonsActive) audio.hoverTick();
    });

    // when one floats away without being popped, quietly keep the stream going
    slot.addEventListener("animationend", (e) => {
      if (e.target !== slot || e.animationName !== "balloonFloat") return;
      if (slot.classList.contains("popped")) return;
      activeBalloons = Math.max(0, activeBalloons - 1);
      slot.remove();
      if (activeBalloons < MIN_ACTIVE_BALLOONS) nudgeSpawn();
      else scheduleSpawn();
    });

    bob.appendChild(btn);
    slot.appendChild(bob);
    balloonField.appendChild(slot);
    activeBalloons += 1;
  }

  function spawnDelay() {
    if (activeBalloons === 0) return 150 + Math.random() * 200;
    if (activeBalloons < 3) return 450 + Math.random() * 450;
    if (activeBalloons < 6) return 800 + Math.random() * 700;
    return 1200 + Math.random() * 800;
  }

  // one rolling timer: every balloon gets its own random start time, so they
  // arrive as a loose stream instead of floating away in batches
  function scheduleSpawn(delay = spawnDelay()) {
    if (!balloonsActive || balloonsPopped >= BALLOON_TOTAL || spawnTimer) return;
    spawnTimer = setTimeout(() => {
      spawnTimer = null;
      if (!balloonsActive || balloonsPopped >= BALLOON_TOTAL) return;
      if (activeBalloons < MAX_ACTIVE_BALLOONS) spawnBalloon();
      scheduleSpawn();
    }, delay);
  }

  // if the screen gets too empty, pull the next one in a little sooner
  function nudgeSpawn(delay = 100 + Math.random() * 180) {
    if (!balloonsActive || balloonsPopped >= BALLOON_TOTAL) return;
    clearTimeout(spawnTimer);
    spawnTimer = null;
    scheduleSpawn(delay);
  }

  function startBalloonShow() {
    clearTimeout(spawnTimer);
    spawnTimer = null;
    balloonField.innerHTML = "";
    balloonsSpawned = 0;
    balloonsPopped = 0;
    activeBalloons = 0;
    laneBag = [];
    balloonsActive = true;

    balloonCount.textContent = `0 / ${BALLOON_TOTAL}`;
    balloonCount.classList.remove("pulse");
    balloonHint.classList.remove("all-popped");

    // seed one immediately, then let the loose random stream fill the screen
    spawnBalloon();
    scheduleSpawn(260 + Math.random() * 260);
  }

  balloonField.addEventListener("click", (e) => {
    const btn = e.target.closest(".balloon");
    if (!btn || !balloonsActive || btn.classList.contains("popped")) return;
    popBalloon(btn);
  });

  function popBalloon(btn) {
    btn.classList.add("popped");
    btn.disabled = true;
    const slot = btn.closest(".balloon-slot");
    if (slot) slot.classList.add("popped");

    audio.pop();

    const r = btn.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    fx.balloonBurst(cx, cy, btn.dataset.color || "#ff6b9d", 22);

    activeBalloons = Math.max(0, activeBalloons - 1);
    balloonsPopped += 1;
    balloonCount.textContent = `${balloonsPopped} / ${BALLOON_TOTAL}`;
    balloonCount.classList.remove("pulse");
    void balloonCount.offsetWidth;
    balloonCount.classList.add("pulse");

    if (slot) setTimeout(() => slot.remove(), 480);

    if (balloonsPopped >= BALLOON_TOTAL) {
      balloonsActive = false;
      clearTimeout(spawnTimer);
      spawnTimer = null;
      allBalloonsPopped();
    } else if (activeBalloons < MIN_ACTIVE_BALLOONS) {
      nudgeSpawn();
    } else {
      scheduleSpawn();
    }
  }

  function allBalloonsPopped() {
    balloonHint.classList.add("all-popped");
    balloonHint.textContent = "You popped them all! Opening your letter 💌";
    audio.confetti();
    fx.celebration();

    setTimeout(() => {
      // keep the birthday song looping through the letter and finale
      audio.whoosh(0.7, 0.11);
      flash();
      fx.clear();
      setScene("letter", { scrollable: true });
      setTimeout(() => {
        audio.paper();
        audio.chime();
        fx.riseHearts(12);
      }, 550);
      setTimeout(() => audio.sparkle(), 1200);
    }, 2100);
  }

  /* =========================================================
     intro to birthday
     ========================================================= */
  function goToBirthday() {
    audio.whoosh(0.65, 0.1);
    flash();
    setScene("birthday");
    startBalloonShow();

    setTimeout(() => audio.startBirthdaySong(), 650);
    setTimeout(() => {
      audio.sparkle();
      fx.sparkleBurst(window.innerWidth / 2, window.innerHeight * 0.28, 16);
    }, 900);
  }

  /* =========================================================
     wish + finale
     ========================================================= */
  function releaseLanterns(originX, originY) {
    if (!wishLanterns || reduceMotion) return;
    const wr = wishSection.getBoundingClientRect();
    const x = originX - wr.left;
    const y = originY - wr.top;
    for (let i = 0; i < 4; i++) {
      const l = document.createElement("span");
      l.className = "lantern";
      l.textContent = i % 3 === 0 ? "🏮" : "✨";
      l.style.setProperty("--x", `${x + (i - 1.5) * 22}px`);
      l.style.setProperty("--y", `${y + 4}px`);
      l.style.setProperty("--fs", `${1.05 + Math.random() * .6}rem`);
      l.style.setProperty("--dur", `${3 + Math.random() * .9}s`);
      l.style.setProperty("--delay", `${i * .11}s`);
      l.style.setProperty("--drift", `${-26 + i * 18}px`);
      l.addEventListener("animationend", () => l.remove(), { once: true });
      wishLanterns.appendChild(l);
    }
  }

  let wishCooldown = false;
  wishBtn.addEventListener("click", () => {
    if (wishCooldown) return;
    wishCooldown = true;
    setTimeout(() => { wishCooldown = false; }, 900);

    unlockAudio();
    audio.wish();
    const r = wishBtn.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    fx.riseHearts(30, cx, r.top);
    fx.sparkleBurst(cx, r.top, 24);
    releaseLanterns(cx, r.top);
    wishMsg.classList.add("show");

    wishBtn.animate(
      [{ transform: "scale(1)" }, { transform: "scale(.94)" }, { transform: "scale(1.03)" }, { transform: "scale(1)" }],
      { duration: 420, easing: "ease-out" }
    );
    setTimeout(() => audio.chime(), 480);
  });

  finalHeart.addEventListener("click", () => {
    unlockAudio();
    audio.heartbeat();
    finaleTaps += 1;
    const r = finalHeart.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    fx.heartBurst(cx, cy, 26, 1.25);
    fx.sparkleBurst(cx, cy, 18);

    if (finaleTaps >= 5 && !finaleSecret.classList.contains("show")) {
      finaleSecret.classList.add("show");
      audio.chime();
      fx.riseHearts(16, cx, r.top);
    }
  });

  /* =========================================================
     the gift + the little movie inside
     ========================================================= */
  function fitGiftVideoFrame() {
    if (!giftVideo.videoWidth || !giftVideo.videoHeight) return;
    const ratio = giftVideo.videoWidth / giftVideo.videoHeight;
    giftVideoShell.classList.remove("portrait", "square");
    giftVideoShell.style.aspectRatio = "";
    if (ratio < 0.68) {
      giftVideoShell.classList.add("portrait");
      giftVideoShell.style.aspectRatio = "9 / 16";
    } else if (ratio < 0.92) {
      giftVideoShell.classList.add("portrait");
      giftVideoShell.style.aspectRatio = "3 / 4";
    } else if (ratio < 1.15) {
      giftVideoShell.classList.add("square");
      giftVideoShell.style.aspectRatio = "1 / 1";
    }
  }

  function formatVideoTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) seconds = 0;
    const total = Math.floor(seconds);
    return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
  }

  function updateGiftProgress() {
    const duration = Number.isFinite(giftVideo.duration) ? giftVideo.duration : 0;
    const current = Number.isFinite(giftVideo.currentTime) ? giftVideo.currentTime : 0;
    if (giftSeek && document.activeElement !== giftSeek) {
      giftSeek.value = duration > 0 ? String(Math.round((current / duration) * 1000)) : "0";
    }
    if (giftTime) giftTime.textContent = `${formatVideoTime(current)} / ${formatVideoTime(duration)}`;
  }

  function updateGiftToggle() {
    const playing = !giftVideo.paused && !giftVideo.ended;
    giftToggle.setAttribute(
      "aria-label",
      playing ? "Pause video" : giftVideo.ended ? "Replay video" : "Play video"
    );
    giftStage.classList.toggle("playing", playing);
  }

  function updateGiftSoundButton() {
    const muted = giftVideo.muted || giftVideo.volume === 0;
    giftSoundBtn.classList.toggle("muted", muted);
    giftSoundBtn.setAttribute("aria-pressed", String(muted));
    giftSoundBtn.setAttribute("aria-label", muted ? "Unmute video sound" : "Mute video sound");
  }

  function setGiftDownload() {
    const source = giftVideo.currentSrc || giftVideo.getAttribute("src") || GIFT_VIDEO_CANDIDATES[0];
    const ext = source.split("?")[0].toLowerCase().endsWith(".webm") ? "webm" : "mp4";
    giftDownload.href = source;
    giftDownload.download = `Happy-Birthday-Anisha.${ext}`;
  }

  function closeGiftMenu(returnFocus = false) {
    giftMenu.hidden = true;
    giftMenuBtn.setAttribute("aria-expanded", "false");
    if (returnFocus) giftMenuBtn.focus();
  }

  function setGiftLoading(on) {
    clearTimeout(giftLoadingTimer);
    giftLoadingTimer = null;
    giftStage.classList.toggle("video-loading", !!on && !giftVideoFailed);
    if (!on) return;
    // don't leave a spinner forever on a stalled connection — let her tap again
    giftLoadingTimer = setTimeout(() => {
      if (giftVideoFailed || !giftStage.classList.contains("video-loading")) return;
      giftPlayRequested = false;
      setGiftLoading(false);
      audio.setVideoPlaybackActive(false);
      updateGiftToggle();
    }, 25000);
  }

  function centerGiftVideo() {
    if (!giftVideoShell || currentScene !== "letter") return;
    const rect = giftVideoShell.getBoundingClientRect();
    const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const top = window.scrollY + rect.top + rect.height / 2 - window.innerHeight / 2;
    window.scrollTo({
      top: Math.min(max, Math.max(0, top)),
      behavior: reduceMotion ? "auto" : "smooth"
    });
  }

  function failGiftPlayback() {
    giftPlayRequested = false;
    setGiftLoading(false);
    giftStage.classList.remove("playing", "video-started");
    audio.setVideoPlaybackActive(false);
    updateGiftToggle();
  }

  function showGiftFallback() {
    if (giftVideoFailed) return;
    giftVideoFailed = true;
    giftPlayRequested = false;
    setGiftLoading(false);
    giftFallback.hidden = false;
    giftVideo.hidden = true;
    giftStage.classList.add("has-error");
    giftStage.classList.remove("playing", "video-started");
    try { giftVideo.pause(); } catch (err) { /* ignore */ }
    audio.setVideoPlaybackActive(false);
    updateGiftToggle();
  }

  // try assets/gift.mp4 first, then assets/gift.webm, then a sweet fallback
  function tryNextGiftSource() {
    if (giftVideoFailed) return;
    if (giftSourceIndex >= GIFT_VIDEO_CANDIDATES.length) {
      showGiftFallback();
      return;
    }
    giftVideo.src = GIFT_VIDEO_CANDIDATES[giftSourceIndex++];
    // with preload="none" we deliberately wait until the gift is opened
    if (giftVideo.preload !== "none") giftVideo.load();
  }

  giftVideo.addEventListener("error", () => {
    if (giftVideoFailed) return;
    if (giftSourceIndex < GIFT_VIDEO_CANDIDATES.length) {
      giftVideo.removeAttribute("src");
      tryNextGiftSource();
    } else {
      showGiftFallback();
    }
  });

  function playGiftVideo() {
    if (giftVideoFailed) return;
    unlockAudio();
    if (giftVideo.ended) {
      try { giftVideo.currentTime = 0; } catch (err) { /* not ready yet */ }
    }
    giftUserPaused = false;
    giftPlayRequested = true;
    setGiftLoading(true);
    // silence the whole procedural soundtrack the instant the movie starts
    audio.setVideoPlaybackActive(true);

    const attempt = giftVideo.play();
    if (!attempt || typeof attempt.catch !== "function") return;

    attempt.catch((err) => {
      if (!giftPlayRequested) return;
      const reason = err && err.name;
      if (reason === "AbortError") return; // a newer load/play is taking over

      // Some mobile browsers still block sound on the first tap. Start the
      // picture muted rather than leaving her staring at a black frame.
      if (reason === "NotAllowedError" && !giftVideo.muted) {
        giftVideo.muted = true;
        updateGiftSoundButton();
        const mutedAttempt = giftVideo.play();
        if (mutedAttempt && typeof mutedAttempt.catch === "function") {
          mutedAttempt.catch((mutedErr) => {
            if (mutedErr && mutedErr.name === "AbortError") return;
            failGiftPlayback();
          });
        }
        return;
      }

      // The source may still be warming up; try once more when it can play.
      if (!giftVideo.error && giftVideo.readyState < 3) {
        giftVideo.addEventListener("canplay", () => {
          if (giftPlayRequested && giftVideo.paused) playGiftVideo();
        }, { once: true });
        return;
      }

      failGiftPlayback();
    });

    setTimeout(() => {
      if (!giftVideoFailed && (giftVideo.error || (giftVideo.readyState === 0 && giftVideo.networkState === 3))) {
        showGiftFallback();
      }
    }, 1400);
  }

  function openGift() {
    if (!giftStage || giftOpened) return;
    giftOpened = true;
    unlockAudio();
    audio.giftOpen();

    giftStage.classList.add("opened");
    giftBox.setAttribute("aria-expanded", "true");
    giftBox.setAttribute("aria-label", "Your birthday gift is open");
    giftBox.disabled = true;
    giftReveal.setAttribute("aria-hidden", "false");
    giftTitle.innerHTML = 'For you, <span class="script-name">Anisha</span>';
    const giftSub = giftSection.querySelector(".gift-sub");
    if (giftSub) giftSub.textContent = "a little piece of my heart, just for you.";

    // start buffering the movie only now, while she looks at the black screen
    if (!giftVideoFailed) {
      giftVideo.preload = "auto";
      try { giftVideo.load(); } catch (err) { /* keep the existing source */ }
    }

    const r = giftBox.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height * .3;
    fx.confettiBurst(cx, cy, "#e8b86d", 26);
    fx.heartBurst(cx, cy, 18, 1.1);
    fx.sparkleBurst(cx, cy, 22);
    fx.riseHearts(12, cx, r.bottom);

    // bring the opened movie up into the middle of her screen
    requestAnimationFrame(() => {
      requestAnimationFrame(centerGiftVideo);
    });
    // the reveal needs a moment to grow; centre again once the page is tall enough
    setTimeout(centerGiftVideo, reduceMotion ? 0 : 1050);

    // the movie waits on its black poster — one tap starts it
    setTimeout(updateScrollProgress, 1100);
  }

  giftBox.addEventListener("click", openGift);
  giftPoster.addEventListener("click", playGiftVideo);
  giftVideo.addEventListener("click", () => {
    if (giftVideo.paused || giftVideo.ended) { playGiftVideo(); }
    else { giftUserPaused = true; giftVideo.pause(); }
  });
  giftToggle.addEventListener("click", () => {
    if (giftVideo.paused || giftVideo.ended) { playGiftVideo(); }
    else { giftUserPaused = true; giftVideo.pause(); }
  });
  giftSeek.addEventListener("input", () => {
    if (!Number.isFinite(giftVideo.duration) || giftVideo.duration <= 0) return;
    giftVideo.currentTime = (Number(giftSeek.value) / 1000) * giftVideo.duration;
    updateGiftProgress();
  });
  giftSoundBtn.addEventListener("click", () => {
    giftVideo.muted = !giftVideo.muted;
    if (!giftVideo.muted) giftVideo.volume = 1;
    updateGiftSoundButton();
  });
  giftMenuBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const willOpen = giftMenu.hidden;
    giftMenu.hidden = !willOpen;
    giftMenuBtn.setAttribute("aria-expanded", String(willOpen));
  });
  giftDownload.addEventListener("click", () => setTimeout(closeGiftMenu, 0));
  document.addEventListener("pointerdown", (e) => {
    if (!giftMenu.hidden && !e.target.closest(".gp-menu-wrap")) closeGiftMenu();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !giftMenu.hidden) closeGiftMenu(true);
  });

  giftVideo.addEventListener("loadedmetadata", () => {
    fitGiftVideoFrame();
    updateGiftProgress();
    updateGiftSoundButton();
    setGiftDownload();
  });
  giftVideo.addEventListener("durationchange", updateGiftProgress);
  giftVideo.addEventListener("timeupdate", updateGiftProgress);
  giftVideo.addEventListener("seeked", updateGiftProgress);
  giftVideo.addEventListener("play", () => {
    giftPlayRequested = true;
    setGiftLoading(false);
    giftStage.classList.add("playing", "video-started");
    giftPoster.setAttribute("aria-hidden", "true");
    giftPoster.tabIndex = -1;
    closeGiftMenu();
    audio.setVideoPlaybackActive(true);
    updateGiftToggle();
  });
  giftVideo.addEventListener("pause", () => {
    if (!giftUserPaused && giftPlayRequested && !giftVideo.ended) {
      // Browser auto-paused (e.g., scroll off-screen) — resume silently
      giftVideo.play().catch(() => { /* ignore */ });
      return;
    }
    giftUserPaused = false; // reset for next user action
    giftPlayRequested = false;
    setGiftLoading(false);
    audio.setVideoPlaybackActive(false);
    updateGiftToggle();
  });
  giftVideo.addEventListener("volumechange", updateGiftSoundButton);
  giftVideo.addEventListener("ended", () => {
    giftPlayRequested = false;
    setGiftLoading(false);
    giftStage.classList.remove("playing", "video-started");
    giftPoster.removeAttribute("aria-hidden");
    giftPoster.tabIndex = 0;
    audio.setVideoPlaybackActive(false);
    updateGiftProgress();
    updateGiftToggle();
  });

  /* =========================================================
     reading progress
     ========================================================= */
  function updateScrollProgress() {
    if (!scrollProgress) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    scrollProgress.style.transform = `scaleX(${p.toFixed(4)})`;
  }

  window.addEventListener("scroll", () => {
    if (currentScene !== "letter" || scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(() => {
      scrollQueued = false;
      updateScrollProgress();
    });
  }, { passive: true });

  /* =========================================================
     scroll reveal
     ========================================================= */
  function setupReveal() {
    const items = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.16, rootMargin: "0px 0px -6% 0px" }
    );
    items.forEach((el) => {
      if (!el.classList.contains("in")) io.observe(el);
    });
  }

  /* =========================================================
     tiny hover sounds
     ========================================================= */
  function setupHoverSounds() {
    if (!canHover) return;
    const targets = document.querySelectorAll(".btn, .reason-card, .sound-toggle, .final-heart, .gift-tap, .gift-video-poster, .gp-btn");
    targets.forEach((el) => {
      el.addEventListener("pointerenter", () => {
        if (audio.ctx) audio.hoverTick();
      });
    });
  }

  function setupCursorSparkles() {
    if (!canHover || reduceMotion) return;
    let last = 0;
    window.addEventListener("pointermove", (e) => {
      if (e.pointerType && e.pointerType !== "mouse") return;
      const now = performance.now();
      if (now - last < 72) return;
      last = now;
      fx.cursorSparkle(e.clientX, e.clientY);
    }, { passive: true });
  }

  /* =========================================================
     boot
     ========================================================= */
  initSoundPreference();
  buildAmbient();
  buildPetals();
  tryNextGiftSource();
  fitGiftVideoFrame();
  updateGiftProgress();
  updateGiftSoundButton();
  setGiftDownload();
  setupReveal();
  setupHoverSounds();
  setupCursorSparkles();
  updateScrollProgress();

  // keep the bow aim + string geometry correct after resizes
  window.addEventListener("resize", () => {
    if (currentScene !== "cupid" || !cupidActive) return;
    if (!dragging) resetStringAndArrow(false);
    updateTilt();
  });
  window.addEventListener("resize", updateScrollProgress, { passive: true });

  // pause the song + decorations while the tab is hidden
  document.addEventListener("visibilitychange", () => {
    document.body.classList.toggle("tab-hidden", document.hidden);
    if (document.hidden) fx.pause();
    else fx.resume();

    if (!audio.ctx) return;
    if (document.hidden) {
      if (audio.ctx.state === "running") audio.ctx.suspend();
    } else {
      audio.ctx.resume();
    }
  });
})();
