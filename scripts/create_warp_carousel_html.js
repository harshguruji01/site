const fs = require('fs');

const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>HarshGuruJi – 3D Warp Carousel Component</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Space+Grotesk:wght@500;700&display=swap">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: #020617;
      color: #f8fafc;
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
      overflow-x: hidden;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }
    .carousel-stage {
      position: relative;
      width: 100%;
      height: 600px;
      max-height: 80vh;
      overflow: hidden;
      touch-action: pan-y;
      user-select: none;
      cursor: grab;
      outline: none;
      background: radial-gradient(circle at 50% 50%, rgba(30, 41, 59, 0.4), #020617 80%);
      border-radius: 24px;
      border: 1px solid rgba(255, 255, 255, 0.08);
      box-shadow: 0 25px 60px -15px rgba(0, 0, 0, 0.8), 0 0 40px rgba(59, 130, 246, 0.15);
    }
    .carousel-stage:active {
      cursor: grabbing;
    }
    canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
    }
    .hud-controls {
      display: flex;
      justify-content: center;
      gap: 12px;
      margin-top: 16px;
    }
    .hud-btn {
      padding: 8px 16px;
      border-radius: 9999px;
      background: rgba(30, 41, 59, 0.8);
      border: 1px solid rgba(255, 255, 255, 0.12);
      color: #e2e8f0;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s ease;
      backdrop-filter: blur(8px);
    }
    .hud-btn:hover {
      background: rgba(59, 130, 246, 0.3);
      border-color: rgba(59, 130, 246, 0.6);
      color: #ffffff;
      transform: translateY(-1px);
    }
    .stat-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 12px;
      border-radius: 9999px;
      background: rgba(59, 130, 246, 0.15);
      border: 1px solid rgba(59, 130, 246, 0.3);
      color: #93c5fd;
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
  </style>
