import React from 'react';

interface PrismaticDiamondProps {
  className?: string;
  size?: number;
}

export const PrismaticDiamond: React.FC<PrismaticDiamondProps> = ({ className = "", size = 48 }) => {
  return (
    <div className={`relative ${className}`} style={{ width: size, height: size }}>
      <svg 
        viewBox="0 0 100 100" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
        className="drop-shadow-[0_0_15px_rgba(212,175,55,0.2)]"
      >
        <defs>
          <linearGradient id="goldStroke" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#aa8c2c" />
            <stop offset="40%" stopColor="#f3e5ab" />
            <stop offset="60%" stopColor="#d4af37" />
            <stop offset="100%" stopColor="#8a6e1c" />
          </linearGradient>
          <linearGradient id="goldFill" x1="50" y1="0" x2="50" y2="100">
             <stop offset="0%" stopColor="#d4af37" stopOpacity="0.1" />
             <stop offset="100%" stopColor="#000" stopOpacity="0" />
          </linearGradient>
        </defs>
        
        {/* Hand-drawn style paths - slightly imperfect lines for "Tattoo/Sketch" feel */}
        
        {/* Outer Diamond Shape */}
        <path 
          d="M50 5 L90 50 L50 95 L10 50 Z" 
          stroke="url(#goldStroke)" 
          strokeWidth="1.5" 
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="url(#goldFill)"
        />

        {/* Inner Facets - Prismatic */}
        <path d="M50 5 L50 95" stroke="url(#goldStroke)" strokeWidth="0.5" strokeOpacity="0.6" />
        <path d="M10 50 L90 50" stroke="url(#goldStroke)" strokeWidth="0.5" strokeOpacity="0.6" />
        
        <path d="M50 25 L70 50 L50 75 L30 50 Z" stroke="url(#goldStroke)" strokeWidth="1" strokeOpacity="0.8" />
        
        {/* Decorative Rays */}
        <path d="M50 5 L65 20" stroke="url(#goldStroke)" strokeWidth="0.5" />
        <path d="M90 50 L75 35" stroke="url(#goldStroke)" strokeWidth="0.5" />
        <path d="M50 95 L35 80" stroke="url(#goldStroke)" strokeWidth="0.5" />
        <path d="M10 50 L25 65" stroke="url(#goldStroke)" strokeWidth="0.5" />

      </svg>
    </div>
  );
};