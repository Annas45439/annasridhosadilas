import React from 'react';

/**
 * Topographic Contour Lines SVG Pattern
 * Renders seamless vector contour elevation lines in dark or light theme.
 */
export default function TopoPattern({ theme = 'dark', className = '', opacity = 1 }) {
  const strokeColor =
    theme === 'dark'
      ? 'rgba(255, 255, 255, 0.07)'
      : 'rgba(15, 23, 42, 0.06)';

  return (
    <div
      className={`absolute inset-0 pointer-events-none select-none overflow-hidden ${className}`}
      style={{ opacity }}
      aria-hidden="true"
    >
      <svg
        className="w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
        width="100%"
        height="100%"
      >
        <defs>
          <pattern
            id={`topo-pattern-${theme}`}
            width="800"
            height="800"
            patternUnits="userSpaceOnUse"
          >
            {/* Contour Group 1 - Central undulating hill */}
            <path
              d="M 400 350 C 450 350, 480 370, 480 400 C 480 430, 440 460, 400 460 C 360 460, 320 430, 320 400 C 320 370, 350 350, 400 350 Z"
              fill="none"
              stroke={strokeColor}
              strokeWidth="1.2"
            />
            <path
              d="M 400 300 C 490 300, 540 340, 540 400 C 540 460, 480 510, 400 510 C 320 510, 260 460, 260 400 C 260 340, 310 300, 400 300 Z"
              fill="none"
              stroke={strokeColor}
              strokeWidth="1.2"
            />
            <path
              d="M 400 240 C 530 240, 610 300, 610 400 C 610 500, 520 570, 400 570 C 280 570, 190 500, 190 400 C 190 300, 270 240, 400 240 Z"
              fill="none"
              stroke={strokeColor}
              strokeWidth="1.2"
            />
            <path
              d="M 400 180 C 580 180, 680 260, 680 400 C 680 540, 570 630, 400 630 C 230 630, 120 540, 120 400 C 120 260, 220 180, 400 180 Z"
              fill="none"
              stroke={strokeColor}
              strokeWidth="1.2"
            />
            <path
              d="M 400 120 C 630 120, 750 220, 750 400 C 750 580, 620 690, 400 690 C 180 690, 50 580, 50 400 C 50 220, 170 120, 400 120 Z"
              fill="none"
              stroke={strokeColor}
              strokeWidth="1.2"
            />

            {/* Contour Group 2 - Top-left elevation ridge */}
            <path
              d="M -50 150 C 50 80, 160 90, 220 160 C 270 220, 240 310, 170 340 C 100 370, 10 330, -40 250 Z"
              fill="none"
              stroke={strokeColor}
              strokeWidth="1.2"
            />
            <path
              d="M -80 100 C 40 10, 190 20, 270 110 C 340 190, 300 310, 210 360 C 120 410, 0 370, -70 270 Z"
              fill="none"
              stroke={strokeColor}
              strokeWidth="1.2"
            />
            <path
              d="M -110 50 C 30 -60, 220 -50, 320 60 C 410 160, 360 310, 250 380 C 140 450, -20 410, -100 290 Z"
              fill="none"
              stroke={strokeColor}
              strokeWidth="1.2"
            />

            {/* Contour Group 3 - Bottom-right valley and ridges */}
            <path
              d="M 650 600 C 720 560, 810 580, 850 650 C 880 720, 840 790, 770 820 C 700 850, 610 820, 580 750 C 550 680, 590 620, 650 600 Z"
              fill="none"
              stroke={strokeColor}
              strokeWidth="1.2"
            />
            <path
              d="M 600 550 C 700 490, 830 520, 890 620 C 940 720, 890 820, 790 870 C 690 920, 560 880, 510 780 C 460 680, 510 590, 600 550 Z"
              fill="none"
              stroke={strokeColor}
              strokeWidth="1.2"
            />
            <path
              d="M 550 500 C 680 430, 850 460, 930 590 C 1000 720, 930 850, 810 920 C 690 990, 520 940, 450 810 C 380 680, 440 560, 550 500 Z"
              fill="none"
              stroke={strokeColor}
              strokeWidth="1.2"
            />

            {/* Contour Group 4 - Meandering flow lines */}
            <path
              d="M -50 650 Q 200 550, 400 750 T 850 650"
              fill="none"
              stroke={strokeColor}
              strokeWidth="1.2"
            />
            <path
              d="M -50 720 Q 200 620, 400 820 T 850 720"
              fill="none"
              stroke={strokeColor}
              strokeWidth="1.2"
            />
            <path
              d="M -50 790 Q 200 690, 400 890 T 850 790"
              fill="none"
              stroke={strokeColor}
              strokeWidth="1.2"
            />
            <path
              d="M -50 50 Q 300 200, 600 -50 T 850 150"
              fill="none"
              stroke={strokeColor}
              strokeWidth="1.2"
            />
            <path
              d="M -50 110 Q 300 260, 600 10 T 850 210"
              fill="none"
              stroke={strokeColor}
              strokeWidth="1.2"
            />
          </pattern>
        </defs>
        <rect
          width="100%"
          height="100%"
          fill={`url(#topo-pattern-${theme})`}
        />
      </svg>
    </div>
  );
}

