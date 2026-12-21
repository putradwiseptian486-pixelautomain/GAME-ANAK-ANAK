import React, { useState } from 'react';

interface IconProps {
  className?: string;
}

const GOLD_COIN_IMAGE_SRC = '/src/assets/images/gold_coin_rp_1797825970147.jpg';

/**
 * Luxury 3D metallic embossed gold "Rp" coin with circular crop and vector fallback.
 */
export const GoldCoinSvg: React.FC<IconProps> = ({ className = 'w-full h-full' }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (!imgFailed) {
    return (
      <div
        className={`relative aspect-square overflow-hidden rounded-full shadow-[0_3px_10px_rgba(0,0,0,0.68),0_0_12px_rgba(246,198,72,0.34)] ring-1 ring-[#ffe699]/60 ${className}`}
      >
        <img
          src={GOLD_COIN_IMAGE_SRC}
          alt="Koin emas Rp"
          referrerPolicy="no-referrer"
          draggable={false}
          onError={() => setImgFailed(true)}
          className="h-full w-full scale-[1.11] object-cover select-none"
        />
      </div>
    );
  }

  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="coinOuterGrad" cx="35%" cy="25%" r="78%">
          <stop offset="0%" stopColor="#FFF6C4" />
          <stop offset="28%" stopColor="#F8C846" />
          <stop offset="68%" stopColor="#C88718" />
          <stop offset="100%" stopColor="#7C4B06" />
        </radialGradient>
        <linearGradient id="coinRimGrad" x1="12" y1="8" x2="88" y2="92" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF2B2" />
          <stop offset="35%" stopColor="#E19F23" />
          <stop offset="65%" stopColor="#8C5608" />
          <stop offset="100%" stopColor="#FFE17D" />
        </linearGradient>
        <radialGradient id="coinInnerFace" cx="38%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#FFE98C" />
          <stop offset="42%" stopColor="#EDB126" />
          <stop offset="82%" stopColor="#B9730C" />
          <stop offset="100%" stopColor="#8E5306" />
        </radialGradient>
        <linearGradient id="coinRpMetal" x1="30" y1="30" x2="72" y2="74" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF7CC" />
          <stop offset="50%" stopColor="#C78212" />
          <stop offset="100%" stopColor="#6B3D04" />
        </linearGradient>
      </defs>
      <ellipse cx="50" cy="52.5" rx="41" ry="40.5" fill="#5A3503" />
      <circle cx="50" cy="49" r="41" fill="url(#coinOuterGrad)" stroke="#FFF2B2" strokeWidth="1.2" />
      <circle cx="50" cy="49" r="32.5" fill="url(#coinRimGrad)" />
      <circle cx="50" cy="49" r="29.5" fill="url(#coinInnerFace)" stroke="#FFE898" strokeWidth="1.2" />
      <text
        x="50"
        y="57"
        textAnchor="middle"
        fill="url(#coinRpMetal)"
        stroke="#FFF7D1"
        strokeWidth="0.7"
        fontFamily="Cinzel, Georgia, serif"
        fontWeight="900"
        fontSize="29"
        letterSpacing="-1"
      >
        Rp
      </text>
    </svg>
  );
};

/**
 * Matte obsidian-black metallic bomb with brass collar, braided fuse, and fiery spark.
 */
export const BlackBombSvg: React.FC<IconProps & { animateSpark?: boolean }> = ({
  className = 'w-full h-full',
  animateSpark = true,
}) => (
  <svg
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <radialGradient id="bombBodyGrad" cx="34%" cy="32%" r="72%">
        <stop offset="0%" stopColor="#5D6B82" />
        <stop offset="22%" stopColor="#262F3F" />
        <stop offset="56%" stopColor="#0E131D" />
        <stop offset="100%" stopColor="#030508" />
      </radialGradient>
      <linearGradient id="bombCollarGrad" x1="42" y1="22" x2="64" y2="38" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#7C8A9E" />
        <stop offset="48%" stopColor="#2B3444" />
        <stop offset="100%" stopColor="#0F141E" />
      </linearGradient>
      <radialGradient id="sparkGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="28%" stopColor="#FFE169" />
        <stop offset="62%" stopColor="#FF7A18" />
        <stop offset="100%" stopColor="#FF2E00" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Ambient drop shadow */}
    <ellipse cx="47" cy="88" rx="22" ry="4.5" fill="#000000" opacity="0.58" />

    {/* Fuse cord */}
    <path
      d="M55 28C57 18 65 14 75 18"
      stroke="#A98556"
      strokeWidth="3.6"
      strokeLinecap="round"
    />
    <path
      d="M55 28C57 18 65 14 75 18"
      stroke="#4E381E"
      strokeWidth="1.2"
      strokeDasharray="2 3"
      strokeLinecap="round"
    />

    {/* Angled metallic collar */}
    <g transform="rotate(24 53 31)">
      <rect
        x="43"
        y="25"
        width="19"
        height="11"
        rx="2.5"
        fill="url(#bombCollarGrad)"
        stroke="#66758B"
        strokeWidth="1"
      />
    </g>

    {/* Main metallic obsidian sphere */}
    <circle
      cx="45"
      cy="58"
      r="29"
      fill="url(#bombBodyGrad)"
      stroke="#404D62"
      strokeWidth="1.2"
    />

    {/* Subtle lower warm reflection */}
    <path
      d="M27 72C33 80 46 84 58 80"
      stroke="#FF8040"
      strokeWidth="1.6"
      strokeLinecap="round"
      opacity="0.28"
    />

    {/* Crisp specular metallic reflection */}
    <ellipse
      cx="33"
      cy="46"
      rx="8"
      ry="4.5"
      transform="rotate(-34 33 46)"
      fill="#C8DCF5"
      opacity="0.4"
    />
    <circle cx="28" cy="53" r="1.9" fill="#E6F2FF" opacity="0.45" />

    {/* Fiery spark star at fuse tip */}
    <g className={animateSpark ? 'anim-fuse-spark' : undefined} style={{ transformOrigin: '77px 19px' }}>
      <circle cx="77" cy="19" r="13" fill="url(#sparkGlow)" opacity="0.92" />
      <path
        d="M77 6L79.2 16L89 14L81 20L87 28L77.8 22.5L75.5 31L74.5 22L65 24.5L73.2 18.5L68 11L76 15.8L77 6Z"
        fill="#FFD447"
      />
      <circle cx="77" cy="19" r="3.2" fill="#FFFDF0" />
    </g>
  </svg>
);

