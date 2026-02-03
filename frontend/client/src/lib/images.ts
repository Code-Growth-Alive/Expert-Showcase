import { SyntheticEvent } from 'react';

// Lightweight SVG placeholder (inlined) to use when remote images fail to load
export const PLACEHOLDER = 'data:image/svg+xml;utf8,' + encodeURIComponent(`
  <svg xmlns='http://www.w3.org/2000/svg' width='800' height='450'>
    <rect width='100%' height='100%' fill='#eef2ff' />
    <text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' fill='#93c5fd' font-family='system-ui, -apple-system, sans-serif' font-size='24'>No image available</text>
  </svg>
`);

export function initialsPlaceholder(name: string | undefined, size = 400, bg = '#e2e8f0', fg = '#0f172a') {
  const initials = (name ?? '')
    .split(' ')
    .map((s) => s[0] ?? '')
    .slice(0, 2)
    .join('')
    .toUpperCase() || 'NA';

  const svg = `
  <svg xmlns='http://www.w3.org/2000/svg' width='${size}' height='${size}'>
    <rect width='100%' height='100%' fill='${bg}' />
    <text x='50%' y='54%' dominant-baseline='middle' text-anchor='middle' fill='${fg}' font-family='Inter, system-ui, -apple-system, sans-serif' font-size='${Math.floor(size / 3)}' font-weight='700'>${initials}</text>
  </svg>
  `;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

export const handleImgFallback = (e: SyntheticEvent<HTMLImageElement, Event>) => {
  const img = e.currentTarget;
  // prevent re-triggering
  img.onerror = null as any;

  // If the image has a data-name attribute, prefer initials placeholder
  const name = img.dataset?.name;
  if (name) {
    img.src = initialsPlaceholder(name, 400);
    return;
  }

  img.src = PLACEHOLDER;
};
