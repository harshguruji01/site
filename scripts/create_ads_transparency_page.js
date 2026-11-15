const fs = require('fs');
const path = require('path');

const adsPageHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta name="google-adsense-account" content="ca-pub-7706204118195419">
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>HarshGuruJi Advertising &amp; Transparency Standards - Ethical Ads &amp; ads.txt Disclosure</title>
  <meta name="description" content="HarshGuruJi official Advertising &amp; Transparency Standards: Our commitment to non-intrusive, verified advertising, ads.txt authorized partner declarations, and Google AdSense compliance.">
  <meta name="keywords" content="harshguruji ads, advertising transparency, ads.txt, google adsense compliance, ethical advertising, harshguruji">
  <meta name="author" content="HarshGuruJi">
  <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1">
  <link rel="canonical" href="https://webguruji.online/ads/">
  <link rel="icon" type="image/png" href="logo.png">
  <link rel="apple-touch-icon" href="logo-192.png">

  <!-- Open Graph / Facebook -->
  <meta property="og:site_name" content="HarshGuruJi">
  <meta property="og:type" content="website">
  <meta property="og:url" content="https://webguruji.online/ads/">
  <meta property="og:title" content="HarshGuruJi Advertising &amp; Transparency Standards - Ethical Ads &amp; ads.txt Disclosure">
  <meta property="og:description" content="HarshGuruJi official Advertising &amp; Transparency Standards: Our commitment to non-intrusive, verified advertising, ads.txt authorized partner declarations, and Google AdSense compliance.">
  <meta property="og:image" content="https://webguruji.online/logo-512.png">
  <meta property="og:locale" content="en_US">

  <!-- Twitter Card -->
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:site" content="@harshguruji1">
  <meta name="twitter:title" content="HarshGuruJi Advertising &amp; Transparency Standards">
  <meta name="twitter:description" content="HarshGuruJi official Advertising &amp; Transparency Standards: Ethical advertising, ads.txt partner records, and Google AdSense compliance.">
  <meta name="twitter:image" content="https://webguruji.online/logo-512.png">

  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Space+Grotesk:wght@500;600;700;800&display=swap" rel="stylesheet">

  <link rel="stylesheet" href="style.css">
  <link rel="stylesheet" href="cookie.css">
  <link rel="stylesheet" href="navbar-premium.css">
  <link rel="stylesheet" href="footer-premium.css" media="print" onload="this.media='all'">
  <noscript><link rel="stylesheet" href="footer-premium.css"></noscript>
  <link rel="stylesheet" href="responsive-patch.css">
  <link rel="stylesheet" href="css/hubs.css">

  <!-- AdSense Protection & Script -->
  <script src="js/ad-shield.js" defer></script>
  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7706204118195419" crossorigin="anonymous"></script>
  <link rel="manifest" href="manifest.json">
  <meta name="theme-color" content="#ff3366">
  <link rel="stylesheet" href="loading-lines.css">
</head>
<body class="dark-mode">
<div id="scroll-progress"></div>
<canvas id="particleCanvas"></canvas>

<section class="section page-header">
  <div class="badge">Publisher Transparency</div>
  <h1 class="page-title"><span class="gradient-text">Advertising &amp; Transparency</span> Standards</h1>
  <p class="page-desc">Our commitment to ethical, privacy-respecting advertising that supports free education and open-access tools.</p>
</section>

