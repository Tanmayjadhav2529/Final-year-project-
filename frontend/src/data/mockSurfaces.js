/**
 * Procedural SVG-based Metal Surface Images for Mock Mode.
 * Generates realistic industrial metal plates with specific defect appearances:
 * - Clean Cold-Rolled Steel (GOOD)
 * - Rolled-in Scale
 * - Surface Scratches
 * - Oxide Patches
 * - Surface Crazing / Micro-cracking
 * - Pitted Surface
 * - Non-metallic Inclusion
 */

function svgToDataUrl(svgString) {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svgString)}`;
}

export const METAL_SURFACES = {
  GOOD_SURFACE_1: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
      <defs>
        <linearGradient id="metalGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#475569" />
          <stop offset="30%" stop-color="#64748b" />
          <stop offset="60%" stop-color="#94a3b8" />
          <stop offset="100%" stop-color="#475569" />
        </linearGradient>
        <pattern id="brushed" width="40" height="40" patternUnits="userSpaceOnUse">
          <line x1="0" y1="20" x2="40" y2="20" stroke="#334155" stroke-width="0.7" opacity="0.3" />
          <line x1="0" y1="10" x2="40" y2="10" stroke="#cbd5e1" stroke-width="0.5" opacity="0.2" />
          <line x1="0" y1="30" x2="40" y2="30" stroke="#1e293b" stroke-width="0.5" opacity="0.3" />
        </pattern>
      </defs>
      <rect width="800" height="600" fill="url(#metalGrad)" />
      <rect width="800" height="600" fill="url(#brushed)" opacity="0.75" />
      <text x="30" y="570" font-family="monospace" font-size="14" fill="#cbd5e1" opacity="0.7">BATCH-STL-A1 | COLD-ROLLED STRIP</text>
    </svg>
  `),

  SCRATCH_SURFACE: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
      <defs>
        <linearGradient id="metalGrad2" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#334155" />
          <stop offset="50%" stop-color="#64748b" />
          <stop offset="100%" stop-color="#475569" />
        </linearGradient>
        <filter id="noiseFilter">
          <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="3" result="noise" />
          <feColorMatrix type="matrix" values="0 0 0 0 0.5   0 0 0 0 0.5   0 0 0 0 0.5  0 0 0 0.15 0" />
          <feComposite in2="SourceGraphic" in="gl" operator="in" />
        </filter>
      </defs>
      <rect width="800" height="600" fill="url(#metalGrad2)" />
      <!-- Longitudinal Scratches -->
      <path d="M 180 140 Q 240 220, 290 320 T 360 410" stroke="#f1f5f9" stroke-width="3" stroke-linecap="round" fill="none" opacity="0.85" />
      <path d="M 183 142 Q 243 222, 293 322 T 363 412" stroke="#0f172a" stroke-width="1.8" stroke-linecap="round" fill="none" opacity="0.9" />
      
      <path d="M 450 180 Q 480 230, 510 330" stroke="#f8fafc" stroke-width="2.5" fill="none" opacity="0.75" />
      <path d="M 452 181 Q 482 231, 512 331" stroke="#1e293b" stroke-width="1.5" fill="none" opacity="0.8" />
      <text x="30" y="570" font-family="monospace" font-size="14" fill="#cbd5e1" opacity="0.7">SAMPLE: LONGITUDINAL SCRATCHES</text>
    </svg>
  `),

  SCALE_SURFACE: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
      <defs>
        <linearGradient id="metalGrad3" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#475569" />
          <stop offset="70%" stop-color="#64748b" />
          <stop offset="100%" stop-color="#334155" />
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill="url(#metalGrad3)" />
      <!-- Rolled-in Scale defect crusts -->
      <path d="M 220,180 C 260,170 310,210 290,270 C 270,320 230,300 200,280 C 180,250 190,200 220,180 Z" fill="#1e293b" opacity="0.85" stroke="#0f172a" stroke-width="2" />
      <circle cx="240" cy="220" r="15" fill="#0f172a" opacity="0.9" />
      <circle cx="270" cy="250" r="8" fill="#334155" opacity="0.9" />
      <text x="30" y="570" font-family="monospace" font-size="14" fill="#cbd5e1" opacity="0.7">SAMPLE: ROLLED-IN SCALE EMBEDMENT</text>
    </svg>
  `),

  PATCH_SURFACE: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
      <defs>
        <radialGradient id="patchGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#1e293b" stop-opacity="0.9" />
          <stop offset="70%" stop-color="#334155" stop-opacity="0.6" />
          <stop offset="100%" stop-color="#64748b" stop-opacity="0" />
        </radialGradient>
      </defs>
      <rect width="800" height="600" fill="#64748b" />
      <!-- Large Oxide Patches -->
      <ellipse cx="460" cy="290" rx="140" ry="90" fill="url(#patchGrad)" />
      <path d="M 400 260 Q 450 230 510 270 T 540 330 Q 470 350 410 320 Z" fill="#0f172a" opacity="0.6" />
      <text x="30" y="570" font-family="monospace" font-size="14" fill="#cbd5e1" opacity="0.7">SAMPLE: OXIDE SURFACE PATCH</text>
    </svg>
  `),

  PITTED_SURFACE: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
      <rect width="800" height="600" fill="#52525b" />
      <!-- Pits Cluster -->
      <g fill="#09090b" opacity="0.8">
        <circle cx="310" cy="230" r="7" /><circle cx="330" cy="245" r="5" />
        <circle cx="295" cy="255" r="9" /><circle cx="340" cy="220" r="4" />
        <circle cx="360" cy="270" r="8" /><circle cx="320" cy="280" r="6" />
        <circle cx="375" cy="250" r="5" /><circle cx="350" cy="290" r="7" />
        <circle cx="300" cy="295" r="4" /><circle cx="385" cy="275" r="6" />
      </g>
      <text x="30" y="570" font-family="monospace" font-size="14" fill="#d4d4d8" opacity="0.7">SAMPLE: CAVITY PITTING CLUSTERS</text>
    </svg>
  `),

  CRAZING_SURFACE: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
      <rect width="800" height="600" fill="#475569" />
      <!-- Micro-cracking web -->
      <path d="M 380 200 L 410 240 L 400 280 L 440 310 M 410 240 L 450 230 L 480 270 M 400 280 L 370 320 L 410 360 M 450 230 L 460 190" stroke="#f1f5f9" stroke-width="2" stroke-linecap="round" fill="none" opacity="0.8" />
      <path d="M 382 201 L 412 241 L 402 281 L 442 311" stroke="#0f172a" stroke-width="1.2" fill="none" opacity="0.8" />
      <text x="30" y="570" font-family="monospace" font-size="14" fill="#cbd5e1" opacity="0.7">SAMPLE: THERMAL STRESS CRAZING</text>
    </svg>
  `),

  INCLUSION_SURFACE: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
      <rect width="800" height="600" fill="#64748b" />
      <!-- Non-metallic slag inclusion -->
      <polygon points="500,220 540,235 550,270 515,290 480,265" fill="#18181b" stroke="#71717a" stroke-width="1.5" />
      <polygon points="280,360 305,370 310,395 285,410 265,390" fill="#18181b" stroke="#71717a" stroke-width="1.5" />
      <text x="30" y="570" font-family="monospace" font-size="14" fill="#cbd5e1" opacity="0.7">SAMPLE: NON-METALLIC INCLUSIONS</text>
    </svg>
  `)
};