/**
 * Regal metallic gold crown crest displayed above KOIN MEHIDUPAN title.
 */
export const CrownCrestSvg: React.FC<IconProps> = ({ className = 'w-14 h-9' }) => (
  <svg
    viewBox="0 0 120 72"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="crownGold" x1="20" y1="8" x2="100" y2="62" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFF4BD" />
        <stop offset="35%" stopColor="#F2C14B" />
        <stop offset="70%" stopColor="#B87A14" />
        <stop offset="100%" stopColor="#FFE082" />
      </linearGradient>
    </defs>
    <path
      d="M16 56L8 24L35 38L60 10L85 38L112 24L104 56H16Z"
      fill="url(#crownGold)"
      stroke="#FFF6CE"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <rect x="18" y="57" width="84" height="7" rx="3" fill="url(#crownGold)" stroke="#FFF2B8" strokeWidth="1" />
    <circle cx="60" cy="10" r="4.5" fill="#FFF4C2" />
    <circle cx="8" cy="23" r="3.5" fill="#FFE898" />
    <circle cx="112" cy="23" r="3.5" fill="#FFE898" />
    <path d="M60 30L66 42L60 50L54 42L60 30Z" fill="#0B7DFF" stroke="#A6E0FF" strokeWidth="1.2" />
    <circle cx="38" cy="46" r="3" fill="#0B7DFF" />
    <circle cx="82" cy="46" r="3" fill="#0B7DFF" />
  </svg>
);

/**
 * Gold beveled wallet emblem for the signature TARIK SALDO button.
 */
export const WalletGoldSvg: React.FC<IconProps> = ({ className = 'w-7 h-7' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="walletBody" x1="8" y1="12" x2="54" y2="54" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFF0B3" />
        <stop offset="40%" stopColor="#F0BC42" />
        <stop offset="85%" stopColor="#B07312" />
        <stop offset="100%" stopColor="#FFE17D" />
      </linearGradient>
    </defs>
    <path
      d="M12 18L44 10C47.5 9.1 51 11.7 51 15.3V19H12V18Z"
      fill="#C98A1A"
      stroke="#FFE89A"
      strokeWidth="1.5"
    />
    <rect
      x="8"
      y="18"
      width="46"
      height="34"
      rx="6"
      fill="url(#walletBody)"
      stroke="#FFF4C6"
      strokeWidth="1.8"
    />
    <rect
      x="39"
      y="29"
      width="17"
      height="12"
      rx="4"
      fill="#0A1A36"
      stroke="#FFE591"
      strokeWidth="1.8"
    />
    <circle cx="46" cy="35" r="2.6" fill="#FFE07E" />
  </svg>
);

/**
 * Subtle geometric emblem embossed onto closed game tiles.
 */
export const TileCoverEmblemSvg: React.FC<IconProps> = ({ className = 'w-7 h-7' }) => (
  <svg
    viewBox="0 0 48 48"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M24 6L38 24L24 42L10 24L24 6Z"
      stroke="currentColor"
      strokeWidth="1.5"
      opacity="0.48"
    />
    <path
      d="M24 14L32 24L24 34L16 24L24 14Z"
      fill="currentColor"
      opacity="0.16"
    />
    <circle cx="24" cy="24" r="2.4" fill="currentColor" opacity="0.6" />
  </svg>
);