<section class="section section-dark" style="padding-top:0">
  <div class="section-container" style="max-width:960px; margin:0 auto; line-height:1.85; color:var(--text-secondary); font-size:1.02rem;">
    
    <div style="background:var(--card-bg); padding:3rem 2.5rem; border-radius:24px; border:1px solid var(--card-border); box-shadow:0 15px 40px rgba(0,0,0,0.4); margin-bottom:2.5rem;">
      
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:1rem; border-bottom:1px solid rgba(255,255,255,0.08); padding-bottom:1.5rem; margin-bottom:2rem;">
        <div>
          <span style="display:inline-block; padding:4px 12px; background:rgba(34,197,94,0.15); border:1px solid rgba(34,197,94,0.3); border-radius:12px; color:#4ade80; font-size:0.85rem; font-weight:700; text-transform:uppercase;">
            Monetization Governance
          </span>
          <h2 style="color:var(--text-primary); font-size:1.8rem; margin:0.5rem 0 0 0; font-family:'Space Grotesk',sans-serif;">Ethical Advertising Commitment</h2>
        </div>
        <div style="color:var(--text-secondary); font-size:0.9rem; text-align:right;">
          <strong>Publisher ID:</strong> pub-7706204118195419<br>
          <strong>Status:</strong> Active &amp; Verified
        </div>
      </div>

      <p>
        At <strong>HarshGuruJi</strong> (accessible at <a href="https://webguruji.online" style="color:var(--accent-primary); text-decoration:none;">webguruji.online</a>), we believe high-quality educational study materials, NCERT textbooks, software repositories, and developer utilities should remain 100% free and accessible to students, educators, and creators worldwide.
      </p>

      <p>
        To cover ongoing server hosting costs, cloud infrastructure, domain management, and daily editorial maintenance without charging user subscriptions or locking features behind paywalls, HarshGuruJi partners with certified programmatic advertising networks, primarily <strong>Google AdSense</strong>.
      </p>

      <div class="hg-trust-banner">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
        <div>
          <strong>Our Core Principle:</strong> We will never compromise user trust, website security, or learning accessibility for advertising revenue. User safety and privacy always come first.
        </div>
      </div>

      <hr style="border:none; border-top:1px solid rgba(255,255,255,0.08); margin:2rem 0;">

      <h2 style="color:var(--text-primary); font-size:1.4rem; margin-top:2rem; margin-bottom:1rem; font-family:'Space Grotesk',sans-serif;">1. Coalition for Better Ads Compliance</h2>
      <p>
        HarshGuruJi strictly complies with the international standards established by the <strong>Coalition for Better Ads</strong>. We firmly reject disruptive ad formats that compromise user experience:
      </p>
      <ul style="padding-left:1.5rem; margin-bottom:1.5rem; list-style-type:disc;">
        <li><strong style="color:var(--text-primary);">No Pop-ups or Pop-unders:</strong> We never display invasive pop-up windows, auto-opening tabs, or background redirects.</li>
        <li><strong style="color:var(--text-primary);">No Autoplay Audio/Video:</strong> Video ads with sound enabled by default are completely prohibited.</li>
        <li><strong style="color:var(--text-primary);">No Deceptive Buttons:</strong> We forbid ads designed to mimic navigation buttons, "fake download" icons, or system error alerts.</li>
        <li><strong style="color:var(--text-primary);">No Interstitial Blockers:</strong> We do not force users through countdown timers or artificial delays before accessing content or downloads.</li>
      </ul>

      <h2 style="color:var(--text-primary); font-size:1.4rem; margin-top:2rem; margin-bottom:1rem; font-family:'Space Grotesk',sans-serif;">2. Google AdSense Program Policy Standards</h2>
      <p>
        As a verified Google publisher, HarshGuruJi strictly enforces Google's webmaster and publisher program policies:
      </p>
      <ul style="padding-left:1.5rem; margin-bottom:1.5rem; list-style-type:disc;">
        <li><strong style="color:var(--text-primary);">Content-Rich Placement:</strong> Advertisements appear exclusively on editorial content pages, study portals, and tool guides. Ads are never served on login, registration, password recovery, or utility administrative dashboards.</li>
        <li><strong style="color:var(--text-primary);">Zero Artificial Clicks:</strong> We never encourage, incentivize, or request users to click advertisements. All traffic and interactions are organic and voluntary.</li>
        <li><strong style="color:var(--text-primary);">Clear Ad Attribution:</strong> Commercial ad units are clearly labeled by the serving network to ensure users distinguish third-party ads from editorial site content.</li>
      </ul>

      <h2 style="color:var(--text-primary); font-size:1.4rem; margin-top:2rem; margin-bottom:1rem; font-family:'Space Grotesk',sans-serif;">3. Authorized Digital Sellers (ads.txt Transparency)</h2>
      <p>
        To eliminate counterfeit ad inventory, unauthorized reselling, and domain spoofing, HarshGuruJi maintains an official, machine-readable <strong>ads.txt</strong> file in accordance with the <strong>Interactive Advertising Bureau (IAB) Tech Lab</strong> standards.
      </p>
      <p>
        Our authorized publisher records list Google AdSense as our direct partner along with verified programmatic exchanges. You can verify our live records directly at:
      </p>
      <div style="background:rgba(0,0,0,0.3); border:1px solid rgba(255,255,255,0.1); border-radius:12px; padding:1.2rem; font-family:monospace; margin:1.5rem 0;">
        <a href="https://webguruji.online/ads.txt" target="_blank" rel="noopener" style="color:#38bdf8; text-decoration:none; font-weight:600; font-size:1.05rem;">
          🔗 https://webguruji.online/ads.txt
        </a>
      </div>

      <h2 style="color:var(--text-primary); font-size:1.4rem; margin-top:2rem; margin-bottom:1rem; font-family:'Space Grotesk',sans-serif;">4. User Privacy, Cookies &amp; Opt-Out Rights</h2>
      <p>
        Third-party ad networks (including Google) utilize cookies, web beacons, and mobile device identifiers to measure ad performance and serve relevant advertisements based on your visits to our site and other destinations across the web.
      </p>
      <p>
        You have complete control over personalized advertising. You may opt out of personalized ad targeting at any time:
      </p>
      <div class="hg-guide-grid">
        <div class="hg-guide-card">
          <h4>Google Ad Settings</h4>
          <p>Personalize or disable interest-based ads served by Google across the web at <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer" style="color:#60a5fa;">adssettings.google.com</a>.</p>
        </div>
        <div class="hg-guide-card">
          <h4>Digital Advertising Alliance (DAA)</h4>
          <p>Exercise unified consumer choice across participating ad networks at <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer" style="color:#60a5fa;">aboutads.info/choices</a>.</p>
        </div>
        <div class="hg-guide-card">
          <h4>Network Advertising Initiative (NAI)</h4>
          <p>Opt out of third-party behavioral tracking across member networks at <a href="https://optout.networkadvertising.org/" target="_blank" rel="noopener noreferrer" style="color:#60a5fa;">optout.networkadvertising.org</a>.</p>
        </div>
        <div class="hg-guide-card">
          <h4>Browser Cookie Controls</h4>
          <p>Configure your browser settings to block third-party cookies or learn more in our dedicated <a href="/cookie/" style="color:#60a5fa;">Cookie Policy</a>.</p>
        </div>
      </div>

      <h2 style="color:var(--text-primary); font-size:1.4rem; margin-top:2rem; margin-bottom:1rem; font-family:'Space Grotesk',sans-serif;">5. Reporting Malicious or Inappropriate Ads</h2>
      <p>
        While programmatic ad networks employ automated filters, occasionally an inappropriate or misleading ad may slip through. If you ever encounter an advertisement on HarshGuruJi that promotes deceptive software, inappropriate content, or misleading claims, please notify us immediately.
      </p>
      <p>
        Send the ad's destination URL or a screenshot to our compliance desk:
      </p>
      <p style="margin-top:1rem;">
        📧 <strong>Direct Ad Inquiries:</strong> <a href="mailto:contact@webguruji.online" style="color:var(--accent-primary); font-weight:600;">contact@webguruji.online</a>
      </p>
    </div>

  </div>
</section>

<script src="navbar-premium.js"></script>
<script src="footer-premium.js"></script>
<script src="loading-lines.js" defer></script>
</body>
</html>
`;

// Create ads.html and ads/index.html
fs.writeFileSync(path.join(__dirname, '../ads.html'), adsPageHtml, 'utf8');

const adsDir = path.join(__dirname, '../ads');
if (!fs.existsSync(adsDir)) fs.mkdirSync(adsDir, { recursive: true });
fs.writeFileSync(path.join(adsDir, 'index.html'), adsPageHtml, 'utf8');

console.log('Created ads.html and ads/index.html');
