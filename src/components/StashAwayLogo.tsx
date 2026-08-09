import React from 'react';

interface StashAwayLogoProps {
  className?: string;
  size?: number;
}

export const StashAwayLogo: React.FC<StashAwayLogoProps> = ({ className = "w-10 h-10", size }) => {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={size ? { width: size, height: size } : undefined}
    >
      <defs>
        {/* Background dark metallic blue gradient */}
        <linearGradient id="stashBg" x1="10" y1="0" x2="90" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1e3a60" />
          <stop offset="50%" stopColor="#102542" />
          <stop offset="100%" stopColor="#081427" />
        </linearGradient>

        {/* Subtle inner top highlight */}
        <linearGradient id="topGlow" x1="0" y1="0" x2="0" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#1e3a60" stopOpacity="0" />
        </linearGradient>

        {/* Cyan/Blue gradient for the rising growth bars */}
        <linearGradient id="barGlow" x1="0" y1="100" x2="100" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0284c7" />
          <stop offset="50%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#93c5fd" />
        </linearGradient>

        {/* Metallic shadow filter */}
        <filter id="logoShadow" x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#000000" floodOpacity="0.5" />
        </filter>
      </defs>

      {/* Outer rounded square container with metallic border */}
      <rect
        x="2"
        y="2"
        width="96"
        height="96"
        rx="24"
        fill="url(#stashBg)"
        stroke="#2563eb"
        strokeOpacity="0.3"
        strokeWidth="1.5"
        filter="url(#logoShadow)"
      />

      {/* Subtle top bevel stroke */}
      <rect
        x="3"
        y="3"
        width="94"
        height="94"
        rx="23"
        fill="none"
        stroke="url(#topGlow)"
        strokeWidth="1.5"
      />

      {/* The iconic White 'S' Character Path */}
      <path
        d="M 68 28
           C 60 21, 46 20, 38 27
           C 28 35, 30 49, 44 54
           L 54 58
           C 66 62, 68 73, 58 80
           C 48 87, 34 83, 28 75"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="12"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Growth Chart Bars integrated into the upper pocket of the 'S' */}
      {/* Short Bar */}
      <rect
        x="49"
        y="34"
        width="4"
        height="8"
        rx="2"
        fill="url(#barGlow)"
        transform="rotate(-25 49 34)"
      />
      {/* Medium Bar */}
      <rect
        x="56"
        y="28"
        width="4.5"
        height="13"
        rx="2"
        fill="url(#barGlow)"
        transform="rotate(-25 56 28)"
      />
      {/* Tall Bar / Arrow */}
      <rect
        x="64"
        y="21"
        width="5"
        height="19"
        rx="2.5"
        fill="url(#barGlow)"
        transform="rotate(-25 64 21)"
      />
    </svg>
  );
};
