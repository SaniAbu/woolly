"use client";
import { useEffect, useState, useRef } from 'react';
import { Box } from "@mantine/core";

interface ScallopBorderProps {
  color: string;
  flip?: boolean;
  height?: number;
  scallopWidth?: number;
}

export function ScallopBorder({ color, flip = false, height = 40, scallopWidth = 250 }: ScallopBorderProps) {
  const [scallopCount, setScallopCount] = useState(10);
  const containerRef = useRef<HTMLDivElement>(null);

  // Calculate number of scallops needed based on container width
  useEffect(() => {
    const updateScallopCount = () => {
      if (containerRef.current) {
        const containerWidth = containerRef.current.offsetWidth;
        const newCount = Math.max(1, Math.floor(containerWidth / (scallopWidth / 3)));
        setScallopCount(newCount);
      }
    };

    updateScallopCount();
    window.addEventListener('resize', updateScallopCount);
    return () => window.removeEventListener('resize', updateScallopCount);
  }, [scallopWidth]);

  const generatePathData = () => {
    let pathData = 'M0,40 ';
    const totalWidth = scallopCount * scallopWidth;
    
    for (let i = 0; i < scallopCount; i++) {
      const x1 = i * scallopWidth + scallopWidth * 0.25;
      const x2 = i * scallopWidth + scallopWidth * 0.75;
      const x3 = (i + 1) * scallopWidth;
      pathData += `C${x1},0 ${x2},0 ${x3},40 `;
    }
    
    pathData += `L${totalWidth},0 L0,0 Z`;
    return pathData;
  };

  const generateStrokePathData = () => {
    let pathData = 'M0,40 ';
    
    for (let i = 0; i < scallopCount; i++) {
      const x1 = i * scallopWidth + scallopWidth * 0.25;
      const x2 = i * scallopWidth + scallopWidth * 0.75;
      const x3 = (i + 1) * scallopWidth;
      pathData += `C${x1},0 ${x2},0 ${x3},40 `;
    }
    
    return pathData;
  };

  return (
    <Box
      ref={containerRef}
      style={{
        position: "absolute",
        bottom: 0,
        left: 0,
        width: "100%",
        overflow: "hidden",
        lineHeight: 0,
        transform: flip ? "rotate(180deg)" : "none",
      }}
    >
      <svg
        viewBox={`0 0 ${scallopCount * scallopWidth} ${height}`}
        preserveAspectRatio="none"
        style={{
          display: "block",
          width: "100%",
          height: `${height}px`,
        }}
      >
        <path
          d={generatePathData()}
          fill={color}
        />
        <path
          d={generateStrokePathData()}
          stroke="black"
          strokeWidth="1"
          fill="none"
        />
      </svg>
    </Box>
  );
}