</head>
<body class="p-4 sm:p-8 flex flex-col justify-between">
  <!-- Header Title -->
  <div class="max-w-5xl mx-auto w-full text-center mb-6">
    <div class="stat-pill mb-3">
      <span>⚡ HarshGuruJi UI Component</span>
    </div>
    <h1 class="text-3xl sm:text-5xl font-extrabold tracking-tight text-white mb-2" style="font-family: 'Space Grotesk', sans-serif;">
      3D Warp Carousel
    </h1>
    <p class="text-slate-400 text-sm sm:text-base max-w-xl mx-auto">
      Continuous revolving 3D stat cylinder powered by live HTML5 Canvas, B-spline mesh gradient blending, and custom focal perspective projections.
    </p>
  </div>

  <!-- Stage Container -->
  <div class="max-w-5xl mx-auto w-full">
    <div id="carousel-root" class="carousel-stage" tabindex="0" role="region" aria-label="HarshGuruJi 3D Warp Carousel">
      <canvas id="warp-canvas"></canvas>
    </div>

    <!-- HUD Controls -->
    <div class="hud-controls">
      <button id="btn-prev" class="hud-btn">&larr; Previous Card</button>
      <button id="btn-toggle-auto" class="hud-btn">⏸ Pause Autoplay</button>
      <button id="btn-next" class="hud-btn">Next Card &rarr;</button>
    </div>
  </div>

  <!-- Footer Info -->
  <div class="text-center text-xs text-slate-500 mt-6 pb-2">
    Drag horizontally or use arrow keys &bull; Responsive 3D Canvas Rendering &bull; HarshGuruJi Official Component
  </div>

  <script>
    (function() {
      const WARP_CAROUSEL_CARDS = [
        {
          title: "Motion budget\\nper page",
          value: "25",
          unit: "%",
          footer: "Tuned per screen",
          detail: "slider",
          labels: ["Calm", "Lively"],
          numeral: ["#3ad2ff", "#8cf6ff"],
          accent: "#7fe8ff",
          glow: "#12b0e8",
          mesh: ["#022852", "#031e3f", "#031934", "#021831", "#021b36", "#022246", "#022345", "#020e1e", "#01040f", "#000416", "#020b31", "#021c57", "#01172f", "#01010c", "#03001d", "#0a0f4c", "#112383", "#0b36af", "#021142", "#050b47", "#0c2e8f", "#165bd4", "#1675fd", "#167bff", "#03288e", "#0438af", "#0d66e7", "#107eec", "#30afff", "#71dcff", "#0356e8", "#0259ec", "#0945b0", "#001a49", "#3f7c9d", "#d4ffff", "#0365ff", "#0256ea", "#052a87", "#00001f", "#1f4c7b", "#9ee7ff"],
        },
        {
          title: "Loop length\\nseconds",
          value: "20",
          unit: "s",
          footer: "Seamless on every loop",
          detail: "cross",
          labels: ["Preview", "in", "out"],
          numeral: ["#e2a6ff", "#fff6ff"],
          accent: "#d9a8ff",
          glow: "#62bce8",
          mesh: ["#4c2d5f", "#3b2245", "#3e285b", "#33204f", "#381844", "#572571", "#644096", "#4f3688", "#8358f6", "#8d54f3", "#5e20ac", "#6e24b7", "#482e6d", "#261b48", "#825bf6", "#d48cff", "#d07bff", "#b359ff", "#2d1837", "#140a1b", "#2c1d66", "#3a2383", "#693bca", "#8b42ef", "#411c5b", "#300753", "#3b006e", "#500f79", "#7e31c1", "#9541f3", "#44245a", "#3f0c69", "#6f15b9", "#d17cff", "#e2a3ff", "#a668ff", "#4b2f60", "#4d2172", "#6819aa", "#9b48dc", "#965dc9", "#7745c4"],
        },
        {
          title: "Frame rate\\nsteady",
          value: "95",
          unit: "fps",
          footer: "Smooth on every screen",
          detail: "ring",
          numeral: ["#f4eeb6", "#c4c688"],
          accent: "#f6efc0",
          glow: "#dacbe9",
          mesh: ["#ff623e", "#f57337", "#e49435", "#fba03f", "#ef6b36", "#f14c36", "#f29a3e", "#a0a92e", "#a2ba36", "#fffe65", "#ffd852", "#f2863b", "#a5b12e", "#46821d", "#6a6127", "#b88b44", "#b6bd41", "#c4b838", "#7e9f27", "#3b5a19", "#412c10", "#0d1700", "#255b0c", "#98ad28", "#a5b232", "#3e7c1e", "#002800", "#00300f", "#5b9745", "#c1b833", "#f3983b", "#b3b431", "#6fa31f", "#9bc976", "#edd896", "#fd8c3d", "#ff5f3b", "#ff7d47", "#ffa880", "#ffc1d8", "#ff8d99", "#ff5438"],
        },
        {
          title: "Components\\nin the kit",
          value: "72",
          footer: "Made by hand",
          detail: "wave",
          numeral: ["#fffdf8", "#e8603f"],
          accent: "#ff6a3d",
          glow: "#6cc0ea",
          mesh: ["#48001c", "#400119", "#41011d", "#4b021e", "#47021a", "#480019", "#7e0036", "#8c0033", "#4b0120", "#10000c", "#1f010b", "#390116", "#e84396", "#ff568c", "#dc433c", "#0e0705", "#090004", "#2f0213", "#ff9fd9", "#ff6f90", "#a53625", "#190d05", "#050002", "#2f0110", "#ff67b5", "#b11348", "#000000", "#11000c", "#3e021b", "#8a0c31", "#e31771", "#5d0027", "#3a0021", "#620030", "#640627", "#dc184a", "#c10b5f", "#920245", "#ab054f", "#910041", "#650226", "#c01240"],
        },
      ];

      const CW = 256, CH = 320, CR = 10, FOCAL = 734.103;
      const G = {
        qA: 0.46401, XLA: 165.774, zA: 35.354, psiA: 1.44638, a1: 1.31454, a2: 1.10948,
        qB: 0.74999, XB: 204.525, ZB: 355.405, bB: 0.69311, bE: 0.04614, vC: 203.134,
        aC: 229.260, kB: 0.01087, bP: 0.99129, qPR: 1.01828, bPL: 1.00920, qPL: 1.07139,
      };

      function poseAt(q0) {
        let q = q0;
        if (Math.abs(q) < 1) q -= G.kB * Math.sin(Math.PI * q) ** 2;
        const s = q < 0 ? -1 : 1;
        const a = Math.abs(q);
        const half = CW / 2;
        if (a <= G.qA) {
          const t = a / G.qA;
          const xl = -half + (G.XLA + half) * Math.pow(t, G.a1);
          const zl = G.zA * t ** 4;
          const psi = G.psiA * Math.pow(t, G.a2);
          return [s * (xl + half * Math.cos(psi)), zl + half * Math.sin(psi), s * psi];
        }
        const dXL = ((G.XLA + half) * G.a1) / G.qA;
        const dZL = (G.zA * 4) / G.qA;
        const dps = (G.psiA * G.a2) / G.qA;
        let Hx, Hz;
        if (a <= G.qB) {
          const L = G.qB - G.qA;
          const t = (a - G.qA) / L;
          const hx = G.XLA + CW * Math.cos(G.psiA);
          const hz = G.zA + CW * Math.sin(G.psiA);
          const dhx = dXL - CW * Math.sin(G.psiA) * dps;
          const dhz = dZL + CW * Math.cos(G.psiA) * dps;
          const h00 = 2 * t ** 3 - 3 * t ** 2 + 1;
          const h10 = t ** 3 - 2 * t ** 2 + t;
          const h01 = -2 * t ** 3 + 3 * t ** 2;
          const h11 = t ** 3 - t ** 2;
          Hx = h00 * hx + h10 * L * dhx * G.bB + h01 * G.XB + h11 * L * G.vC * G.bE;
          Hz = h00 * hz + h10 * L * dhz * G.bB + h01 * G.ZB;
        } else {
          const d = a - G.qB;
          Hx = G.XB + G.vC * d + G.aC * d * d;
          Hz = G.ZB;
        }
        const qP = s < 0 ? G.qPL : G.qPR;
        const bP = s < 0 ? G.bPL : G.bP;
        const LP = qP - G.qA;
        const tp = Math.min(1, (a - G.qA) / LP);
        const psi = (2 * tp ** 3 - 3 * tp ** 2 + 1) * G.psiA + (tp ** 3 - 2 * tp ** 2 + tp) * LP * dps * bP + (-2 * tp ** 3 + 3 * tp ** 2) * Math.PI;
        return [s * (Hx - half * Math.cos(psi)), Hz - half * Math.sin(psi), s * psi];
      }

      function parseColor(c) {
        const s = (c || "").trim();
        let m = /^#([0-9a-f]{3,8})$/i.exec(s);
        if (m) {
          let h = m[1];
          if (h.length <= 4) h = h.split("").map((x) => x + x).join("");
          const n = parseInt(h.slice(0, 6), 16);
          return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
        }
        return [0, 0, 0];
      }

      function rgba(c, a) {
        return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')';
      }

      function bspline(t, out) {
        const it = 1 - t;
        out[0] = (it * it * it) / 6;
        out[1] = (3 * t * t * t - 6 * t * t + 4) / 6;
        out[2] = (-3 * t * t * t + 3 * t * t + 3 * t + 1) / 6;
        out[3] = (t * t * t) / 6;
      }

      function meshGrid(mesh) {
        const fallback = ["#1d1d3a", "#3b2f8f", "#2a6fd6", "#0d0d24"];
        const src = mesh && mesh.length ? mesh : fallback;
        const cols = src.map((c) => parseColor(c));
        const out = [];
        for (let j = 0; j < 7; j++) {
          for (let i = 0; i < 6; i++) {
            if (cols.length === 42) out.push(cols[j * 6 + i]);
            else {
              const k = Math.min(cols.length - 1, Math.round(((j * 6 + i) / 41) * (cols.length - 1)));
              out.push(cols[k]);
            }
          }
        }
        return out;
      }

      function paintMesh(ctx, w, h, mesh) {
        const grid = meshGrid(mesh);
        const img = ctx.createImageData(w, h);
        const d = img.data;
        const wx = new Float32Array(w * 4);
        const ix = new Int32Array(w * 4);
        const tmp = [0, 0, 0, 0];
        for (let x = 0; x < w; x++) {
          const u = ((x + 0.5) / w) * 5;
          const i = Math.floor(u);
          bspline(u - i, tmp);
          for (let k = 0; k < 4; k++) {
            wx[x * 4 + k] = tmp[k];
            ix[x * 4 + k] = Math.min(5, Math.max(0, i - 1 + k));
          }
        }
        const row = new Float32Array(6 * 3);
        let seed = 1234567;
        for (let y = 0; y < h; y++) {
          const v = ((y + 0.5) / h) * 6;
          const j = Math.floor(v);
          bspline(v - j, tmp);
          row.fill(0);
          for (let k = 0; k < 4; k++) {
            const jj = Math.min(6, Math.max(0, j - 1 + k));
            const wy = tmp[k];
            for (let i = 0; i < 6; i++) {
              const c = grid[jj * 6 + i];
              row[i * 3] += c[0] * wy;
              row[i * 3 + 1] += c[1] * wy;
              row[i * 3 + 2] += c[2] * wy;
            }
          }
          for (let x = 0; x < w; x++) {
            let r = 0, g = 0, b = 0;
            for (let k = 0; k < 4; k++) {
              const wgt = wx[x * 4 + k];
              const i3 = ix[x * 4 + k] * 3;
              r += row[i3] * wgt;
              g += row[i3 + 1] * wgt;
              b += row[i3 + 2] * wgt;
            }
            seed = (seed * 1103515245 + 12345) & 0x7fffffff;
            const n = (seed / 0x7fffffff - 0.5) * 1.6;
            const o = (y * w + x) * 4;
            d[o] = r + n;
            d[o + 1] = g + n;
            d[o + 2] = b + n;
            d[o + 3] = 255;
          }
        }
        ctx.putImageData(img, 0, 0);
      }

      function paintCard(cv, card) {
        const w = cv.width, h = cv.height;
        const ctx = cv.getContext("2d");
        if (!ctx) return;
        const k = w / CW;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, w, h);
        paintMesh(ctx, w, h, card.mesh);
        ctx.setTransform(k, 0, 0, k, 0, 0);
        ctx.textBaseline = "alphabetic";
        const white = [255, 255, 255];
        const family = 'Plus Jakarta Sans, sans-serif';

        // Title and footer
        ctx.font = '300 13px ' + family;
        ctx.fillStyle = rgba(white, 0.9);
        const lines = (card.title || "").split("\\n");
        lines.slice(0, 2).forEach((ln, i) => ctx.fillText(ln, 17, 37 + i * 16));
        if (card.footer) {
          ctx.fillStyle = rgba(white, 0.88);
          ctx.fillText(card.footer, 17, 295);
        }

        // Numeral
        ctx.font = '300 64px ' + family;
        const value = card.value || "";
        const vw = ctx.measureText(value).width;
        ctx.font = '300 20px ' + family;
        const uw = card.unit ? ctx.measureText(card.unit).width + 4 : 0;
        const x0 = 127 - (vw + uw) / 2;
        const n0 = parseColor((card.numeral && card.numeral[0]) || "#ffffff");
        const n1 = parseColor((card.numeral && card.numeral[1]) || "#ffffff");
        const grad = ctx.createLinearGradient(x0, 0, x0 + vw, 0);
        grad.addColorStop(0, rgba(n0, 1));
        grad.addColorStop(1, rgba(n1, 1));

        ctx.fillStyle = grad;
        ctx.font = '300 64px ' + family;
        ctx.fillText(value, x0, 175);
        if (card.unit) {
          ctx.font = '300 22px ' + family;
          ctx.fillText(card.unit, x0 + vw + 2, 140);
        }
      }

      // Pre-render textures
      const cardTextures = WARP_CAROUSEL_CARDS.map(card => {
        const cv = document.createElement("canvas");
        cv.width = 512;
        cv.height = 640;
        paintCard(cv, card);
        return cv;
      });

      // Canvas Stage Loop
      const canvas = document.getElementById("warp-canvas");
      const root = document.getElementById("carousel-root");
      const ctx = canvas.getContext("2d");
      let currentProgress = 0;
      let targetProgress = 0;
      let isDragging = false;
      let startX = 0;
      let startP = 0;
      let autoplay = true;
      let lastTime = performance.now();

      function resize() {
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        canvas.width = root.clientWidth * dpr;
        canvas.height = root.clientHeight * dpr;
      }
      window.addEventListener("resize", resize);
      resize();

      function render() {
        const now = performance.now();
        const dt = (now - lastTime) / 1000;
        lastTime = now;

        if (autoplay && !isDragging) {
          targetProgress += dt * 0.25;
        }

        currentProgress += (targetProgress - currentProgress) * 0.12;

        const w = canvas.width;
        const h = canvas.height;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, w, h);

        const cx = w / 2;
        const cy = h / 2;
        const scale = (h / 720) * 1.35;

        // Render 4 cards in ring
        const count = WARP_CAROUSEL_CARDS.length;
        const order = [];
        for (let i = 0; i < count; i++) {
          const q = ((i - (currentProgress % count) + count + 2) % count) - 2;
          const pose = poseAt(q);
          order.push({ index: i, q, pose, depth: pose[1] });
        }

        // Draw farthest cards first (back-to-front depth sorting)
        order.sort((a, b) => b.depth - a.depth);

        for (const item of order) {
          const [px, pz, psi] = item.pose;
          const factor = FOCAL / (FOCAL + pz);
          const screenX = cx + px * scale * factor;
          const screenY = cy;
          const cardW = CW * scale * factor;
          const cardH = CH * scale * factor;

          ctx.save();
          ctx.translate(screenX, screenY);
          ctx.scale(Math.cos(psi) * factor * scale * (CW / 512), factor * scale * (CH / 640));
          
          // Draw subtle card shadow
          ctx.shadowColor = 'rgba(0, 0, 0, 0.4)';
          ctx.shadowBlur = 30 * factor;
          ctx.shadowOffsetY = 15 * factor;

          ctx.drawImage(cardTextures[item.index], -256, -320);
          ctx.restore();
        }

        requestAnimationFrame(render);
      }
      requestAnimationFrame(render);

      // Drag Interactivity
      root.addEventListener("pointerdown", e => {
        isDragging = true;
        startX = e.clientX;
        startP = targetProgress;
        root.setPointerCapture(e.pointerId);
      });

      root.addEventListener("pointermove", e => {
        if (!isDragging) return;
        const dx = e.clientX - startX;
        targetProgress = startP - dx / 300;
      });

      const endDrag = () => { isDragging = false; };
      root.addEventListener("pointerup", endDrag);
      root.addEventListener("pointercancel", endDrag);

      // HUD Button Listeners
      document.getElementById("btn-prev").addEventListener("click", () => {
        targetProgress -= 1;
        autoplay = false;
      });
      document.getElementById("btn-next").addEventListener("click", () => {
        targetProgress += 1;
        autoplay = false;
      });
      const btnToggle = document.getElementById("btn-toggle-auto");
      btnToggle.addEventListener("click", () => {
        autoplay = !autoplay;
        btnToggle.textContent = autoplay ? "⏸ Pause Autoplay" : "▶ Resume Autoplay";
      });

      // Keyboard Controls
      root.addEventListener("keydown", e => {
        if (e.key === "ArrowLeft") { targetProgress -= 1; autoplay = false; }
        if (e.key === "ArrowRight") { targetProgress += 1; autoplay = false; }
      });
    })();
  </script>
</body>
</html>`;

fs.writeFileSync('c:/Users/harsh/OneDrive/Desktop/HarshGuruJi/site/interactive-components/warp-carousel.html', htmlContent, 'utf8');
console.log('Created interactive-components/warp-carousel.html successfully.');
