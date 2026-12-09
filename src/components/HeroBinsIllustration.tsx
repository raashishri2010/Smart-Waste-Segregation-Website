export function HeroBinsIllustration() {
  return (
    <div className="relative rounded-2xl bg-gradient-to-br from-[#DDF0E3] via-[#ECF7F0] to-[#FFFFFF] border border-[#BFDDC8] p-5 sm:p-7 flex flex-col justify-between overflow-hidden shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_12px_28px_-10px_rgba(20,83,55,0.14)]">
      {/* Subtle Background Leaf Silhouettes */}
      <svg
        viewBox="0 0 480 340"
        fill="none"
        className="w-full h-auto drop-shadow-[0_10px_18px_rgba(20,83,55,0.08)]"
        role="img"
        aria-label="3D-styled illustration of Wet Waste, Dry Waste, and Recyclable campus dustbins framed with green leaves"
      >
        <defs>
          {/* Platform & Shadows */}
          <radialGradient id="floorShadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#0E3D27" stopOpacity="0.26" />
            <stop offset="100%" stopColor="#0E3D27" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="stageTop" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#DCECE1" />
          </linearGradient>

          {/* Botanical Leaf Gradients */}
          <linearGradient id="leafDark" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2E7D5B" />
            <stop offset="100%" stopColor="#143B2E" />
          </linearGradient>
          <linearGradient id="leafLight" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#72B88E" />
            <stop offset="100%" stopColor="#28694C" />
          </linearGradient>
          <linearGradient id="leafBright" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#9ED5B1" />
            <stop offset="100%" stopColor="#3B8763" />
          </linearGradient>

          {/* 3D Wet Bin (Forest Green Cylindrical Gradient) */}
          <linearGradient id="wetBody" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#12362A" />
            <stop offset="28%" stopColor="#276951" />
            <stop offset="65%" stopColor="#1B4D3E" />
            <stop offset="100%" stopColor="#0E291F" />
          </linearGradient>
          <linearGradient id="wetLid" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#368567" />
            <stop offset="55%" stopColor="#1B4D3E" />
            <stop offset="100%" stopColor="#0F2D23" />
          </linearGradient>

          {/* 3D Dry Bin (Charcoal Cylindrical Gradient) */}
          <linearGradient id="dryBody" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#171D1A" />
            <stop offset="28%" stopColor="#434F49" />
            <stop offset="65%" stopColor="#2A332F" />
            <stop offset="100%" stopColor="#131815" />
          </linearGradient>
          <linearGradient id="dryLid" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#526059" />
            <stop offset="55%" stopColor="#2E3833" />
            <stop offset="100%" stopColor="#161C19" />
          </linearGradient>

          {/* 3D Recyclable Bin (Clean Slate-Teal Cylindrical Gradient) */}
          <linearGradient id="recBody" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#123344" />
            <stop offset="28%" stopColor="#2E7494" />
            <stop offset="65%" stopColor="#1E526B" />
            <stop offset="100%" stopColor="#0F2936" />
          </linearGradient>
          <linearGradient id="recLid" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4290B3" />
            <stop offset="55%" stopColor="#1E526B" />
            <stop offset="100%" stopColor="#11303F" />
          </linearGradient>
        </defs>

        {/* Back Botanical Foliage Cluster (Left & Right) */}
        {/* Left Leaf Branch */}
        <g>
          <path
            d="M78 242 C24 218, 18 148, 56 108 C92 140, 102 206, 78 242 Z"
            fill="url(#leafDark)"
          />
          <path
            d="M56 112 C64 156, 70 198, 77 238"
            stroke="#9AD2AE"
            strokeOpacity="0.45"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M84 248 C34 250, 10 210, 18 172 C56 178, 86 208, 84 248 Z"
            fill="url(#leafLight)"
          />
          <path
            d="M22 175 C48 200, 68 224, 82 246"
            stroke="#D9F2E1"
            strokeOpacity="0.55"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </g>

        {/* Top-Right Leaf Branch */}
        <g>
          <path
            d="M402 242 C454 212, 462 138, 424 98 C386 134, 378 202, 402 242 Z"
            fill="url(#leafDark)"
          />
          <path
            d="M423 102 C416 148, 410 194, 403 238"
            stroke="#9AD2AE"
            strokeOpacity="0.45"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M394 250 C446 252, 470 212, 460 174 C422 180, 394 212, 394 250 Z"
            fill="url(#leafBright)"
          />
          <path
            d="M456 178 C430 202, 412 226, 396 248"
            stroke="#FFFFFF"
            strokeOpacity="0.55"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </g>

        {/* Center Background Soft Leaf */}
        <path
          d="M240 120 C214 78, 224 32, 252 16 C276 44, 276 88, 240 120 Z"
          fill="url(#leafBright)"
          fillOpacity="0.55"
        />

        {/* 3D Base Platform */}
        <ellipse cx="240" cy="288" rx="196" ry="26" fill="url(#floorShadow)" />
        <path
          d="M58 264 C58 250, 140 242, 240 242 C340 242, 422 250, 422 264 L422 276 C422 290, 340 298, 240 298 C140 298, 58 290, 58 276 Z"
          fill="#CFE4D5"
        />
        <ellipse cx="240" cy="264" rx="182" ry="22" fill="url(#stageTop)" stroke="#B7D6C1" strokeWidth="1.5" />

        {/* Individual Bin Floor Shadows */}
        <ellipse cx="122" cy="266" rx="44" ry="8" fill="#13382C" fillOpacity="0.24" />
        <ellipse cx="240" cy="270" rx="46" ry="9" fill="#13382C" fillOpacity="0.28" />
        <ellipse cx="358" cy="266" rx="44" ry="8" fill="#13382C" fillOpacity="0.24" />

        {/* BIN 1: WET WASTE (Left) */}
        <g>
          {/* Tapered 3D Body */}
          <path
            d="M84 118 L160 118 L153 256 C152.5 262, 139 266, 122 266 C105 266, 91.5 262, 91 256 Z"
            fill="url(#wetBody)"
          />
          {/* Specular Side Highlight */}
          <path
            d="M97 124 L106 124 L109 256 L101 255 Z"
            fill="#FFFFFF"
            fillOpacity="0.14"
          />
          {/* 3D Curved Lid */}
          <path
            d="M78 106 C78 92, 97 84, 122 84 C147 84, 166 92, 166 106 L166 117 C166 121, 146 124, 122 124 C98 124, 78 121, 78 117 Z"
            fill="url(#wetLid)"
          />
          {/* Lid Top Handle */}
          <rect x="108" y="77" width="28" height="8" rx="4" fill="#1B4D3E" stroke="#7CC49A" strokeWidth="1" />
          {/* Lid Rim */}
          <ellipse cx="122" cy="117" rx="44" ry="5" fill="#7CC49A" fillOpacity="0.35" />
          {/* Waste Drop Slot */}
          <rect x="102" y="132" width="40" height="9" rx="4.5" fill="#0B2018" />
          {/* Leaf Emblem */}
          <path
            d="M122 192 C110 183, 110 166, 122 158 C134 166, 134 183, 122 192 Z"
            fill="#A8DFBD"
          />
          <path d="M122 162 L122 190" stroke="#1B4D3E" strokeWidth="1.5" strokeLinecap="round" />
          {/* Label Plate */}
          <rect x="93" y="206" width="58" height="22" rx="5" fill="#FFFFFF" fillOpacity="0.14" stroke="#A8DFBD" strokeOpacity="0.5" strokeWidth="1" />
          <text
            x="122"
            y="220"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="9"
            fontWeight="700"
            fontFamily="IBM Plex Mono, monospace"
          >
            WET WASTE
          </text>
        </g>

        {/* BIN 2: DRY WASTE (Center Foreground) */}
        <g>
          {/* Tapered 3D Body */}
          <path
            d="M200 108 L280 108 L272 260 C271.5 267, 257 271, 240 271 C223 271, 208.5 267, 208 260 Z"
            fill="url(#dryBody)"
          />
          {/* Specular Side Highlight */}
          <path
            d="M214 114 L224 114 L226 260 L218 259 Z"
            fill="#FFFFFF"
            fillOpacity="0.13"
          />
          {/* 3D Curved Lid */}
          <path
            d="M194 95 C194 80, 214 72, 240 72 C266 72, 286 80, 286 95 L286 107 C286 111, 265 114, 240 114 C215 114, 194 111, 194 107 Z"
            fill="url(#dryLid)"
          />
          {/* Lid Top Handle */}
          <rect x="225" y="65" width="30" height="8" rx="4" fill="#2A332F" stroke="#9AA8A0" strokeWidth="1" />
          {/* Lid Rim */}
          <ellipse cx="240" cy="107" rx="46" ry="5.5" fill="#CBD5CF" fillOpacity="0.28" />
          {/* Waste Drop Slot */}
          <rect x="218" y="123" width="44" height="10" rx="5" fill="#0B0F0D" />
          {/* Crisp Paper/Box Emblem */}
          <rect x="226" y="155" width="28" height="32" rx="4" fill="#E3EAE5" fillOpacity="0.92" />
          <path d="M232 165 H248 M232 172 H248 M232 179 H243" stroke="#2A332F" strokeWidth="2" strokeLinecap="round" />
          {/* Label Plate */}
          <rect x="210" y="205" width="60" height="23" rx="5" fill="#FFFFFF" fillOpacity="0.12" stroke="#CBD5CF" strokeOpacity="0.45" strokeWidth="1" />
          <text
            x="240"
            y="220"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="9"
            fontWeight="700"
            fontFamily="IBM Plex Mono, monospace"
          >
            DRY WASTE
          </text>
        </g>

        {/* BIN 3: RECYCLABLE (Right) */}
        <g>
          {/* Tapered 3D Body */}
          <path
            d="M320 118 L396 118 L389 256 C388.5 262, 375 266, 358 266 C341 266, 327.5 262, 327 256 Z"
            fill="url(#recBody)"
          />
          {/* Specular Side Highlight */}
          <path
            d="M333 124 L342 124 L345 256 L337 255 Z"
            fill="#FFFFFF"
            fillOpacity="0.16"
          />
          {/* 3D Curved Lid */}
          <path
            d="M314 106 C314 92, 333 84, 358 84 C383 84, 402 92, 402 106 L402 117 C402 121, 382 124, 358 124 C334 124, 314 121, 314 117 Z"
            fill="url(#recLid)"
          />
          {/* Lid Top Handle */}
          <rect x="344" y="77" width="28" height="8" rx="4" fill="#1E526B" stroke="#9ED3EC" strokeWidth="1" />
          {/* Lid Rim */}
          <ellipse cx="358" cy="117" rx="44" ry="5" fill="#9ED3EC" fillOpacity="0.35" />
          {/* Bottle/Can Round Opening */}
          <circle cx="358" cy="137" r="10" fill="#0B202B" stroke="#85C7E6" strokeOpacity="0.4" strokeWidth="1.2" />
          {/* Recycling Triangle Emblem */}
          <path
            d="M358 160 L370 182 H346 Z"
            fill="none"
            stroke="#B9E5FA"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* Label Plate */}
          <rect x="326" y="206" width="64" height="22" rx="5" fill="#FFFFFF" fillOpacity="0.14" stroke="#B9E5FA" strokeOpacity="0.5" strokeWidth="1" />
          <text
            x="358"
            y="220"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="8.5"
            fontWeight="700"
            fontFamily="IBM Plex Mono, monospace"
          >
            RECYCLABLE
          </text>
        </g>

        {/* Foreground Accent Leaves */}
        <path
          d="M52 282 C30 264, 36 236, 62 230 C76 248, 70 272, 52 282 Z"
          fill="url(#leafLight)"
        />
        <path
          d="M428 282 C450 264, 444 236, 418 230 C404 248, 410 272, 428 282 Z"
          fill="url(#leafBright)"
        />
      </svg>

      <div className="mt-3 pt-3 border-t border-[#C4DFCE] flex flex-wrap items-center justify-between gap-2 text-xs text-[#2B4739]">
        <span className="font-semibold">
          Wet / Organic · Dry Waste · Recyclable Streams
        </span>
        <span className="text-[#4B6B5A]">
          Sample campus bin illustration
        </span>
      </div>
    </div>
  );
}
