const fs = require('fs');

let html = fs.readFileSync('c:/Users/harsh/OneDrive/Desktop/HarshGuruJi/site/showcase.html', 'utf8');

// 1. Add quick jump pills to header nav
const oldPill = '<a href="#testimonials-marquee" class="showcase-pill-btn">💬 12. Testimonials Marquee</a>';
const newPills = `<a href="#testimonials-marquee" class="showcase-pill-btn">💬 12. Testimonials Marquee</a>
      <a href="#warp-carousel" class="showcase-pill-btn">⚡ 13. 3D Warp Carousel</a>
      <a href="#dither-helix" class="showcase-pill-btn">🌀 14. Dither Helix Carousel</a>`;

if (html.includes(oldPill) && !html.includes('#warp-carousel')) {
  html = html.replace(oldPill, newPills);
}

// 2. Sections to add before <!-- ═══════════════════ BOTTOM CTA ═══════════════════ -->
const sectionsToAdd = `
  <!-- ═══════════════════ 13. 3D WARP CAROUSEL ═══════════════════ -->
  <section class="showcase-section" id="warp-carousel">
    <div class="showcase-container">
      <div class="showcase-item-header">
        <div class="showcase-item-info">
          <span class="showcase-item-tag">13 · Cylindrical Perspective Mesh</span>
          <h2 class="showcase-item-title">3D Warp Stat Carousel</h2>
          <p class="showcase-item-desc">
            A continuous revolving 3D stat cylinder powered by live HTML5 Canvas, B-spline mesh gradient blending, 
            and custom focal perspective projections. Supports drag gestures, autoplay, and keyboard navigation.
          </p>
        </div>
        <div class="showcase-item-actions">
          <a href="/interactive-components/warp-carousel/" target="_blank" rel="noopener noreferrer"
            class="showcase-btn showcase-btn-ghost">Open Fullscreen ↗</a>
        </div>
      </div>

      <div class="showcase-frame-wrap" style="height: 75vh; min-height: 600px;">
        <iframe src="interactive-components/warp-carousel.html" class="showcase-frame"
          title="HarshGuruJi – 3D Warp Carousel" loading="lazy"></iframe>
      </div>
    </div>
  </section>

  <!-- ═══════════════════ 14. DITHER HELIX CAROUSEL ═══════════════════ -->
  <section class="showcase-section" id="dither-helix">
    <div class="showcase-container">
      <div class="showcase-item-header">
        <div class="showcase-item-info">
          <span class="showcase-item-tag">14 · Spiral WebGL Depth Dynamics</span>
          <h2 class="showcase-item-title">3D Dither Helix Carousel</h2>
          <p class="showcase-item-desc">
            A revolving spiral column of showcases mapped onto an orbiting cylinder surface with real-time 
            depth-of-field perspective, axial blur dissolves, and ordered threshold print grain textures.
          </p>
        </div>
        <div class="showcase-item-actions">
          <a href="/interactive-components/dither-helix-carousel/" target="_blank" rel="noopener noreferrer"
            class="showcase-btn showcase-btn-ghost">Open Fullscreen ↗</a>
        </div>
      </div>

      <div class="showcase-frame-wrap" style="height: 80vh; min-height: 640px;">
        <iframe src="interactive-components/dither-helix-carousel.html" class="showcase-frame"
          title="HarshGuruJi – 3D Dither Helix Carousel" loading="lazy"></iframe>
      </div>
    </div>
  </section>
`;

const bottomCtaMarker = '<!-- ═══════════════════ BOTTOM CTA ═══════════════════ -->';
if (html.includes(bottomCtaMarker) && !html.includes('id="warp-carousel"')) {
  html = html.replace(bottomCtaMarker, `${sectionsToAdd}\n  ${bottomCtaMarker}`);
  fs.writeFileSync('c:/Users/harsh/OneDrive/Desktop/HarshGuruJi/site/showcase.html', html, 'utf8');
  console.log('Successfully added Warp Carousel and Dither Helix Carousel to showcase.html');
} else {
  console.log('Already added or marker not found.');
}
