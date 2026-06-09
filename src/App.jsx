// ============================================================
// SCRAPBOOK ASSET CONFIGURATION
// ============================================================
// Replace these placeholder values with your actual image paths.
// All images should be placed in the /public or /assets folder.
// Backgroundless PNG cutouts work best for the collage effect.
// ============================================================
const SCRAPBOOK_ASSETS = {
  photos: {
    // Cover page collage — use 3 backgroundless PNG cutouts of Adiba
    cover: [
      "/3.jpeg",
      "/4.jpeg",
      "/5.jpeg",
    ],
    // Page 1 — childhood photo
    page1: ["/1.jpeg"],
    // Pages 2-3 — teen/school era photo
    page2_3: ["/2.jpeg"],
    // Pages 4-5 — present/recent photo
    page4_5: ["/6.jpeg"],
  },
  stickers: {
    butterfly: "butterfly_sticker.png",      // decorative butterfly PNG
    coke: "vintage_coke.png",                // vintage Coca-Cola bottle PNG
    dairyMilk: "dairy_milk.png",             // Dairy Milk wrapper PNG
    flower: "pressed_flower.png",            // dried pressed flower PNG
    pushPin: "blue_pushpin.png",             // blue push-pin PNG
  },
};

// ============================================================
// IMPORTS
// ============================================================
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

