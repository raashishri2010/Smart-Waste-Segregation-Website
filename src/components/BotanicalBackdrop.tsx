/**
 * Realistic, softly blurred botanical leaves positioned strictly along
 * outer viewport edges and card corners behind content so text and controls
 * always stay unobstructed and high-contrast.
 */

export function PageBotanicalBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden z-0 select-none"
    >
      {/* Top-Right Softly Blurred Botanical Sprig */}
      <svg
        viewBox="0 0 360 360"
        fill="none"
        className="absolute -top-14 -right-16 w-[320px] sm:w-[420px] h-auto opacity-[0.11] blur-[1.5px] animate-leaf-drift"
      >
        <defs>
          <linearGradient id="bgLeafTopA" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6EA683" />
            <stop offset="100%" stopColor="#145337" />
          </linearGradient>
          <linearGradient id="bgLeafTopB" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#9ED2AF" />
            <stop offset="100%" stopColor="#3B7A58" />
          </linearGradient>
        </defs>
        {/* Main curved stem */}
        <path
          d="M342 14 C272 64, 212 136, 152 246"
          stroke="#2E6B4B"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        {/* Large sweeping leaf */}
        <path
          d="M272 72 C228 24, 146 28, 108 78 C154 118, 224 114, 272 72 Z"
          fill="url(#bgLeafTopA)"
        />
        <path
          d="M266 72 C214 68, 162 72, 114 78"
          stroke="#EAF6EE"
          strokeOpacity="0.6"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M222 70 C206 54, 186 48, 168 46 M186 72 C170 58, 154 54, 138 54 M214 73 C196 86, 178 94, 158 96"
          stroke="#EAF6EE"
          strokeOpacity="0.4"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        {/* Secondary downward leaf */}
        <path
          d="M224 128 C258 176, 250 248, 204 294 C166 244, 176 172, 224 128 Z"
          fill="url(#bgLeafTopB)"
        />
        <path
          d="M222 134 C216 188, 212 240, 204 288"
          stroke="#FFFFFF"
          strokeOpacity="0.55"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        {/* Upper tip leaf */}
        <path
          d="M320 34 C318 86, 294 126, 256 146 C248 96, 272 52, 320 34 Z"
          fill="url(#bgLeafTopA)"
          fillOpacity="0.85"
        />
      </svg>

      {/* Bottom-Left Softly Blurred Foliage */}
      <svg
        viewBox="0 0 340 340"
        fill="none"
        className="absolute -bottom-16 -left-20 w-[300px] sm:w-[400px] h-auto opacity-[0.1] blur-[2px]"
      >
        <defs>
          <linearGradient id="bgLeafBotA" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#145337" />
            <stop offset="100%" stopColor="#69A380" />
          </linearGradient>
          <linearGradient id="bgLeafBotB" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#A2D6B4" />
            <stop offset="100%" stopColor="#347251" />
          </linearGradient>
        </defs>
        <path
          d="M18 324 C74 268, 134 202, 204 114"
          stroke="#2E6B4B"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M84 260 C34 226, 24 152, 66 106 C112 142, 120 212, 84 260 Z"
          fill="url(#bgLeafBotA)"
        />
        <path
          d="M82 252 C78 202, 74 154, 66 112"
          stroke="#EAF6EE"
          strokeOpacity="0.55"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M132 204 C182 238, 252 228, 292 184 C248 144, 178 156, 132 204 Z"
          fill="url(#bgLeafBotB)"
        />
        <path
          d="M138 202 C188 198, 238 192, 286 184"
          stroke="#FFFFFF"
          strokeOpacity="0.55"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M158 172 C136 122, 152 62, 198 32 C222 80, 206 138, 158 172 Z"
          fill="url(#bgLeafBotA)"
          fillOpacity="0.82"
        />
      </svg>

      {/* Mid-Right Subtle Edge Silhouette (Desktop only) */}
      <svg
        viewBox="0 0 220 260"
        fill="none"
        className="hidden lg:block absolute top-[46%] -right-20 w-[220px] h-auto opacity-[0.07] blur-[2.5px]"
      >
        <path
          d="M210 130 C168 62, 84 34, 24 62 C52 132, 126 176, 210 130 Z"
          fill="#4F7B62"
        />
        <path
          d="M204 128 C148 106, 88 86, 30 64"
          stroke="#FFFFFF"
          strokeOpacity="0.5"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

/**
 * Subtle corner botanical watermark for cards & hero headers.
 * Strictly placed behind card content with pointer-events-none.
 */
export function CornerLeafDetail({
  position = 'top-right',
  tone = 'sage',
  className = '',
}: {
  position?: 'top-right' | 'bottom-right' | 'top-left';
  tone?: 'sage' | 'mint' | 'light';
  className?: string;
}) {
  const fill =
    tone === 'light'
      ? '#A8DFBD'
      : tone === 'mint'
      ? '#4E8F69'
      : '#145337';

  const posClass =
    position === 'top-left'
      ? '-top-4 -left-4 rotate-12'
      : position === 'bottom-right'
      ? '-bottom-5 -right-4 -rotate-12'
      : '-top-5 -right-5';

  return (
    <svg
      viewBox="0 0 180 180"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none absolute w-32 h-32 ${posClass} ${className}`}
    >
      <path
        d="M26 154 C18 88, 56 30, 138 18 C130 88, 90 134, 26 154 Z"
        fill={fill}
        fillOpacity="0.09"
      />
      <path
        d="M84 164 C112 124, 148 92, 174 88 C166 132, 132 158, 84 164 Z"
        fill={fill}
        fillOpacity="0.06"
      />
      <path
        d="M32 148 C66 104, 100 62, 132 24"
        stroke="#FFFFFF"
        strokeOpacity="0.5"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
