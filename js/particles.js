/* =========================================================
   💗 ParticleFX — canvas confetti, hearts, sparkles, shards
   Pre-rendered sprites for buttery 60fps.
   ========================================================= */
class ParticleFX {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.particles = [];
    this.max = window.innerWidth < 700 ? 320 : 460;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this._resize = this._resize.bind(this);
    this._loop = this._loop.bind(this);
    this._last = performance.now();
    this._running = false;
    this._raf = null;
    this._buildSprites();
    this._resize();
    window.addEventListener("resize", this._resize);
  }

  _buildSprites() {
    const make = (size, draw) => {
      const c = document.createElement("canvas");
      c.width = c.height = size;
      const x = c.getContext("2d");
      draw(x, size);
      return c;
    };

    const heartPath = (c, s) => {
      c.beginPath();
      c.moveTo(0, 0.30 * s);
      c.bezierCurveTo(-0.42 * s, -0.06 * s, -0.50 * s, -0.34 * s, -0.25 * s, -0.44 * s);
      c.bezierCurveTo(-0.09 * s, -0.50 * s, 0, -0.40 * s, 0, -0.28 * s);
      c.bezierCurveTo(0, -0.40 * s, 0.09 * s, -0.50 * s, 0.25 * s, -0.44 * s);
      c.bezierCurveTo(0.50 * s, -0.34 * s, 0.42 * s, -0.06 * s, 0, 0.30 * s);
      c.closePath();
    };

    this.heartPink = make(96, (c, s) => {
      c.translate(s / 2, s / 2);
      const g = c.createRadialGradient(-s * 0.1, -s * 0.16, s * 0.04, 0, 0, s * 0.52);
      g.addColorStop(0, "#ffd0e2");
      g.addColorStop(0.5, "#ff7aa8");
      g.addColorStop(1, "#e0245e");
      c.fillStyle = g;
      heartPath(c, s * 0.9);
      c.fill();
      c.fillStyle = "rgba(255,255,255,.55)";
      c.beginPath();
      c.ellipse(-s * 0.14, -s * 0.16, s * 0.08, s * 0.045, -0.6, 0, Math.PI * 2);
      c.fill();
    });

    this.heartLight = make(96, (c, s) => {
      c.translate(s / 2, s / 2);
      c.fillStyle = "#ffc2dd";
      heartPath(c, s * 0.9);
      c.fill();
      c.fillStyle = "rgba(255,255,255,.7)";
      c.beginPath();
      c.ellipse(-s * 0.14, -s * 0.16, s * 0.08, s * 0.045, -0.6, 0, Math.PI * 2);
      c.fill();
    });

    this.star = make(64, (c, s) => {
      const r = s / 2;
      c.translate(r, r);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, r);
      g.addColorStop(0, "#ffffff");
      g.addColorStop(0.45, "#ffe6a8");
      g.addColorStop(1, "rgba(255,210,122,0)");
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(0, -r);
      c.quadraticCurveTo(r * 0.14, -r * 0.14, r, 0);
      c.quadraticCurveTo(r * 0.14, r * 0.14, 0, r);
      c.quadraticCurveTo(-r * 0.14, r * 0.14, -r, 0);
      c.quadraticCurveTo(-r * 0.14, -r * 0.14, 0, -r);
      c.fill();
    });

    this.confettiColors = [
      "#ff6b9d", "#ff9ec7", "#e0245e", "#ffd1e6", "#f3b6ff",
      "#e8b86d", "#ffffff", "#ff4d6d", "#d98bff", "#ffc2a6"
    ];
  }

  _resize() {
    this.w = window.innerWidth;
    this.h = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.floor(this.w * this.dpr);
    this.canvas.height = Math.floor(this.h * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  _push(p) {
    if (this.particles.length >= this.max) this.particles.shift();
    this.particles.push(p);
    this._kick();
  }

  _kick() {
    if (this._running || !this.particles.length) return;
    this._running = true;
    this._last = performance.now();
    this._raf = requestAnimationFrame(this._loop);
  }

  pause() {
    if (this._raf) cancelAnimationFrame(this._raf);
    this._raf = null;
    this._running = false;
  }

  resume() {
    this._last = performance.now();
    this._kick();
  }

  _rand(a, b) { return a + Math.random() * (b - a); }

  /* -----------------------------------------------------
     public emitters
     ----------------------------------------------------- */
  confettiBurst(x, y, color = null, count = 26) {
    for (let i = 0; i < count; i++) {
      const ang = this._rand(Math.PI * 1.08, Math.PI * 1.92);
      const sp = this._rand(180, 620);
      this._push({
        type: "confetti",
        x, y,
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp,
        g: 900,
        drag: 0.985,
        rot: this._rand(0, Math.PI * 2),
        vr: this._rand(-9, 9),
        w: this._rand(4, 9),
        h: this._rand(7, 14),
        color: color || this.confettiColors[(Math.random() * this.confettiColors.length) | 0],
        life: this._rand(1.1, 2.1),
        maxLife: 2.1
      });
    }
  }

  heartBurst(x, y, count = 14, spread = 1) {
    for (let i = 0; i < count; i++) {
      const ang = this._rand(0, Math.PI * 2);
      const sp = this._rand(70, 330) * spread;
      this._push({
        type: "heart",
        sprite: Math.random() < 0.65 ? this.heartPink : this.heartLight,
        x, y,
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp - 60,
        g: this._rand(40, 150),
        drag: 0.982,
        rot: this._rand(-0.5, 0.5),
        vr: this._rand(-2.4, 2.4),
        size: this._rand(13, 30),
        life: this._rand(0.9, 1.9),
        maxLife: 1.9
      });
    }
  }

  sparkleBurst(x, y, count = 18) {
    for (let i = 0; i < count; i++) {
      const ang = this._rand(0, Math.PI * 2);
      const sp = this._rand(30, 240);
      this._push({
        type: "sparkle",
        sprite: this.star,
        x, y,
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp,
        g: 0,
        drag: 0.97,
        rot: 0,
        vr: this._rand(-3, 3),
        size: this._rand(8, 22),
        life: this._rand(0.45, 1.1),
        maxLife: 1.1
      });
    }
  }

  cursorSparkle(x, y) {
    if (this.particles.length > this.max * 0.72) return;
    this._push({
      type: "sparkle",
      sprite: this.star,
      x: x + this._rand(-4, 4),
      y: y + this._rand(-4, 4),
      vx: this._rand(-9, 9),
      vy: this._rand(3, 18),
      g: 12,
      drag: 0.96,
      rot: 0,
      vr: this._rand(-2.2, 2.2),
      size: this._rand(4, 10),
      life: this._rand(.32, .68),
      maxLife: .68
    });
  }

  balloonBurst(x, y, color, count = 35) {
    // 0. Centered shockwave ring - the visible "pop" flash at the balloon point
    this._push({
      type: "burstRing",
      x, y,
      vx: 0, vy: 0,
      g: 0,
      drag: 1,
      rot: 0,
      vr: 0,
      size: 14,
      color: "#ffffff",
      life: 0.28,
      maxLife: 0.28,
      alpha: 0.95
    });
    this._push({
      type: "burstRing",
      x, y,
      vx: 0, vy: 0,
      g: 0,
      drag: 1,
      rot: 0,
      vr: 0,
      size: 9,
      color,
      life: 0.38,
      maxLife: 0.38,
      alpha: 0.8
    });

    // 1. Rubber shards flying outward (the balloon skin tearing) - more shards for dramatic burst
    for (let i = 0; i < count; i++) {
      const ang = this._rand(0, Math.PI * 2);
      const sp = this._rand(200, 600);
      this._push({
        type: "shard",
        x, y,
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp - 20,
        g: 700,
        drag: 0.98,
        rot: this._rand(0, Math.PI * 2),
        vr: this._rand(-16, 16),
        size: this._rand(8, 18),
        color,
        life: this._rand(0.7, 1.3),
        maxLife: 1.3
      });
    }

    // 2. Inner air burst - quick expanding ring (the compressed air escaping)
    for (let i = 0; i < 20; i++) {
      const ang = (i / 20) * Math.PI * 2 + this._rand(-0.05, 0.05);
      const sp = this._rand(250, 450);
      this._push({
        type: "airburst",
        x, y,
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp,
        g: 0,
        drag: 0.92,
        rot: 0,
        vr: 0,
        size: this._rand(10, 20),
        color: "#fff",
        life: this._rand(0.1, 0.2),
        maxLife: 0.2,
        alpha: 0.8
      });
    }

    // 3. Tiny rubber dust particles
    for (let i = 0; i < 15; i++) {
      const ang = this._rand(0, Math.PI * 2);
      const sp = this._rand(60, 180);
      this._push({
        type: "dust",
        x, y,
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp - 15,
        g: 550,
        drag: 0.97,
        rot: this._rand(0, Math.PI * 2),
        vr: this._rand(-10, 10),
        size: this._rand(3, 7),
        color,
        life: this._rand(0.5, 0.9),
        maxLife: 0.9
      });
    }

    // 4. Hearts & sparkles (existing)
    this.heartBurst(x, y, 12, 0.8);
    this.sparkleBurst(x, y, 12);

    // 5. Subtle Diwali-style cracker burst (golden sparks, not overwhelming)
    this.crackerPop(x, y, color);
  }

  crackerPop(x, y, color) {
    // Golden cracker sparks - like a single phuljhadi/chakri burst
    const sparkCount = 14;
    for (let i = 0; i < sparkCount; i++) {
      const ang = (i / sparkCount) * Math.PI * 2 + this._rand(-0.08, 0.08);
      const sp = this._rand(280, 520);
      this._push({
        type: "cracker",
        x, y,
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp - 50,
        g: 550,
        drag: 0.98,
        rot: this._rand(0, Math.PI * 2),
        vr: this._rand(-16, 16),
        size: this._rand(3, 6),
        color: "#ffd27a", // golden
        life: this._rand(0.6, 1.0),
        maxLife: 1.0,
        trail: true
      });
    }
    // White-hot core sparks
    for (let i = 0; i < 6; i++) {
      const ang = this._rand(0, Math.PI * 2);
      const sp = this._rand(150, 300);
      this._push({
        type: "cracker",
        x, y,
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp - 20,
        g: 400,
        drag: 0.99,
        rot: this._rand(0, Math.PI * 2),
        vr: this._rand(-8, 8),
        size: this._rand(2, 4),
        color: "#fffef0",
        life: this._rand(0.35, 0.55),
        maxLife: 0.55,
        trail: true
      });
    }
  }

  riseHearts(count = 24, originX = null, originY = null) {
    for (let i = 0; i < count; i++) {
      const x = originX !== null ? originX + this._rand(-60, 60) : this._rand(this.w * 0.1, this.w * 0.9);
      this._push({
        type: "riser",
        sprite: Math.random() < 0.6 ? this.heartPink : this.heartLight,
        x,
        y: originY !== null ? originY + this._rand(-12, 12) : this.h + 30,
        vx: this._rand(-26, 26),
        vy: this._rand(-190, -90),
        g: -14,
        drag: 0.999,
        rot: this._rand(-0.4, 0.4),
        vr: this._rand(-1.6, 1.6),
        size: this._rand(12, 28),
        swayAmp: this._rand(10, 40),
        swaySpeed: this._rand(1.2, 2.6),
        phase: this._rand(0, Math.PI * 2),
        life: this._rand(2, 3.6),
        maxLife: 3.6
      });
    }
  }

  celebration() {
    const y = this.h * 0.72;
    this.confettiBurst(this.w * 0.12, y, null, 30);
    this.confettiBurst(this.w * 0.88, y, null, 30);
    this.heartBurst(this.w / 2, this.h * 0.42, 16, 1.3);
    this.sparkleBurst(this.w * 0.5, this.h * 0.4, 20);
    this.riseHearts(10);
  }

  clear() {
    this.particles.length = 0;
    this.pause();
    this.ctx.clearRect(0, 0, this.w, this.h);
  }

  /* -----------------------------------------------------
     loop — sleeps completely when there is nothing to draw
     ----------------------------------------------------- */
  _loop(now) {
    this._raf = null;
    const arr = this.particles;
    if (!arr.length) {
      this._running = false;
      this.ctx.clearRect(0, 0, this.w, this.h);
      return;
    }

    let dt = (now - this._last) / 1000;
    this._last = now;
    if (dt > 0.05) dt = 0.05;

    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.w, this.h);
    for (let i = arr.length - 1; i >= 0; i--) {
      const p = arr[i];
      p.life -= dt;
      if (p.life <= 0) { arr.splice(i, 1); continue; }

      p.vy += (p.g || 0) * dt;
      const drag = Math.pow(p.drag || 1, dt * 60);
      p.vx *= drag;
      p.vy *= drag;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += (p.vr || 0) * dt;

      if (p.type === "riser") {
        p.x += Math.sin(p.phase + p.life * p.swaySpeed) * p.swayAmp * dt * 2.4;
      }

      if (p.x < -80 || p.x > this.w + 80 || p.y > this.h + 120 || p.y < -160) {
        if (p.type !== "riser" || p.life <= 0) { arr.splice(i, 1); continue; }
      }

      const fade = Math.min(1, p.life / Math.min(0.5, p.maxLife * 0.4));
      ctx.globalAlpha = Math.max(0, fade);

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot || 0);

      if (p.type === "confetti") {
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      } else if (p.type === "shard") {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(0, -p.size);
        ctx.lineTo(p.size * 0.9, p.size * 0.55);
        ctx.lineTo(-p.size * 0.8, p.size * 0.4);
        ctx.closePath();
        ctx.fill();
      } else if (p.type === "heart" || p.type === "riser") {
        ctx.drawImage(p.sprite, -p.size / 2, -p.size / 2, p.size, p.size);
      } else if (p.type === "sparkle") {
        ctx.drawImage(p.sprite, -p.size / 2, -p.size / 2, p.size, p.size);
      } else if (p.type === "burstRing") {
        // Expanding shockwave ring centered on the pop point
        const prog = 1 - p.life / p.maxLife;
        const radius = p.size + prog * 95;
        ctx.globalAlpha = fade * (p.alpha || 0.8);
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.strokeStyle = p.color;
        ctx.lineWidth = Math.max(1.5, 5 * (1 - prog));
        ctx.stroke();
        // Bright core flash that shrinks away fast
        if (prog < 0.45) {
          ctx.globalAlpha = (0.45 - prog) * 1.6 * (p.alpha || 0.8);
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(0, 0, Math.max(0.5, p.size * (1 - prog * 1.4)), 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (p.type === "airburst") {
        // Expanding white ring - the air rushing out
        ctx.globalAlpha = fade * (p.alpha || 0.5);
        ctx.beginPath();
        ctx.arc(0, 0, p.size * (1 + (1 - fade) * 2), 0, Math.PI * 2);
        ctx.strokeStyle = p.color;
        ctx.lineWidth = Math.max(1, p.size * 0.15);
        ctx.stroke();
      } else if (p.type === "dust") {
        // Tiny rubber dust
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === "cracker") {
        // Diwali-style golden cracker spark with trail
        const t = 1 - p.life / p.maxLife;
        const inner = p.size * (1 - t * 0.3);
        const outer = p.size * (1 + t * 1.5);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, outer);
        g.addColorStop(0, p.color);
        g.addColorStop(0.4, p.color);
        g.addColorStop(1, "rgba(255,210,122,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
          const r = i % 2 === 0 ? outer : inner;
          ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill();
        if (p.trail && t > 0.15) {
          ctx.strokeStyle = p.color;
          ctx.lineWidth = Math.max(1, p.size * 0.35);
          ctx.globalAlpha = fade * 0.4;
          ctx.beginPath();
          ctx.moveTo(-p.vx * dt * 4, -p.vy * dt * 4);
          ctx.lineTo(0, 0);
          ctx.stroke();
          ctx.globalAlpha = fade;
        }
      }
      ctx.restore();
    }
    ctx.globalAlpha = 1;

    if (arr.length) {
      this._raf = requestAnimationFrame(this._loop);
    } else {
      this._running = false;
      ctx.clearRect(0, 0, this.w, this.h);
    }
  }
}

window.ParticleFX = ParticleFX;
