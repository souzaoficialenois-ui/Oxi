'use client';

import React from 'react';
import { ChevronLeft, ChevronRight, ArrowUp } from 'lucide-react';
import { MobileUISettings } from '../lib/types';
import Joystick from './Joystick';

interface MobileControlsProps {
  setInputs: React.Dispatch<React.SetStateAction<{ left: boolean; right: boolean; jump: boolean }>>;
  uiSettings?: MobileUISettings;
}

const MobileControls: React.FC<MobileControlsProps> = ({ setInputs, uiSettings }) => {
  const handleStart = (key: 'left' | 'right' | 'jump') => {
    setInputs(prev => ({ ...prev, [key]: true }));
  };

  const handleEnd = (key: 'left' | 'right' | 'jump') => {
    setInputs(prev => ({ ...prev, [key]: false }));
  };

  const handleJoystickMove = (x: number, y: number) => {
    setInputs(prev => ({
      ...prev,
      left: x < -0.3,
      right: x > 0.3,
      jump: y < -0.5 // Upward movement on joystick for jump
    }));
  };

  const handleJoystickEnd = () => {
    setInputs(prev => ({
      ...prev,
      left: false,
      right: false,
      jump: false
    }));
  };

  // Button styles
  const getButtonStyle = (id: keyof MobileUISettings) => {
    if (!uiSettings || typeof uiSettings[id] === 'string') return {};
    const settings = uiSettings[id] as any;
    return {
      transform: `scale(${settings.size}) translate(${settings.x}px, ${-settings.y}px)`,
      opacity: settings.opacity,
    };
  };

  const controlType = uiSettings?.controlType || 'dpad';

  return (
    <div className="absolute bottom-0 left-0 right-0 p-6 flex justify-between items-end z-10 pointer-events-none overflow-hidden h-full">
      {/* Movement Controls */}
      <div className="pointer-events-auto transition-all duration-200 origin-bottom-left">
        {controlType === 'joystick' ? (
          <Joystick 
            onMove={handleJoystickMove}
            onEnd={handleJoystickEnd}
            size={uiSettings?.joystick.size}
            opacity={uiSettings?.joystick.opacity}
            style={getButtonStyle('joystick')}
          />
        ) : (
          <div className="flex gap-4">
            <button 
              onMouseDown={() => handleStart('left')}
              onMouseUp={() => handleEnd('left')}
              onMouseLeave={() => handleEnd('left')}
              onTouchStart={(e) => { e.preventDefault(); handleStart('left'); }}
              onTouchEnd={(e) => { e.preventDefault(); handleEnd('left'); }}
              style={getButtonStyle('left')}
              className="w-16 h-16 bg-slate-800/50 backdrop-blur-md border border-slate-700 rounded-2xl flex items-center justify-center text-white active:bg-cyan-500 active:text-black transition-colors"
            >
              <ChevronLeft size={32} />
            </button>
            <button 
              onMouseDown={() => handleStart('right')}
              onMouseUp={() => handleEnd('right')}
              onMouseLeave={() => handleEnd('right')}
              onTouchStart={(e) => { e.preventDefault(); handleStart('right'); }}
              onTouchEnd={(e) => { e.preventDefault(); handleEnd('right'); }}
              style={getButtonStyle('right')}
              className="w-16 h-16 bg-slate-800/50 backdrop-blur-md border border-slate-700 rounded-2xl flex items-center justify-center text-white active:bg-cyan-500 active:text-black transition-colors"
            >
              <ChevronRight size={32} />
            </button>
          </div>
        )}
      </div>

      {/* Jump Button */}
      <div className="pointer-events-auto transition-all duration-200 origin-bottom-right">
        <button 
          onMouseDown={() => handleStart('jump')}
          onMouseUp={() => handleEnd('jump')}
          onMouseLeave={() => handleEnd('jump')}
          onTouchStart={(e) => { e.preventDefault(); handleStart('jump'); }}
          onTouchEnd={(e) => { e.preventDefault(); handleEnd('jump'); }}
          style={getButtonStyle('jump')}
          className="w-20 h-20 bg-pink-500/20 backdrop-blur-md border border-pink-500/50 rounded-full flex items-center justify-center text-pink-500 active:bg-pink-500 active:text-white transition-all shadow-[0_0_20px_rgba(236,72,153,0.3)]"
        >
          <ArrowUp size={40} />
        </button>
      </div>
    </div>
  );
};

export default MobileControls;
