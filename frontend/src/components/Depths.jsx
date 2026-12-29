import { useId } from 'react';

// The Ocean Depths backdrop: a bright current running through deep water.
// Fills its parent, which needs `relative` and `overflow-hidden`. Each scene keeps the light away from the text:
// `lit` closes the current's bright side, `deep` its dark side, and `fade` is where the light starts, from the left.
// `fit: 'none'` stretches a scene, so the current stays in the same place on every screen shape.
const ABOVE = 'V-900 H-60 Z';
const BELOW = 'V1700 H-60 Z';
const SCENES = {
  // Landing page: light at the top right, behind the sample plan
  hero: { box: '0 0 1200 760', ridge: 'M-60 830 C 300 760, 480 740, 700 620 S 960 350, 1260 310', lit: ABOVE, deep: BELOW, glow: 0.85, fade: [0.2, 0.75], fit: 'none' },
  // Landing page on phones: light below the text and buttons
  tall: { box: '0 0 390 960', ridge: 'M-60 760 C 60 750, 130 700, 220 640 S 350 570, 450 560', lit: BELOW, deep: ABOVE, glow: 0.5, fade: [0, 0.3], fit: 'none' },
  // Login and signup: light in the middle, text at the bottom
  side: { box: '0 0 680 850', ridge: 'M-60 500 C 120 490, 220 440, 340 360 S 560 190, 760 180', lit: ABOVE, deep: BELOW, glow: 0.85, fade: [0, 0.6] },
  // Trip banners and other wide panels: light at the bottom right
  panel: { box: '0 0 900 260', ridge: 'M-60 440 C 330 420, 470 345, 600 292 S 800 212, 960 205', lit: BELOW, deep: ABOVE, glow: 0.4, fade: [0.3, 0.8] },
};
const ALL = { x: -900, y: -900, width: 3000, height: 3000 }; // large enough for any screen shape

export default function Depths({ scene = 'panel', className = '' }) {
  const id = useId().replace(/[^\w-]/g, '');
  const { box, ridge, lit, deep, glow, fade, fit = 'xMaxYMax slice' } = SCENES[scene];
  const line = (clip, width, blur, color, opacity) => (
    <g clipPath={`url(#${clip}-${id})`}>
      <path d={ridge} fill="none" className={color} strokeWidth={width * glow} opacity={opacity} filter={`url(#b${blur}-${id})`} />
    </g>
  );
  return (
    <svg aria-hidden="true" viewBox={box} preserveAspectRatio={fit} className={`absolute inset-0 h-full w-full bg-ocean-900 ${className}`}>
      <defs>
        <clipPath id={`lit-${id}`}><path d={`${ridge} ${lit}`} /></clipPath>
        <clipPath id={`deep-${id}`}><path d={`${ridge} ${deep}`} /></clipPath>
        {[[1, 90], [2, 40], [3, 12]].map(([n, size]) => (
          <filter key={n} id={`b${n}-${id}`} filterUnits="userSpaceOnUse" {...ALL}><feGaussianBlur stdDeviation={size * glow} /></filter>
        ))}
        <linearGradient id={`fade-${id}`} gradientUnits="userSpaceOnUse" x1="0" x2={box.split(' ')[2]} y1="0" y2="0">
          <stop offset={fade[0]} stopColor="#fff" stopOpacity="0" /><stop offset={fade[1]} stopColor="#fff" />
        </linearGradient>
        <mask id={`mask-${id}`} maskUnits="userSpaceOnUse" {...ALL}><rect {...ALL} fill={`url(#fade-${id})`} /></mask>
      </defs>
      <g mask={`url(#mask-${id})`}>
        {line('deep', 300, 1, 'stroke-ocean-600', 0.75)}
        {line('lit', 420, 1, 'stroke-ocean-600', 1)}
        {line('lit', 170, 2, 'stroke-ocean-400', 0.9)}
        {line('lit', 34, 3, 'stroke-ocean-100', 0.95)}
      </g>
    </svg>
  );
}
