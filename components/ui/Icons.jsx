const base = {
  width: 18,
  height: 18,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
};

export const IconKeys = () => (
  <svg {...base}>
    <rect x="2" y="6" width="20" height="12" rx="2" />
    <path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10" />
  </svg>
);

export const IconMap = () => (
  <svg {...base}>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" />
  </svg>
);

export const IconTheme = () => (
  <svg {...base}>
    <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />
  </svg>
);

export const IconSoundOn = () => (
  <svg {...base}>
    <path d="M4 9v6h4l5 4V5L8 9H4z" />
    <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" />
  </svg>
);

export const IconSoundOff = () => (
  <svg {...base}>
    <path d="M4 9v6h4l5 4V5L8 9H4z" />
    <path d="M17 9.5l4 5M21 9.5l-4 5" />
  </svg>
);

export const IconClose = () => (
  <svg {...base}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

export const IconArrow = () => (
  <svg {...base} width={14} height={14}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

export const IconRocket = ({ size = 22 }) => (
  <svg {...base} width={size} height={size}>
    <path d="M12 2c3.5 2.5 5 6 5 10l-2 4H9l-2-4c0-4 1.500-7.500 5-10z" />
    <circle cx="12" cy="10" r="2" />
    <path d="M9 16l-3 4 4-1M15 16l3 4-4-1M11 19.500L12 22l1-2.500" />
  </svg>
);

// A small astronaut helmet used as the profile picture.
export const Avatar = () => (
  <svg viewBox="0 0 120 120" className="avatar-art" aria-hidden="true">
    <rect width="120" height="120" rx="14" fill="#1d2466" />
    <circle cx="24" cy="22" r="1.600" fill="#fff" />
    <circle cx="98" cy="30" r="2" fill="#ffd35c" />
    <circle cx="88" cy="14" r="1.200" fill="#fff" />
    <circle cx="14" cy="60" r="1.400" fill="#9fd3ff" />
    <path d="M22 120c2-22 16-32 38-32s36 10 38 32z" fill="#fff6e6" />
    <path d="M48 92h24v10a12 12 0 0 1-24 0z" fill="#ff6b5b" />
    <circle cx="60" cy="56" r="34" fill="#fff6e6" />
    <rect x="34" y="38" width="52" height="36" rx="18" fill="#141a3d" />
    <path d="M42 50c4-6 12-8 20-8" stroke="#6fd6ff" strokeWidth="4" strokeLinecap="round" fill="none" />
    <circle cx="50" cy="60" r="3" fill="#fff" />
    <circle cx="70" cy="60" r="3" fill="#fff" />
    <path d="M54 67c4 3 8 3 12 0" stroke="#fff" strokeWidth="2.500" strokeLinecap="round" fill="none" />
    <circle cx="27" cy="58" r="6" fill="#ffd35c" />
    <circle cx="93" cy="58" r="6" fill="#ffd35c" />
  </svg>
);
