'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';

interface JoystickProps {
  onMove: (x: number, y: number) => void;
  onEnd: () => void;
  size?: number;
  opacity?: number;
  style?: React.CSSProperties;
}

const Joystick: React.FC<JoystickProps> = ({ 
  onMove, 
  onEnd, 
  size = 1, 
  opacity = 0.8,
  style 
}) => {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const baseSize = 120 * size;
  const stickSize = 60 * size;
  const maxDistance = baseSize / 2;

  const handleTouch = (e: React.TouchEvent | React.MouseEvent) => {
    if (!containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    let clientX, clientY;
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const deltaX = clientX - centerX;
    const deltaY = clientY - centerY;
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
    
    const angle = Math.atan2(deltaY, deltaX);
    const clampedDistance = Math.min(distance, maxDistance);
    
    const x = Math.cos(angle) * clampedDistance;
    const y = Math.sin(angle) * clampedDistance;

    setPosition({ x, y });
    
    // Normalize values between -1 and 1
    onMove(x / maxDistance, y / maxDistance);
  };

  const handleEnd = () => {
    setPosition({ x: 0, y: 0 });
    onEnd();
  };

  return (
    <div 
      ref={containerRef}
      className="relative flex items-center justify-center pointer-events-auto select-none"
      style={{ 
        width: baseSize, 
        height: baseSize,
        opacity,
        ...style
      }}
      onTouchMove={(e) => { e.preventDefault(); handleTouch(e); }}
      onTouchEnd={handleEnd}
      onMouseMove={(e) => { if (e.buttons === 1) handleTouch(e); }}
      onMouseUp={handleEnd}
      onMouseLeave={handleEnd}
    >
      {/* Base */}
      <div 
        className="absolute inset-0 bg-slate-800/30 backdrop-blur-md border-2 border-slate-700/50 rounded-full shadow-inner"
        style={{ width: baseSize, height: baseSize }}
      />
      
      {/* Stick */}
      <motion.div
        className="absolute bg-cyan-500/80 backdrop-blur-sm border-2 border-cyan-400 rounded-full shadow-[0_0_20px_rgba(6,182,212,0.5)] z-10"
        style={{ 
          width: stickSize, 
          height: stickSize,
          x: position.x,
          y: position.y
        }}
        animate={{ x: position.x, y: position.y }}
        transition={{ type: 'spring', damping: 20, stiffness: 300 }}
      >
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-1/3 h-1/3 bg-white/20 rounded-full" />
        </div>
      </motion.div>
    </div>
  );
};

export default Joystick;