// ============================================================
// INLINE GLOBAL STYLES (Google Fonts + 3D page-flip CSS)
// ============================================================
const GlobalStyle = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Great+Vibes&family=Dancing+Script:wght@400;600;700&family=Playfair+Display:ital,wght@0,400;0,500;1,400&family=Special+Elite&display=swap');

    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      background: #2a1f14;
      min-height: 100vh;
      overflow-x: hidden;
    }

    /* Linen/wood grain table background */
    .scrapbook-bg {
      background-color: #2a1f14;
      background-image:
        repeating-linear-gradient(
          90deg,
          transparent,
          transparent 2px,
          rgba(255,220,150,0.03) 2px,
          rgba(255,220,150,0.03) 4px
        ),
        repeating-linear-gradient(
          0deg,
          transparent,
          transparent 40px,
          rgba(0,0,0,0.07) 40px,
          rgba(0,0,0,0.07) 41px
        );
    }

    /* 3D Book scene */
    .book-scene {
      perspective: 2200px;
    }

    .book-spread {
      transform-style: preserve-3d;
      position: relative;
    }

    /* Individual page flip wrapper */
    .page-flipper {
      transform-style: preserve-3d;
      transform-origin: left center;
      transition: transform 0.9s cubic-bezier(0.645, 0.045, 0.355, 1.000);
      position: absolute;
      top: 0;
      right: 0;
      width: 50%;
      height: 100%;
    }

    .page-flipper.flipped {
      transform: rotateY(-180deg);
    }

    .page-front, .page-back {
      position: absolute;
      inset: 0;
      backface-visibility: hidden;
      -webkit-backface-visibility: hidden;
    }

    .page-back {
      transform: rotateY(180deg);
    }

    /* Paper texture & deckle edge */
    .paper-page {
      background: #f5e6c8;
      background-image:
        radial-gradient(ellipse at 20% 30%, rgba(139,90,43,0.08) 0%, transparent 60%),
        radial-gradient(ellipse at 80% 70%, rgba(180,130,70,0.1) 0%, transparent 50%),
        url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='400'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='400' height='400' filter='url(%23noise)' opacity='0.04'/%3E%3C/svg%3E");
      box-shadow:
        inset 0 0 40px rgba(139,90,43,0.18),
        inset 0 0 80px rgba(100,60,20,0.10);
    }

    /* Coffee stain effect */
    .coffee-stain::before {
      content: '';
      position: absolute;
      width: 120px;
      height: 90px;
      border-radius: 50%;
      border: 3px solid rgba(139,90,43,0.12);
      background: transparent;
      top: 30px;
      right: 40px;
      box-shadow: 0 0 0 6px rgba(139,90,43,0.05), 0 0 0 12px rgba(139,90,43,0.03);
      pointer-events: none;
      z-index: 0;
    }

    /* Deckle / torn edge on right side of left page */
    .deckle-right::after {
      content: '';
      position: absolute;
      top: 0;
      right: -8px;
      width: 16px;
      height: 100%;
      background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='200' preserveAspectRatio='none'%3E%3Cpath d='M8,0 Q12,5 8,12 Q4,18 9,25 Q14,32 8,40 Q3,47 9,55 Q14,62 8,70 Q3,77 10,85 Q15,92 8,100 Q2,107 9,115 Q14,122 8,130 Q3,137 10,145 Q15,152 8,160 Q3,167 9,175 Q14,182 8,190 Q3,197 8,200' stroke='%23c9a96e' stroke-width='1.5' fill='none' opacity='0.3'/%3E%3C/svg%3E");
      pointer-events: none;
      z-index: 5;
    }

    /* Deckle on left side of right page */
    .deckle-left::before {
      content: '';
      position: absolute;
      top: 0;
      left: -8px;
      width: 16px;
      height: 100%;
      background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='200' preserveAspectRatio='none'%3E%3Cpath d='M8,0 Q4,5 8,12 Q12,18 7,25 Q2,32 8,40 Q13,47 7,55 Q2,62 8,70 Q13,77 6,85 Q1,92 8,100 Q14,107 7,115 Q2,122 8,130 Q13,137 6,145 Q1,152 8,160 Q13,167 7,175 Q2,182 8,190 Q13,197 8,200' stroke='%23c9a96e' stroke-width='1.5' fill='none' opacity='0.3'/%3E%3C/svg%3E");
      pointer-events: none;
      z-index: 5;
    }

    /* Washi tape strips */
    .washi {
      position: absolute;
      height: 22px;
      border-radius: 3px;
      opacity: 0.82;
      pointer-events: none;
    }

    /* Handwriting font */
    .font-cursive { font-family: 'Great Vibes', cursive; }
    .font-dancing { font-family: 'Dancing Script', cursive; }
    .font-playfair { font-family: 'Playfair Display', serif; }
    .font-typewriter { font-family: 'Special Elite', cursive; }

    /* Photo cutout drop-shadow */
    .photo-cutout {
      filter: drop-shadow(4px 6px 8px rgba(0,0,0,0.38)) drop-shadow(-1px -1px 3px rgba(0,0,0,0.15));
    }

    /* Tape strip effect */
    .tape {
      position: absolute;
      height: 24px;
      width: 80px;
      background: rgba(255,230,150,0.55);
      border: 1px solid rgba(200,160,80,0.2);
      pointer-events: none;
      z-index: 10;
    }

    /* Calendar styling */
    .calendar-cell {
      width: 28px;
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: 'Special Elite', cursive;
      font-size: 11px;
      color: #4a3520;
    }

    .calendar-cell.today {
      position: relative;
    }

    .calendar-cell.sunday { color: #8B2020; }

    /* Red circle for birthday */
    .birthday-circle {
      position: absolute;
      width: 28px;
      height: 28px;
      border: 2.5px solid #c0392b;
      border-radius: 50%;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%) rotate(-8deg);
      pointer-events: none;
    }

    /* Doodle margin art */
    .doodle-margin {
      position: absolute;
      pointer-events: none;
      opacity: 0.25;
    }

    /* Floating hearts */
    @keyframes float {
      0%, 100% { transform: translateY(0px) rotate(var(--rot, 0deg)); }
      50% { transform: translateY(-8px) rotate(var(--rot, 0deg)); }
    }

    .float-anim {
      animation: float 4s ease-in-out infinite;
    }

    /* Glitter sparkle */
    @keyframes sparkle {
      0%, 100% { opacity: 0.2; transform: scale(0.8); }
      50% { opacity: 1; transform: scale(1.2); }
    }

    .sparkle { animation: sparkle 2.5s ease-in-out infinite; }

    /* Cover leather texture */
    .cover-leather {
      background-color: #3d2408;
      background-image:
        repeating-linear-gradient(
          45deg,
          transparent,
          transparent 3px,
          rgba(255,200,100,0.04) 3px,
          rgba(255,200,100,0.04) 6px
        ),
        linear-gradient(
          135deg,
          rgba(80,40,10,0.6) 0%,
          rgba(60,30,8,0.3) 40%,
          rgba(80,45,12,0.5) 70%,
          rgba(40,20,5,0.7) 100%
        );
      box-shadow:
        inset 0 0 60px rgba(0,0,0,0.4),
        inset 0 0 120px rgba(0,0,0,0.2),
        0 20px 60px rgba(0,0,0,0.5),
        0 4px 20px rgba(0,0,0,0.3);
    }

    /* Navigation arrow buttons */
    .nav-arrow {
      background: rgba(255,215,120,0.15);
      border: 1.5px solid rgba(255,215,120,0.35);
      backdrop-filter: blur(4px);
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .nav-arrow:hover {
      background: rgba(255,215,120,0.3);
      border-color: rgba(255,215,120,0.6);
      transform: scale(1.08);
    }

    /* Ribbon bookmark */
    .ribbon {
      position: absolute;
      width: 18px;
      background: linear-gradient(to bottom, #8B2020, #6B1515);
      top: 0;
      right: 60px;
      border-radius: 0 0 50% 50%;
      z-index: 20;
    }

    /* Scrollbar */
    ::-webkit-scrollbar { width: 6px; }
    ::-webkit-scrollbar-track { background: rgba(0,0,0,0.2); }
    ::-webkit-scrollbar-thumb { background: rgba(180,130,70,0.5); border-radius: 3px; }

    /* Mobile single-page mode */
    @media (max-width: 767px) {
      .book-spread { width: 100% !important; }
      .page-flipper { width: 100% !important; }
    }

    /* Page transition hint */
    .page-hint {
      animation: sparkle 3s ease-in-out infinite;
    }
  `}</style>
);

// ============================================================
// DECORATIVE COMPONENTS
// ============================================================

// SVG Butterfly sticker
const ButterflySVG = ({ size = 60, style = {}, className = "" }) => (
  <svg width={size} height={size * 0.75} viewBox="0 0 80 60" fill="none" xmlns="http://www.w3.org/2000/svg"
    style={style} className={className}>
    <ellipse cx="20" cy="25" rx="18" ry="12" fill="#d4a0c8" opacity="0.85" transform="rotate(-15 20 25)"/>
    <ellipse cx="18" cy="38" rx="14" ry="9" fill="#b87bb0" opacity="0.75" transform="rotate(-10 18 38)"/>
    <ellipse cx="60" cy="25" rx="18" ry="12" fill="#d4a0c8" opacity="0.85" transform="rotate(15 60 25)"/>
    <ellipse cx="62" cy="38" rx="14" ry="9" fill="#b87bb0" opacity="0.75" transform="rotate(10 62 38)"/>
    <path d="M40 15 Q41 28 40 45 Q39 28 40 15" stroke="#6B4C5E" strokeWidth="2" fill="none"/>
    <path d="M38 17 Q34 14 30 16" stroke="#6B4C5E" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
    <path d="M42 17 Q46 14 50 16" stroke="#6B4C5E" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
    <circle cx="40" cy="28" r="3" fill="#6B4C5E" opacity="0.6"/>
    {[0,1,2,3].map(i => (
      <circle key={i} cx={22 + i * 3} cy={24 + i * 2} r="1.5" fill="rgba(255,255,255,0.4)"/>
    ))}
  </svg>
);

// SVG Pressed flower
const PressedFlowerSVG = ({ size = 50, style = {} }) => (
  <svg width={size} height={size} viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg" style={style}>
    {[0,45,90,135,180,225,270,315].map((angle, i) => (
      <ellipse key={i} cx="30" cy="30" rx="8" ry="14" fill={i % 2 === 0 ? "#d4b896" : "#c8a878"}
        opacity="0.7" transform={`rotate(${angle} 30 30) translate(0 -10)`}/>
    ))}
    <circle cx="30" cy="30" r="8" fill="#e8c87a" opacity="0.9"/>
    <circle cx="30" cy="30" r="5" fill="#d4a855" opacity="0.95"/>
  </svg>
);

// SVG Coca-Cola bottle (vintage style)
const CokeSVG = ({ height = 80, style = {} }) => (
  <svg width={height * 0.45} height={height} viewBox="0 0 40 90" fill="none" xmlns="http://www.w3.org/2000/svg" style={style}>
    <rect x="14" y="2" width="12" height="8" rx="2" fill="#2d2d2d"/>
    <rect x="16" y="8" width="8" height="5" rx="1" fill="#3a3a3a"/>
    <path d="M12 13 Q8 20 8 35 Q8 55 10 65 Q12 75 20 78 Q28 75 30 65 Q32 55 32 35 Q32 20 28 13 Z"
      fill="#c8102e"/>
    <path d="M14 13 Q10 20 10 35 Q10 55 12 65 Q14 73 20 76"
      stroke="rgba(255,255,255,0.2)" strokeWidth="2" fill="none"/>
    <path d="M8 38 Q6 38 6 40 Q6 42 8 42" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" fill="none"/>
    <text x="20" y="48" textAnchor="middle" fill="white" fontSize="5" fontFamily="serif"
      fontWeight="bold" letterSpacing="0.5">Coca</text>
    <text x="20" y="55" textAnchor="middle" fill="white" fontSize="5" fontFamily="serif"
      fontWeight="bold" letterSpacing="0.5">Cola</text>
    <path d="M10 70 Q12 80 20 82 Q28 80 30 70" fill="#a00c24"/>
  </svg>
);

// SVG Dairy Milk wrapper
const DairyMilkSVG = ({ width = 70, style = {} }) => (
  <svg width={width} height={width * 0.55} viewBox="0 0 80 44" fill="none" xmlns="http://www.w3.org/2000/svg" style={style}>
    <rect width="80" height="44" rx="4" fill="#6B0AC9"/>
    <rect x="4" y="4" width="72" height="36" rx="3" fill="#7B1ED4"/>
    <rect x="2" y="2" width="76" height="8" rx="2" fill="#5A08A8"/>
    <text x="40" y="13" textAnchor="middle" fill="white" fontSize="6" fontFamily="serif" fontWeight="bold">Cadbury</text>
    <text x="40" y="28" textAnchor="middle" fill="#FFD700" fontSize="9" fontFamily="serif" fontWeight="bold"
      letterSpacing="0.5">Dairy Milk</text>
    <path d="M8 34 L72 34" stroke="rgba(255,215,0,0.4)" strokeWidth="0.5"/>
    <text x="40" y="40" textAnchor="middle" fill="rgba(255,255,255,0.6)" fontSize="4">CHOCOLATE</text>
  </svg>
);

// SVG Push Pin
const PushPinSVG = ({ size = 24, style = {} }) => (
  <svg width={size} height={size * 1.5} viewBox="0 0 24 36" fill="none" xmlns="http://www.w3.org/2000/svg" style={style}>
    <circle cx="12" cy="10" r="10" fill="#1a6bb5"/>
    <circle cx="12" cy="10" r="6" fill="#2980d4" opacity="0.8"/>
    <circle cx="9" cy="7" r="2.5" fill="rgba(255,255,255,0.35)"/>
    <path d="M12 20 L12 36" stroke="#555" strokeWidth="2" strokeLinecap="round"/>
  </svg>
);

// SVG Sparkle stars
const SparklesSVG = ({ x = 0, y = 0, size = 12, color = "#d4a855" }) => (
  <g transform={`translate(${x},${y})`}>
    <line x1={-size} y1="0" x2={size} y2="0" stroke={color} strokeWidth="1.5"/>
    <line x1="0" y1={-size} x2="0" y2={size} stroke={color} strokeWidth="1.5"/>
    <line x1={-size*0.7} y1={-size*0.7} x2={size*0.7} y2={size*0.7} stroke={color} strokeWidth="1"/>
    <line x1={size*0.7} y1={-size*0.7} x2={-size*0.7} y2={size*0.7} stroke={color} strokeWidth="1"/>
  </g>
);

// SVG Doodle elements for margins
const DoodlesSVG = ({ className = "", style = {} }) => (
  <svg viewBox="0 0 120 400" fill="none" xmlns="http://www.w3.org/2000/svg"
    className={className} style={style}>
    {/* Little stars */}
    <SparklesSVG x={20} y={30} size={8} color="#8B5A2B"/>
    <SparklesSVG x={90} y={80} size={6} color="#8B5A2B"/>
    <SparklesSVG x={15} y={160} size={7} color="#8B5A2B"/>
    <SparklesSVG x={100} y={220} size={9} color="#8B5A2B"/>
    <SparklesSVG x={25} y={310} size={6} color="#8B5A2B"/>
    {/* Little hearts */}
    <path d="M60 55 C60 53 58 50 55 52 C52 54 52 58 55 61 L60 66 L65 61 C68 58 68 54 65 52 C62 50 60 53 60 55Z"
      fill="#c8826a" opacity="0.5"/>
    <path d="M30 130 C30 128.5 28.5 126 26 127.5 C23.5 129 23.5 132 26 134.5 L30 138.5 L34 134.5 C36.5 132 36.5 129 34 127.5 C31.5 126 30 128.5 30 130Z"
      fill="#c8826a" opacity="0.45"/>
    <path d="M80 280 C80 278 78 275 75 277 C72 279 72 283 75 286 L80 291 L85 286 C88 283 88 279 85 277 C82 275 80 278 80 280Z"
      fill="#c8826a" opacity="0.5"/>
    {/* Little swirls */}
    <path d="M70 110 Q75 105 80 110 Q85 115 80 120 Q75 125 70 120 Q65 115 68 110"
      stroke="#8B5A2B" strokeWidth="1.2" fill="none" opacity="0.5"/>
    <path d="M25 200 Q30 195 35 200 Q40 205 35 210 Q30 215 25 210 Q20 205 23 200"
      stroke="#8B5A2B" strokeWidth="1.2" fill="none" opacity="0.5"/>
    {/* Dots trail */}
    {[0,1,2,3,4].map(i => (
      <circle key={i} cx={50 + i * 4} cy={350 + i * 5} r="2" fill="#8B5A2B" opacity={0.3 + i*0.06}/>
    ))}
    {/* Tiny flowers */}
    <circle cx="95" cy="165" r="4" fill="#d4a0c8" opacity="0.5"/>
    {[0,72,144,216,288].map((a, i) => (
      <ellipse key={i} cx={95} cy={165} rx="2.5" ry="5"
        fill="#d4a0c8" opacity="0.4"
        transform={`rotate(${a} 95 165) translate(0 -5)`}/>
    ))}
    {/* Wavy underline */}
    <path d="M10 340 Q20 336 30 340 Q40 344 50 340 Q60 336 70 340 Q80 344 90 340"
      stroke="#8B5A2B" strokeWidth="1.5" fill="none" opacity="0.35"/>
  </svg>
);

// ============================================================
// MINI CALENDAR COMPONENT
// ============================================================
const JuneCalendar = () => {
  const days = ["Su","Mo","Tu","We","Th","Fr","Sa"];
  // June 2004: starts on Tuesday (index 2)
  const startDay = 2;
  const totalDays = 30;
  const cells = [];

  for (let i = 0; i < startDay; i++) cells.push(null);
  for (let d = 1; d <= totalDays; d++) cells.push(d);

  return (
    <div className="relative" style={{
      background: "rgba(255,255,255,0.55)",
      border: "1px solid rgba(139,90,43,0.3)",
      borderRadius: "6px",
      padding: "10px",
      width: "220px",
      boxShadow: "2px 3px 12px rgba(100,60,20,0.18)"
    }}>
      {/* Calendar header */}
      <div className="text-center mb-1" style={{
        fontFamily: "'Special Elite', cursive",
        fontSize: "13px",
        color: "#3d2008",
        letterSpacing: "2px",
        borderBottom: "1.5px solid rgba(139,90,43,0.3)",
        paddingBottom: "5px",
        fontWeight: "600"
      }}>
        JUNE 2004
      </div>

      {/* Day headers */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "1px", marginBottom: "3px" }}>
        {days.map((d, i) => (
          <div key={d} className="calendar-cell" style={{
            fontSize: "9px",
            fontWeight: "700",
            color: i === 0 ? "#8B2020" : "#6B4C2A",
            opacity: 0.8,
            justifyContent: "center",
            display: "flex"
          }}>{d}</div>
        ))}
      </div>

      {/* Date grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "1px" }}>
        {cells.map((d, i) => (
          <div key={i} className={`calendar-cell ${d === 9 ? "today" : ""} ${(i % 7 === 0) ? "sunday" : ""}`}
            style={{ fontSize: "10px", justifyContent: "center", display: "flex", position: "relative" }}>
            {d || ""}
            {d === 9 && (
              <>
                <div className="birthday-circle" />
                {/* Push pin */}
                <div style={{ position: "absolute", top: "-16px", left: "50%", transform: "translateX(-50%)", zIndex: 10 }}>
                  <PushPinSVG size={14}/>
                </div>
              </>
            )}
          </div>
        ))}
      </div>

      {/* Washi tape strip across top */}
      <div style={{
        position: "absolute",
        top: "-8px",
        left: "30px",
        width: "100px",
        height: "16px",
        background: "rgba(255,160,100,0.45)",
        borderRadius: "2px",
        transform: "rotate(-2deg)",
        border: "1px solid rgba(200,120,60,0.2)",
        zIndex: 5
      }}/>
    </div>
  );
};

// ============================================================
// UPDATED PHOTO COMPONENT (Handles both real images and placeholders)
// ============================================================
const PhotoPlaceholder = ({ src, label, width = 140, height = 160, tilt = 0, style = {} }) => (
  <div className="photo-cutout" style={{
    width, height,
    background: "linear-gradient(135deg, #e8d5b7 0%, #d4bc95 100%)",
    border: "2px solid rgba(139,90,43,0.25)",
    borderRadius: "4px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    transform: `rotate(${tilt}deg)`,
    position: "relative",
    overflow: "hidden",
    ...style
  }}>
    {/* If a source is provided, render the image */}
    {src ? (
      <img 
        src={src} 
        alt={label} 
        style={{ 
          width: "100%", 
          height: "calc(100% - 32px)", // Leaves room for the text strip
          objectFit: "cover", 
          position: "absolute", 
          top: 0 
        }} 
      />
    ) : (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" style={{ opacity: 0.3, marginBottom: "8px" }}>
        <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"
          stroke="#8B5A2B" strokeWidth="1.5" fill="none"/>
        <circle cx="12" cy="13" r="4" stroke="#8B5A2B" strokeWidth="1.5" fill="none"/>
      </svg>
    )}

    {/* Polaroid-style bottom strip */}
    <div style={{
      position: "absolute",
      bottom: 0,
      left: 0,
      right: 0,
      height: "32px",
      background: "rgba(255,255,255,0.7)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center"
    }}>
      <span style={{
        fontFamily: "'Special Elite', cursive",
        fontSize: "9px",
        color: "#4a3520",
        opacity: 0.7
      }}>{label}</span>
    </div>
  </div>
);

// ============================================================
// COVER PAGE
// ============================================================
const CoverPage = () => (
  <div className="cover-leather" style={{
    width: "100%",
    height: "100%",
    position: "relative",
    overflow: "hidden",
    borderRadius: "4px 2px 2px 4px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center"
  }}>
    {/* Gold corner ornaments */}
    {[
      { top: 12, left: 12 }, { top: 12, right: 12 },
      { bottom: 12, left: 12 }, { bottom: 12, right: 12 }
    ].map((pos, i) => (
      <div key={i} style={{
        position: "absolute",
        ...pos,
        width: 30,
        height: 30,
        border: "2px solid rgba(212,175,85,0.6)",
        borderRadius: "2px",
        opacity: 0.7
      }}>
        <div style={{
          position: "absolute",
          top: 2, left: 2, right: 2, bottom: 2,
          border: "1px solid rgba(212,175,85,0.4)"
        }}/>
      </div>
    ))}

    {/* Gold border inset */}
    <div style={{
      position: "absolute",
      inset: 16,
      border: "1.5px solid rgba(212,175,85,0.25)",
      borderRadius: "2px",
      pointerEvents: "none"
    }}/>

    {/* Decorative ribbon bookmark */}
    <div className="ribbon" style={{ height: 80, position: "absolute", right: 50 }}/>

    {/* Pressed flowers top */}
    <PressedFlowerSVG size={45} style={{ position: "absolute", top: 30, left: 30, transform: "rotate(-20deg)", opacity: 0.6 }}/>
    <PressedFlowerSVG size={35} style={{ position: "absolute", top: 45, left: 65, transform: "rotate(15deg)", opacity: 0.5 }}/>

    {/* Photo collage */}
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <PhotoPlaceholder 
        src={SCRAPBOOK_ASSETS.photos.cover[0]} 
        label="add photo here"
        width={130} height={150} tilt={-8}
        style={{ position: "absolute", top: 55, left: 18, zIndex: 2 }}/>
      
      <PhotoPlaceholder 
        src={SCRAPBOOK_ASSETS.photos.cover[1]} 
        label="add photo here"
        width={120} height={140} tilt={5}
        style={{ position: "absolute", top: 40, right: 15, zIndex: 3 }}/>
      
      <PhotoPlaceholder 
        src={SCRAPBOOK_ASSETS.photos.cover[2]} 
        label="add photo here"
        width={125} height={130} tilt={-3}
        style={{ position: "absolute", bottom: 70, left: "50%", transform: "translateX(-50%) rotate(-3deg)", zIndex: 2 }}/>
    </div>

    {/* Washi tape on photos */}
    <div style={{
      position: "absolute", top: 60, left: 30, width: 55, height: 14,
      background: "rgba(200,160,100,0.45)", borderRadius: "2px", transform: "rotate(-5deg)", zIndex: 8
    }}/>
    <div style={{
      position: "absolute", top: 48, right: 22, width: 55, height: 14,
      background: "rgba(180,140,200,0.4)", borderRadius: "2px", transform: "rotate(4deg)", zIndex: 8
    }}/>

    {/* Butterfly stickers */}
    <ButterflySVG size={48} style={{ position: "absolute", bottom: 145, right: 25, transform: "rotate(-15deg)", opacity: 0.85, zIndex: 4 }}/>
    <ButterflySVG size={32} style={{ position: "absolute", top: 68, right: 80, transform: "rotate(20deg) scaleX(-1)", opacity: 0.7, zIndex: 5 }}/>

    {/* Central title area */}
    <div style={{
      position: "relative",
      zIndex: 10,
      textAlign: "center",
      background: "rgba(0,0,0,0.25)",
      borderRadius: "8px",
      padding: "16px 24px",
      backdropFilter: "blur(2px)",
      border: "1px solid rgba(212,175,85,0.2)",
      marginTop: "auto",
      marginBottom: "32px",
      maxWidth: "75%"
    }}>
      <div style={{
        fontFamily: "'Great Vibes', cursive",
        fontSize: "clamp(22px, 4vw, 36px)",
        color: "#FFD700",
        lineHeight: 1.2,
        textShadow: "2px 2px 8px rgba(0,0,0,0.6), 0 0 20px rgba(212,175,85,0.3)",
        letterSpacing: "1px"
      }}>
        Happy 22nd Birthday,
      </div>
      <div style={{
        fontFamily: "'Great Vibes', cursive",
        fontSize: "clamp(28px, 5vw, 48px)",
        color: "#FFD700",
        lineHeight: 1.1,
        textShadow: "2px 2px 12px rgba(0,0,0,0.7), 0 0 30px rgba(212,175,85,0.4)",
        marginTop: "2px"
      }}>
        Adiba ✨
      </div>
      <div style={{
        fontFamily: "'Dancing Script', cursive",
        fontSize: "clamp(11px, 2vw, 15px)",
        color: "rgba(255,220,150,0.75)",
        marginTop: "8px",
        letterSpacing: "2px"
      }}>
        ~ a letter just for you ~
      </div>
    </div>

    {/* Small sparkle stars scattered */}
    <svg width="100%" height="100%" viewBox="0 0 300 500" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 1 }}>
      {[[30,80],[260,120],[15,300],[280,260],[150,480],[70,450],[230,400]].map(([x,y],i) => (
        <g key={i} className="sparkle" style={{ animationDelay: `${i * 0.4}s` }}>
          <SparklesSVG x={x} y={y} size={6} color="rgba(212,175,85,0.6)"/>
        </g>
      ))}
    </svg>

    {/* Bottom decorative flowers */}
    <div style={{ position: "absolute", bottom: 14, left: 0, right: 0, display: "flex", justifyContent: "center", gap: "8px", zIndex: 6 }}>
      {[0,1,2,3,4].map(i => (
        <PressedFlowerSVG key={i} size={22} style={{ transform: `rotate(${i * 20 - 40}deg)`, opacity: 0.55 }}/>
      ))}
    </div>
  </div>
);

// ============================================================
// PAGE 1 — LEFT: June 2004 calendar + childhood theme
// ============================================================
const Page1Left = () => (
  <div className="paper-page deckle-right coffee-stain" style={{
    width: "100%",
    height: "100%",
    position: "relative",
    padding: "clamp(16px, 3%, 28px)",
    overflow: "hidden"
  }}>
    {/* Washi tape top */}
    <div style={{
      position: "absolute", top: "-6px", left: "60px", width: "90px", height: "18px",
      background: "rgba(255,190,120,0.5)", borderRadius: "2px", transform: "rotate(1deg)", zIndex: 5
    }}/>

    {/* Page number */}
    <div style={{
      fontFamily: "'Special Elite', cursive",
      fontSize: "10px",
      color: "rgba(139,90,43,0.5)",
      textAlign: "right",
      marginBottom: "8px"
    }}>01</div>

    {/* Section title */}
    <div style={{
      fontFamily: "'Dancing Script', cursive",
      fontSize: "clamp(16px, 3vw, 22px)",
      color: "#5C3317",
      marginBottom: "14px",
      textAlign: "center"
    }}>
      The Day It All Began...
    </div>

    {/* Calendar + photo layout */}
    <div style={{ display: "flex", gap: "12px", alignItems: "flex-start", flexWrap: "wrap" }}>
      <JuneCalendar/>

      {/* Photo placeholder */}
      <div style={{ flex: 1, minWidth: "100px" }}>
        <PhotoPlaceholder src={SCRAPBOOK_ASSETS.photos.page1[0]} label="little Adiba 🌸" width={120} height={138} tilt={4}/>
        {/* Tape on photo */}
        <div style={{
          marginTop: "-8px",
          marginLeft: "40px",
          width: "50px",
          height: "12px",
          background: "rgba(180,220,180,0.5)",
          borderRadius: "2px",
          transform: "rotate(-3deg)"
        }}/>
      </div>
    </div>

    {/* Little note below calendar */}
    <div style={{
      fontFamily: "'Dancing Script', cursive",
      fontSize: "clamp(10px, 2vw, 13px)",
      color: "#6B4C2A",
      marginTop: "14px",
      marginLeft: "4px",
      lineHeight: "1.6",
      fontStyle: "italic"
    }}>
      "9th June 2004 —<br/>the world got<br/>a little brighter ✨"
    </div>

    {/* Dairy Milk sticker */}
    <div style={{ position: "absolute", bottom: 50, left: 18 }} className="float-anim" style={{
      '--rot': '-8deg',
      position: "absolute",
      bottom: 52,
      left: 16,
      transform: "rotate(-8deg)"
    }}>
      <DairyMilkSVG width={65}/>
    </div>

    {/* Coke bottle sticker */}
    <div style={{
      position: "absolute",
      bottom: 36,
      right: 22,
      transform: "rotate(6deg)"
    }}>
      <CokeSVG height={72}/>
    </div>

    {/* Butterfly small */}
    <ButterflySVG size={36} style={{
      position: "absolute",
      top: 90,
      right: 12,
      transform: "rotate(10deg)",
      opacity: 0.7
    }}/>

    {/* Small handwritten note */}
    <div style={{
      position: "absolute",
      bottom: 16,
      left: 0,
      right: 0,
      textAlign: "center",
      fontFamily: "'Special Elite', cursive",
      fontSize: "9px",
      color: "rgba(139,90,43,0.45)",
      letterSpacing: "1px"
    }}>
      ✦ srinagar, kashmir ✦
    </div>

    {/* Doodle stars */}
    <svg width="40" height="40" viewBox="0 0 40 40" style={{ position: "absolute", top: 140, right: 8, opacity: 0.35 }}>
      <SparklesSVG x={12} y={12} size={8} color="#8B5A2B"/>
      <SparklesSVG x={28} y={28} size={5} color="#8B5A2B"/>
    </svg>
  </div>
);

// ============================================================
// PAGES 2 & 3 — The Nostalgia & Growth Letter
// ============================================================
const Pages2_3_Left = () => (
  <div className="paper-page deckle-right" style={{
    width: "100%", height: "100%",
    position: "relative",
    padding: "clamp(14px, 3%, 24px)",
    overflow: "hidden"
  }}>
    {/* Washi tape */}
    <div style={{
      position: "absolute", top: "-5px", left: "45%", width: "70px", height: "16px",
      background: "rgba(200,170,220,0.5)", borderRadius: "2px", transform: "rotate(-2deg)"
    }}/>

    <div style={{
      fontFamily: "'Special Elite', cursive",
      fontSize: "10px",
      color: "rgba(139,90,43,0.5)",
      textAlign: "right",
      marginBottom: "6px"
    }}>02</div>

    <div style={{
      fontFamily: "'Dancing Script', cursive",
      fontSize: "clamp(16px, 3vw, 21px)",
      color: "#5C3317",
      marginBottom: "12px",
      textAlign: "center"
    }}>
      Remember the little girl... 💛
    </div>

    {/* Photo with tape */}
    <div style={{ float: "right", margin: "0 0 10px 12px", position: "relative" }}>
      <PhotoPlaceholder src={SCRAPBOOK_ASSETS.photos.page2_3[0]} label="school days 🎒" width={105} height={115} tilt={-5}/>
      <div style={{
        position: "absolute", top: "-7px", left: "20px",
        width: "55px", height: "13px",
        background: "rgba(255,200,100,0.45)", borderRadius: "2px",
        transform: "rotate(2deg)"
      }}/>
    </div>

    {/* Letter text */}
    <div style={{
      fontFamily: "'Special Elite', cursive",
      fontSize: "clamp(9.5px, 1.6vw, 12px)",
      color: "#3d2410",
      lineHeight: "1.75",
      letterSpacing: "0.3px"
    }}>
      <p style={{ marginBottom: "10px" }}>
        It has been long enough since I wrote to you and as I begin to write it, I cannot help but
        remember the little girl sitting quietly in the corner of the class, crying over the smallest
        scratch <span style={{ fontFamily: "'Dancing Script', cursive", fontSize: "clamp(10px,1.8vw,13px)", color: "#7a4020" }}>
        (before you think it was silent weeping — naah you're wrong, little Adiba would blubber and
        cry her eyes out if someone scratched her hijab)</span>.
      </p>
      <p style={{ marginBottom: "10px" }}>
        I don't know if you remember how you used to share food aggressively and hide your dry lunch
        in the most unpredictable places — and obviously I was the only one who knew about your food
        hideouts. 🙈
      </p>
      <p style={{ marginBottom: "10px" }}>
        <span style={{ fontFamily: "'Dancing Script', cursive", fontSize: "clamp(11px,1.9vw,14px)", color: "#5C3317" }}>
          Cut to —
        </span> my tiny little thing suddenly turned into a beautiful young lady.
      </p>
    </div>

    {/* Pressed flower bottom left */}
    <PressedFlowerSVG size={35} style={{
      position: "absolute", bottom: 20, left: 14,
      transform: "rotate(-25deg)", opacity: 0.55
    }}/>

    {/* Small butterfly */}
    <ButterflySVG size={30} style={{
      position: "absolute", bottom: 28, right: 20,
      transform: "rotate(15deg)", opacity: 0.65
    }}/>
  </div>
);

const Pages2_3_Right = () => (
  <div className="paper-page deckle-left" style={{
    width: "100%", height: "100%",
    position: "relative",
    padding: "clamp(14px, 3%, 24px)",
    overflow: "hidden"
  }}>
    <div style={{
      fontFamily: "'Special Elite', cursive",
      fontSize: "10px",
      color: "rgba(139,90,43,0.5)",
      textAlign: "left",
      marginBottom: "6px"
    }}>03</div>

    {/* Letter continues */}
    <div style={{
      fontFamily: "'Special Elite', cursive",
      fontSize: "clamp(9.5px, 1.6vw, 12px)",
      color: "#3d2410",
      lineHeight: "1.75",
      letterSpacing: "0.3px"
    }}>
      <p style={{ marginBottom: "9px" }}>
        Agh, I could swear it was just yesterday when we pressured Maleeha to give us her 20 rupees,
        you danced in the back seat of the bus on <em>"laila mai laila"</em>, we did to Fatima what we did 😭,
        did cringe lovey dovey stuff <span style={{ fontFamily: "'Dancing Script'", fontSize: "11px" }}>(iykyk)</span>,
        laughed over weird lectures in Jameela Ma'am's class, ate food in Arabic class risking our lives,
        gossiped in ijtimas and literally bunked NAMAZ 😭.
      </p>

      <p style={{ marginBottom: "9px" }}>
        I feel like it was just two days back when I was so possessive of you that I'd cry my eyes out,
        seeing you walking with or talking to someone else. 💔
      </p>

      <p style={{ marginBottom: "9px" }}>
        But then you've grown up. I have grown up. You talk big stuff now. Your dramatic and heroic
        conversations may still be dramatic — but your stories have strong opinions now. Your conversations
        show moral and spiritual upgradation and your behavior reflects immense self-control.
      </p>

      <p style={{ marginBottom: "9px", color: "#5C3317", fontStyle: "italic" }}>
        Between possessiveness taking a turn into protectiveness, pressuring Maleeha to give 20 rupees
        into having a strong sense of justice — and bunking namaz into actually offering all the prayers
        on time — we grew up somewhere, and I guess it wasn't just in 2 days.
      </p>

      <p>
        I remember how emotional yet loud and bold your teen version was. You were the teenager who
        actually <em>teened</em>. I have always looked at your teen self in absolute awe. I would still sit
        down and listen to your dramatic and emotionally charged stories. 🫂
      </p>
    </div>

    {/* Washi tape corner detail */}
    <div style={{
      position: "absolute", top: "35%", right: "-5px", width: "16px", height: "60px",
      background: "rgba(255,190,120,0.45)", borderRadius: "2px",
      transform: "rotate(90deg) translateX(-22px)"
    }}/>

    {/* Coke sticker tucked in corner */}
    <div style={{ position: "absolute", bottom: 30, right: 18, transform: "rotate(-5deg)", opacity: 0.8 }}>
      <CokeSVG height={58}/>
    </div>

    {/* Mini hearts doodle */}
    <svg width="30" height="50" viewBox="0 0 30 50" style={{
      position: "absolute", bottom: 80, left: 14, opacity: 0.35
    }}>
      {[0,1,2].map(i => (
        <path key={i} d={`M10 ${10+i*15} C10 ${8+i*15} 8 ${5+i*15} 5 ${7+i*15} C2 ${9+i*15} 2 ${13+i*15} 5 ${16+i*15} L10 ${21+i*15} L15 ${16+i*15} C18 ${13+i*15} 18 ${9+i*15} 15 ${7+i*15} C12 ${5+i*15} 10 ${8+i*15} 10 ${10+i*15}Z`}
          fill="#c8826a" opacity="0.6"/>
      ))}
    </svg>
  </div>
);

// ============================================================
// PAGES 4 & 5 — The Tribute & Blessings
// ============================================================
const Pages4_5_Left = () => (
  <div className="paper-page deckle-right" style={{
    width: "100%", height: "100%",
    position: "relative",
    padding: "clamp(14px, 3%, 24px)",
    overflow: "hidden"
  }}>
    {/* Doodle margin art */}
    <DoodlesSVG className="doodle-margin" style={{
      position: "absolute",
      left: 0,
      top: 0,
      width: "28px",
      height: "100%",
      opacity: 0.3
    }}/>

    <div style={{
      fontFamily: "'Special Elite', cursive",
      fontSize: "10px",
      color: "rgba(139,90,43,0.5)",
      textAlign: "right",
      marginBottom: "6px"
    }}>04</div>

    <div style={{
      fontFamily: "'Dancing Script', cursive",
      fontSize: "clamp(16px, 3vw, 20px)",
      color: "#5C3317",
      marginBottom: "12px",
      textAlign: "center"
    }}>
      One thing about Adiba... 🌸
    </div>

    {/* Photo with tape */}
    <div style={{ float: "right", margin: "0 0 8px 10px", position: "relative" }}>
      <PhotoPlaceholder src={SCRAPBOOK_ASSETS.photos.page4_5[0]} label="the real one 💫" width={100} height={110} tilt={3}/>
      <div style={{
        position: "absolute", top: "-6px", right: "15px",
        width: "50px", height: "13px",
        background: "rgba(170,200,220,0.45)", borderRadius: "2px",
        transform: "rotate(-3deg)"
      }}/>
    </div>

    <div style={{
      fontFamily: "'Special Elite', cursive",
      fontSize: "clamp(9.5px, 1.6vw, 12px)",
      color: "#3d2410",
      lineHeight: "1.75",
      letterSpacing: "0.3px",
      paddingLeft: "24px"
    }}>
      <p style={{ marginBottom: "9px" }}>
        One thing about Adiba is that she says exactly what she thinks of you. So if she tells you
        something you didn't like — then yes, that's what she's thinking of you. Or probably she's
        not thinking of you at all. You have got to figure it all on your own.
      </p>
      <p style={{ marginBottom: "9px" }}>
        Adiba is kinder than she thinks she is, and would show up anytime you need her. She is
        multi-talented — girl can talk to you while literally studying and probably doodling at the
        same time, and she'd do all of it with utmost perfection.
      </p>
      <p style={{ marginBottom: "9px" }}>
        Talk of Adiba and the first energy to cross your soul would be a radiant, magnetic aura.
        She has an absolute flair for grabbing anyone's attention in the most unique way, effortlessly. ✨
      </p>
    </div>

    {/* Dairy Milk bottom */}
    <div style={{ position: "absolute", bottom: 24, right: 16, transform: "rotate(5deg)", opacity: 0.85 }}>
      <DairyMilkSVG width={60}/>
    </div>
  </div>
);

const Pages4_5_Right = () => (
  <div className="paper-page deckle-left" style={{
    width: "100%", height: "100%",
    position: "relative",
    padding: "clamp(14px, 3%, 24px)",
    overflow: "hidden"
  }}>
    {/* Right margin doodles */}
    <DoodlesSVG className="doodle-margin" style={{
      position: "absolute",
      right: 0,
      top: 0,
      width: "28px",
      height: "100%",
      opacity: 0.28,
      transform: "scaleX(-1)"
    }}/>

    <div style={{
      fontFamily: "'Special Elite', cursive",
      fontSize: "10px",
      color: "rgba(139,90,43,0.5)",
      textAlign: "left",
      marginBottom: "6px"
    }}>05</div>

    <div style={{
      fontFamily: "'Special Elite', cursive",
      fontSize: "clamp(9.5px, 1.6vw, 12px)",
      color: "#3d2410",
      lineHeight: "1.75",
      letterSpacing: "0.3px",
      paddingRight: "24px"
    }}>
      <p style={{ marginBottom: "9px" }}>
        I am so proud of you for whatever you've accomplished before turning 22, and as much as I love
        your 22-year-old self — I'd still love to go back and see you turn 15 again with a Dairy Milk
        chocolate in my hand, loads of love and affection, save CocaCola for you after the weddings,
        and laugh with you until our laughter echoed through the school's lobby. 🥹
      </p>

      <p style={{ marginBottom: "9px", color: "#5C3317", fontStyle: "italic" }}>
        7, 8, 9, 10 years — we used to say proudly? Well it's <strong>17</strong> now, and I know I'm going to lose
        this count someday because ain't no way am I ever going to let go of you. I may have turned
        less expressive now but my attachment to you can never lessen.
      </p>

      <div style={{
        background: "rgba(139,90,43,0.07)",
        border: "1px solid rgba(139,90,43,0.2)",
        borderRadius: "6px",
        padding: "10px 12px",
        marginBottom: "10px"
      }}>
        <div style={{
          fontFamily: "'Dancing Script', cursive",
          fontSize: "clamp(11px, 2vw, 14px)",
          color: "#6B2E1A",
          lineHeight: "1.8"
        }}>
          May you always be the drama queen you are. 👑<br/>
          May grief never touch you the way it did before.<br/>
          May I never have to see you sobbing over anyone or anything.<br/>
          And may the Talking Tom in you never shut up. 💛
        </div>
      </div>

      <p style={{ textAlign: "center" }}>
        <span style={{
          fontFamily: "'Great Vibes', cursive",
          fontSize: "clamp(18px, 3.5vw, 28px)",
          color: "#8B2020",
          display: "block",
          marginBottom: "4px"
        }}>
          Happy Birthday again,
        </span>
        <span style={{
          fontFamily: "'Great Vibes', cursive",
          fontSize: "clamp(20px, 4vw, 32px)",
          color: "#8B2020"
        }}>
          and I love you so much 🫂
        </span>
      </p>
    </div>

    {/* Butterfly cluster bottom */}
    <div style={{ position: "absolute", bottom: 18, left: 20, display: "flex", gap: "6px" }}>
      <ButterflySVG size={30} style={{ transform: "rotate(-10deg)", opacity: 0.7 }}/>
      <ButterflySVG size={24} style={{ transform: "rotate(15deg) scaleX(-1)", opacity: 0.65 }}/>
      <PressedFlowerSVG size={28} style={{ transform: "rotate(5deg)", opacity: 0.6 }}/>
    </div>

    {/* Sparkle stars */}
    <svg width="60" height="60" viewBox="0 0 60 60" style={{ position: "absolute", bottom: 60, right: 16, opacity: 0.4 }}>
      <SparklesSVG x={15} y={15} size={9} color="#8B5A2B"/>
      <SparklesSVG x={40} y={38} size={6} color="#8B5A2B"/>
    </svg>
  </div>
);

// ============================================================
// BACK COVER (last page)
// ============================================================
const BackCoverPage = () => (
  <div className="cover-leather" style={{
    width: "100%", height: "100%",
    position: "relative",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: "2px 4px 4px 2px"
  }}>
    <div style={{ textAlign: "center", zIndex: 5, position: "relative" }}>
      <div style={{
        fontFamily: "'Great Vibes', cursive",
        fontSize: "clamp(20px, 3.5vw, 30px)",
        color: "rgba(212,175,85,0.7)",
        marginBottom: "16px"
      }}>
        with love, always 🫶
      </div>
      <PressedFlowerSVG size={50} style={{ margin: "0 auto", opacity: 0.55 }}/>
      <div style={{
        fontFamily: "'Dancing Script', cursive",
        fontSize: "clamp(11px, 2vw, 14px)",
        color: "rgba(212,175,85,0.5)",
        marginTop: "16px",
        letterSpacing: "3px"
      }}>
        ✦ june 2026 ✦
      </div>
    </div>

    {/* Gold border */}
    <div style={{
      position: "absolute", inset: 16,
      border: "1.5px solid rgba(212,175,85,0.2)",
      borderRadius: "2px", pointerEvents: "none"
    }}/>
  </div>
);

// ============================================================
// MAIN SCRAPBOOK APPLICATION
// ============================================================
export default function ScrapbookApp() {
  // Pages: 0=cover, 1=page1+2, 2=page3+4, 3=backcover
  // On mobile, each "page" shows one panel
  const [currentSpread, setCurrentSpread] = useState(0);
  const [isFlipping, setIsFlipping] = useState(false);
  const [flipDir, setFlipDir] = useState(null);
  const isMobile = typeof window !== "undefined" && window.innerWidth < 768;

  // Spreads: [leftContent, rightContent]
  const spreads = [
    { left: <CoverPage/>,      right: null,                  isCover: true },
    { left: <Page1Left/>,      right: <Pages2_3_Left/>,      isCover: false },
    { left: <Pages2_3_Right/>, right: <Pages4_5_Left/>,      isCover: false },
    { left: <Pages4_5_Right/>, right: <BackCoverPage/>,      isCover: false },
  ];

  const totalSpreads = spreads.length;

  const flipPage = (dir) => {
    if (isFlipping) return;
    if (dir === "next" && currentSpread >= totalSpreads - 1) return;
    if (dir === "prev" && currentSpread <= 0) return;

    setIsFlipping(true);
    setFlipDir(dir);

    setTimeout(() => {
      setCurrentSpread(prev => dir === "next" ? prev + 1 : prev - 1);
      setIsFlipping(false);
      setFlipDir(null);
    }, 850);
  };

  const spread = spreads[currentSpread];

  const bookVariants = {
    enter: (dir) => ({
      rotateY: dir === "next" ? 15 : -15,
      opacity: 0.85,
      scale: 0.97
    }),
    center: {
      rotateY: 0,
      opacity: 1,
      scale: 1,
      transition: { duration: 0.85, ease: [0.645, 0.045, 0.355, 1.0] }
    },
    exit: (dir) => ({
      rotateY: dir === "next" ? -15 : 15,
      opacity: 0.85,
      scale: 0.97,
      transition: { duration: 0.85, ease: [0.645, 0.045, 0.355, 1.0] }
    })
  };

  return (
    <>
      <GlobalStyle/>
      <div className="scrapbook-bg" style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "clamp(12px, 4vw, 40px)",
        gap: "20px"
      }}>

        {/* Header text */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.7 }}
          style={{
            fontFamily: "'Great Vibes', cursive",
            fontSize: "clamp(20px, 4vw, 32px)",
            color: "rgba(212,175,85,0.65)",
            letterSpacing: "2px",
            textShadow: "1px 1px 8px rgba(0,0,0,0.4)"
          }}
        >
          ✦ a scrapbook made with love ✦
        </motion.div>

        {/* ====== BOOK SCENE ====== */}
        <div className="book-scene" style={{
          width: "100%",
          maxWidth: "860px",
          position: "relative"
        }}>
          {/* Book shadow */}
          <div style={{
            position: "absolute",
            bottom: "-18px",
            left: "10%",
            right: "10%",
            height: "30px",
            background: "radial-gradient(ellipse, rgba(0,0,0,0.45) 0%, transparent 70%)",
            borderRadius: "50%",
            filter: "blur(8px)"
          }}/>

          {/* Book wrapper with spine */}
          <div style={{
            position: "relative",
            borderRadius: "4px",
            boxShadow: "0 20px 60px rgba(0,0,0,0.5), 0 4px 20px rgba(0,0,0,0.3)",
            display: "flex"
          }}>
            {/* Spine */}
            <div style={{
              width: "clamp(8px, 1.5vw, 16px)",
              background: "linear-gradient(to right, #1a0d05, #3d2010, #2a1508)",
              borderRadius: "4px 0 0 4px",
              flexShrink: 0,
              boxShadow: "inset -3px 0 8px rgba(0,0,0,0.5)"
            }}>
              {/* Spine text */}
              <div style={{
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%) rotate(-90deg)",
                fontFamily: "'Dancing Script', cursive",
                fontSize: "clamp(8px, 1.2vw, 11px)",
                color: "rgba(212,175,85,0.5)",
                whiteSpace: "nowrap",
                letterSpacing: "1px"
              }}>
                Happy 22nd, Adiba
              </div>
            </div>

            {/* Pages area */}
            <div style={{ flex: 1, overflow: "hidden", borderRadius: "0 4px 4px 0" }}>
              <AnimatePresence mode="wait" custom={flipDir}>
                <motion.div
                  key={currentSpread}
                  custom={flipDir}
                  variants={bookVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  style={{
                    display: "flex",
                    width: "100%",
                    aspectRatio: "2 / 1.35",
                    minHeight: "320px",
                    maxHeight: "580px"
                  }}
                >
                  {/* LEFT PAGE */}
                  <div style={{
                    flex: 1,
                    position: "relative",
                    overflow: "hidden",
                    borderRight: "1px solid rgba(139,90,43,0.2)"
                  }}>
                    {spread.isCover ? (
                      <div style={{ width: "100%", height: "100%" }}>
                        {spread.left}
                      </div>
                    ) : (
                      <div style={{ width: "100%", height: "100%" }}>
                        {spread.left}
                      </div>
                    )}
                  </div>

                  {/* RIGHT PAGE */}
                  {spread.right && (
                    <div style={{
                      flex: 1,
                      position: "relative",
                      overflow: "hidden"
                    }}>
                      {spread.right}
                    </div>
                  )}

                  {/* If cover, the right side is the back of cover page */}
                  {!spread.right && spread.isCover && (
                    <div style={{
                      flex: 1,
                      background: "#f5e6c8",
                      backgroundImage: "radial-gradient(ellipse at 20% 30%, rgba(139,90,43,0.08) 0%, transparent 60%)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      position: "relative"
                    }}>
                      <div style={{ textAlign: "center", opacity: 0.4 }}>
                        <PressedFlowerSVG size={60}/>
                        <div style={{
                          fontFamily: "'Dancing Script', cursive",
                          fontSize: "13px",
                          color: "#6B4C2A",
                          marginTop: "12px"
                        }}>
                          turn the page...
                        </div>
                      </div>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* ====== NAVIGATION ====== */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.6 }}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "clamp(16px, 4vw, 40px)"
          }}
        >
          {/* Prev button */}
          <motion.button
            className="nav-arrow"
            onClick={() => flipPage("prev")}
            disabled={currentSpread === 0 || isFlipping}
            style={{
              width: "clamp(42px, 6vw, 56px)",
              height: "clamp(42px, 6vw, 56px)",
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              opacity: currentSpread === 0 ? 0.3 : 1,
              cursor: currentSpread === 0 ? "not-allowed" : "pointer"
            }}
            whileHover={currentSpread > 0 ? { scale: 1.1 } : {}}
            whileTap={currentSpread > 0 ? { scale: 0.95 } : {}}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M15 18l-6-6 6-6" stroke="rgba(212,175,85,0.9)" strokeWidth="2"
                strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </motion.button>

          {/* Page indicator */}
          <div style={{
            display: "flex",
            alignItems: "center",
            gap: "8px"
          }}>
            {spreads.map((_, i) => (
              <motion.div
                key={i}
                animate={{
                  width: i === currentSpread ? 24 : 8,
                  background: i === currentSpread ? "rgba(212,175,85,0.9)" : "rgba(212,175,85,0.3)"
                }}
                style={{
                  height: 8,
                  borderRadius: 4,
                  cursor: "pointer"
                }}
                onClick={() => {
                  if (!isFlipping) {
                    setFlipDir(i > currentSpread ? "next" : "prev");
                    setIsFlipping(true);
                    setTimeout(() => {
                      setCurrentSpread(i);
                      setIsFlipping(false);
                      setFlipDir(null);
                    }, 850);
                  }
                }}
              />
            ))}
          </div>

          {/* Next button */}
          <motion.button
            className="nav-arrow"
            onClick={() => flipPage("next")}
            disabled={currentSpread === totalSpreads - 1 || isFlipping}
            style={{
              width: "clamp(42px, 6vw, 56px)",
              height: "clamp(42px, 6vw, 56px)",
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              opacity: currentSpread === totalSpreads - 1 ? 0.3 : 1,
              cursor: currentSpread === totalSpreads - 1 ? "not-allowed" : "pointer"
            }}
            whileHover={currentSpread < totalSpreads - 1 ? { scale: 1.1 } : {}}
            whileTap={currentSpread < totalSpreads - 1 ? { scale: 0.95 } : {}}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M9 18l6-6-6-6" stroke="rgba(212,175,85,0.9)" strokeWidth="2"
                strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </motion.button>
        </motion.div>

        {/* Spread label */}
        <div style={{
          fontFamily: "'Special Elite', cursive",
          fontSize: "11px",
          color: "rgba(212,175,85,0.4)",
          letterSpacing: "2px",
          textAlign: "center"
        }}>
          {currentSpread === 0 && "~ cover ~"}
          {currentSpread === 1 && "~ the beginning • the nostalgia ~"}
          {currentSpread === 2 && "~ growing up together ~"}
          {currentSpread === 3 && "~ tributes & blessings ~"}
        </div>

        {/* Floating butterflies ambient */}
        <div style={{ position: "fixed", inset: 0, pointerEvents: "none", overflow: "hidden", zIndex: 0 }}>
          {[
            { top: "8%", left: "3%", size: 35, delay: 0 },
            { top: "15%", right: "5%", size: 28, delay: 1.2 },
            { bottom: "12%", left: "6%", size: 32, delay: 0.6 },
            { bottom: "20%", right: "4%", size: 25, delay: 2 },
          ].map((b, i) => (
            <div key={i} className="float-anim" style={{
              position: "absolute",
              '--rot': `${i % 2 === 0 ? -12 : 12}deg`,
              animationDelay: `${b.delay}s`,
              opacity: 0.18,
              ...Object.fromEntries(Object.entries(b).filter(([k]) => ['top','bottom','left','right'].includes(k)))
            }}>
              <ButterflySVG size={b.size}/>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}