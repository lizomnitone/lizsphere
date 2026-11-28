// ============================================================
// NAV BUBBLES — the pinned "Back to …" buttons, top-right on every page.
//
// In a page:
//   <nav class="nav-bubbles" aria-label="Back">
//     <a href="satellite-home.html">Back to Satellites</a>   <- section first
//     <a href="index.html">Back to Home</a>                   <- home last
//   </nav>
//   <script src="nav-bubbles.js"></script>
//
// The links work on their own; this script dresses each one up as a bubble.
// Look & size live in styles.css under "NAV BUBBLES".
// ============================================================
(function () {
  const COLORS = ['#e04fb8', '#f86f6a', '#ff8a1f', '#e04fb8'];

  // Keep the bubbles at the very top of the page (phones show them as a row there).
  document.querySelectorAll('.nav-bubbles').forEach(nav => document.body.prepend(nav));

  document.querySelectorAll('.nav-bubbles a').forEach((a, i) => {
    const id = `navb-${i}`;
    const text = a.textContent.trim();
    a.style.animationDelay = `-${(i * 1.7).toFixed(1)}s`;
    a.classList.add('nav-bubble');
    a.innerHTML = `
      <svg viewBox="0 0 250 250" aria-hidden="true" focusable="false" data-nav-grad="grad-${id}">
        <defs>
          <filter id="warp-${id}" x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence type="fractalNoise" baseFrequency="0.015" numOctaves="2" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="45" xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <clipPath id="clip-${id}"><circle cx="125" cy="125" r="120" /></clipPath>
          <linearGradient id="grad-${id}" x1="0%" y1="0%" x2="100%" y2="0%" spreadMethod="repeat">
            ${COLORS.map((c, n) => `<stop offset="${(n / 3 * 100).toFixed(1)}%" stop-color="${c}" />`).join('')}
          </linearGradient>
          <radialGradient id="shade-${id}" cx="40%" cy="35%" r="75%">
            <stop offset="65%" stop-color="#000" stop-opacity="0" />
            <stop offset="100%" stop-color="#000" stop-opacity="0.45" />
          </radialGradient>
          <radialGradient id="shine-${id}" cx="32%" cy="28%" r="30%">
            <stop offset="0%" stop-color="#fff" stop-opacity="0.3" />
            <stop offset="100%" stop-color="#fff" stop-opacity="0" />
          </radialGradient>
        </defs>
        <g clip-path="url(#clip-${id})">
          <rect x="-20" y="-50" width="300" height="350" fill="url(#grad-${id})" filter="url(#warp-${id})" />
          <circle cx="125" cy="125" r="120" fill="url(#shade-${id})" />
          <circle cx="125" cy="125" r="120" fill="url(#shine-${id})" />
        </g>
      </svg>
      <span class="nav-bubble-label"></span>`;
    a.querySelector('.nav-bubble-label').textContent = text;
  });

  // Slowly slide each bubble's colours sideways.
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let t0 = null;
  function spin(t) {
    if (t0 === null) t0 = t;
    document.querySelectorAll('[data-nav-grad]').forEach(svg => {
      const g = document.getElementById(svg.dataset.navGrad);
      if (g) g.setAttribute('gradientTransform', `translate(${-((t - t0) % 5000) / 5000} 0)`);
    });
    requestAnimationFrame(spin);
  }
  requestAnimationFrame(spin);
})();
