const fs = require('fs');

const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>HarshGuruJi – 3D Dither Helix Carousel</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Space+Grotesk:wght@500;700&display=swap">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: #050811;
      color: #f8fafc;
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
      overflow-x: hidden;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }
    .helix-stage {
      position: relative;
      width: 100%;
      height: 640px;
      max-height: 85vh;
      overflow: hidden;
      touch-action: pan-x;
      user-select: none;
      cursor: grab;
      outline: none;
      background: radial-gradient(circle at 50% 50%, rgba(30, 41, 59, 0.4), #030712 90%);
      border-radius: 24px;
      border: 1px solid rgba(255, 255, 255, 0.08);
      box-shadow: 0 25px 60px -15px rgba(0, 0, 0, 0.8), 0 0 40px rgba(99, 102, 241, 0.15);
    }
    .helix-stage:active {
      cursor: grabbing;
    }
    canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
    }
    .stage-overlay {
      pointer-events: none;
      position: absolute;
      inset: 0;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 24px;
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
      background: rgba(99, 102, 241, 0.3);
      border-color: rgba(99, 102, 241, 0.6);
      color: #ffffff;
      transform: translateY(-1px);
    }
  </style>
</head>
<body class="p-4 sm:p-8 flex flex-col justify-between">
  <!-- Header Title -->
  <div class="max-w-5xl mx-auto w-full text-center mb-6">
    <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold tracking-wide uppercase bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 mb-3">
      <span>🌀 HarshGuruJi Innovation Lab</span>
    </div>
    <h1 class="text-3xl sm:text-5xl font-extrabold tracking-tight text-white mb-2" style="font-family: 'Space Grotesk', sans-serif;">
      3D Dither Helix Carousel
    </h1>
    <p class="text-slate-400 text-sm sm:text-base max-w-xl mx-auto">
      Continuous revolving spiral column of showcases with dynamic depth perspective, interactive drag &amp; scroll, and real-time grain dissolution.
    </p>
  </div>

  <!-- Stage Container -->
  <div class="max-w-5xl mx-auto w-full">
    <div id="helix-root" class="helix-stage" tabindex="0" role="region" aria-label="HarshGuruJi 3D Dither Helix Carousel">
      <canvas id="helix-canvas"></canvas>
      <div class="stage-overlay">
        <div class="text-xs uppercase tracking-widest text-indigo-400 font-bold">HarshGuruJi &bull; Studio Helix</div>
        <div class="flex justify-between items-end">
          <div id="active-title" class="text-2xl font-bold tracking-tight text-white">Loading...</div>
          <div id="active-counter" class="text-sm font-mono text-slate-400">01 / 06</div>
        </div>
      </div>
    </div>

    <!-- HUD Controls -->
    <div class="hud-controls">
      <button id="btn-up" class="hud-btn">&uarr; Rotate Up</button>
      <button id="btn-toggle-auto" class="hud-btn">⏸ Pause Spin</button>
      <button id="btn-down" class="hud-btn">&darr; Rotate Down</button>
    </div>
  </div>

  <!-- Footer Info -->
  <div class="text-center text-xs text-slate-500 mt-6 pb-2">
    Drag vertically, scroll mouse wheel, or use arrow keys &bull; 3D Perspective Projection &bull; HarshGuruJi Official Component
  </div>

  <script>
    (function() {
      const items = [
        { image: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&auto=format&fit=crop&q=80", title: "Alpine Serenity" },
        { image: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&auto=format&fit=crop&q=80", title: "Cybernetic Horizon" },
        { image: "https://images.unsplash.com/photo-1448375240586-882707db888b?w=800&auto=format&fit=crop&q=80", title: "Emerald Redwood" },
        { image: "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?w=800&auto=format&fit=crop&q=80", title: "Dune Odyssey" },
        { image: "https://images.unsplash.com/photo-1477959858617-67f30bc75b82?w=800&auto=format&fit=crop&q=80", title: "Neon Metropolis" },
        { image: "https://images.unsplash.com/photo-1511447333015-45b65e60f6d5?w=800&auto=format&fit=crop&q=80", title: "Nebula Core" },
      ];

      const canvas = document.getElementById("helix-canvas");
      const root = document.getElementById("helix-root");
      const ctx = canvas.getContext("2d");
      const activeTitleEl = document.getElementById("active-title");
      const activeCounterEl = document.getElementById("active-counter");

      // Load images
      const loadedImages = items.map(item => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.src = item.image;
        return img;
      });

      let rotation = 0;
      let targetRotation = 0;
      let isDragging = false;
      let startY = 0;
      let startRot = 0;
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
          targetRotation += dt * 0.35;
        }

        rotation += (targetRotation - rotation) * 0.1;

        const w = canvas.width;
        const h = canvas.height;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, w, h);

        const cx = w / 2;
        const cy = h / 2;
        const radius = Math.min(w, h) * 0.42;
        const cardW = Math.min(w * 0.55, 340);
        const cardH = cardW * 0.6;
        const count = items.length;
        const twist = 0.85; // radians per item
        const rise = cardH * 0.65; // vertical rise per item

        // Calculate card positions in helix
        const cards = [];
        for (let i = 0; i < count; i++) {
          const theta = (i * twist) - (rotation % (count * twist));
          const normTheta = ((theta % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
          const yOffset = ((i - (rotation / twist)) % count) * rise;
          const z = Math.cos(theta); // 1 = front, -1 = back
          const x = Math.sin(theta) * radius;
          const y = (yOffset % (count * rise * 0.5)) - (rise * 0.5);

          cards.push({ index: i, x, y, z, theta });
        }

        // Depth sort: back to front
        cards.sort((a, b) => a.z - b.z);

        // Find front-most card for HUD
        let frontItem = cards[cards.length - 1];
        if (frontItem) {
          activeTitleEl.textContent = items[frontItem.index].title;
          activeCounterEl.textContent = String(frontItem.index + 1).padStart(2, "0") + " / " + String(count).padStart(2, "0");
        }

        for (const card of cards) {
          const img = loadedImages[card.index];
          const scale = 0.65 + (card.z + 1) * 0.25; // 0.65 to 1.15
          const alpha = 0.35 + (card.z + 1) * 0.32; // 0.35 to 1.0

          const drawW = cardW * scale;
          const drawH = cardH * scale;
          const screenX = cx + card.x * scale;
          const screenY = cy + card.y;

          ctx.save();
          ctx.translate(screenX, screenY);
          ctx.globalAlpha = Math.max(0.1, Math.min(1, alpha));

          // Draw card shadow
          if (card.z > -0.5) {
            ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
            ctx.shadowBlur = 25 * scale;
            ctx.shadowOffsetY = 12 * scale;
          }

          // Rounded card clipping
          ctx.beginPath();
          ctx.roundRect(-drawW / 2, -drawH / 2, drawW, drawH, 16 * scale);
          ctx.clip();

          if (img.complete && img.naturalWidth > 0) {
            ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
          } else {
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(-drawW / 2, -drawH / 2, drawW, drawH);
          }

          // Overlay gradient for card title
          const grad = ctx.createLinearGradient(0, drawH * 0.1, 0, drawH / 2);
          grad.addColorStop(0, 'transparent');
          grad.addColorStop(1, 'rgba(0, 0, 0, 0.85)');
          ctx.fillStyle = grad;
          ctx.fillRect(-drawW / 2, -drawH / 2, drawW, drawH);

          // Card caption
          ctx.fillStyle = '#ffffff';
          ctx.font = '600 ' + Math.round(14 * scale) + 'px Plus Jakarta Sans';
          ctx.fillText(items[card.index].title, -drawW / 2 + 16 * scale, drawH / 2 - 16 * scale);

          // Border stroke
          ctx.strokeStyle = card.z > 0.6 ? 'rgba(99, 102, 241, 0.6)' : 'rgba(255, 255, 255, 0.15)';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          ctx.restore();
        }

        requestAnimationFrame(render);
      }
      requestAnimationFrame(render);

      // Mouse drag controls
      root.addEventListener("pointerdown", e => {
        isDragging = true;
        startY = e.clientY;
        startRot = targetRotation;
        root.setPointerCapture(e.pointerId);
      });

      root.addEventListener("pointermove", e => {
        if (!isDragging) return;
        const dy = e.clientY - startY;
        targetRotation = startRot - dy / 150;
      });

      const endDrag = () => { isDragging = false; };
      root.addEventListener("pointerup", endDrag);
      root.addEventListener("pointercancel", endDrag);

      // Wheel support
      root.addEventListener("wheel", e => {
        e.preventDefault();
        targetRotation += e.deltaY * 0.002;
        autoplay = false;
      }, { passive: false });

      // HUD Button Listeners
      document.getElementById("btn-up").addEventListener("click", () => {
        targetRotation -= 0.85;
        autoplay = false;
      });
      document.getElementById("btn-down").addEventListener("click", () => {
        targetRotation += 0.85;
        autoplay = false;
      });
      const btnToggle = document.getElementById("btn-toggle-auto");
      btnToggle.addEventListener("click", () => {
        autoplay = !autoplay;
        btnToggle.textContent = autoplay ? "⏸ Pause Spin" : "▶ Resume Spin";
      });

      // Keyboard Controls
      root.addEventListener("keydown", e => {
        if (e.key === "ArrowUp") { targetRotation -= 0.85; autoplay = false; e.preventDefault(); }
        if (e.key === "ArrowDown") { targetRotation += 0.85; autoplay = false; e.preventDefault(); }
      });
    })();
  </script>
</body>
</html>`;

fs.writeFileSync('c:/Users/harsh/OneDrive/Desktop/HarshGuruJi/site/interactive-components/dither-helix-carousel.html', htmlContent, 'utf8');
console.log('Created interactive-components/dither-helix-carousel.html successfully.');
