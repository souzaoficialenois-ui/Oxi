'use client';

import React from 'react';
import { ChevronLeft, ChevronRight, ArrowUp, Shield, Sword, Zap } from 'lucide-react';
import { MobileUISettings } from '../lib/types';
import Joystick from './Joystick';

interface FighterControlsProps {
  setInputs: React.Dispatch<React.SetStateAction<{ left: boolean; right: boolean; up: boolean; down: boolean; jump: boolean; attack: boolean; block: boolean; dash: boolean }>>;
  uiSettings?: MobileUISettings;
}

const FighterControls: React.FC<FighterControlsProps> = ({ setInputs, uiSettings }) => {
  const handleStart = (key: 'left' | 'right' | 'up' | 'down' | 'jump' | 'attack' | 'block' | 'dash') => {
    setInputs(prev => ({ ...prev, [key]: true }));
  };

  const handleEnd = (key: 'left' | 'right' | 'up' | 'down' | 'jump' | 'attack' | 'block' | 'dash') => {
    setInputs(prev => ({ ...prev, [key]: false }));
  };

  const handleJoystickMove = (x: number, y: number) => {
    setInputs(prev => ({
      ...prev,
      left: x < -0.3,
      right: x > 0.3,
      up: y < -0.3,
      down: y > 0.3,
      jump: y < -0.5
    }));
  };

  const handleJoystickEnd = () => {
    setInputs(prev => ({
      ...prev,
      left: false,
      right: false,
      up: false,
      down: false,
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
          <div className="grid grid-cols-3 gap-1">
            <div />
            <button 
              onMouseDown={() => handleStart('up')}
              onMouseUp={() => handleEnd('up')}
              onMouseLeave={() => handleEnd('up')}
              onTouchStart={(e) => { e.preventDefault(); handleStart('up'); }}
              onTouchEnd={(e) => { e.preventDefault(); handleEnd('up'); }}
              className="w-12 h-12 bg-slate-800/50 backdrop-blur-md border border-slate-700 rounded-lg flex items-center justify-center text-white active:bg-cyan-500 active:text-black transition-colors"
            >
              <ArrowUp size={20} />
            </button>
            <div />
            
            <button 
              onMouseDown={() => handleStart('left')}
              onMouseUp={() => handleEnd('left')}
              onMouseLeave={() => handleEnd('left')}
              onTouchStart={(e) => { e.preventDefault(); handleStart('left'); }}
              onTouchEnd={(e) => { e.preventDefault(); handleEnd('left'); }}
              className="w-12 h-12 bg-slate-800/50 backdrop-blur-md border border-slate-700 rounded-lg flex items-center justify-center text-white active:bg-cyan-500 active:text-black transition-colors"
            >
              <ChevronLeft size={20} />
            </button>
            <button 
              onMouseDown={() => handleStart('down')}
              onMouseUp={() => handleEnd('down')}
              onMouseLeave={() => handleEnd('down')}
              onTouchStart={(e) => { e.preventDefault(); handleStart('down'); }}
              onTouchEnd={(e) => { e.preventDefault(); handleEnd('down'); }}
              className="w-12 h-12 bg-slate-800/50 backdrop-blur-md border border-slate-700 rounded-lg flex items-center justify-center text-white active:bg-cyan-500 active:text-black transition-colors"
            >
              <ArrowUp size={20} className="rotate-180" />
            </button>
            <button 
              onMouseDown={() => handleStart('right')}
              onMouseUp={() => handleEnd('right')}
              onMouseLeave={() => handleEnd('right')}
              onTouchStart={(e) => { e.preventDefault(); handleStart('right'); }}
              onTouchEnd={(e) => { e.preventDefault(); handleEnd('right'); }}
              className="w-12 h-12 bg-slate-800/50 backdrop-blur-md border border-slate-700 rounded-lg flex items-center justify-center text-white active:bg-cyan-500 active:text-black transition-colors"
            >
              <ChevronRight size={20} />
            </button>

            <div />
            <button 
              onMouseDown={() => handleStart('jump')}
              onMouseUp={() => handleEnd('jump')}
              onMouseLeave={() => handleEnd('jump')}
              onTouchStart={(e) => { e.preventDefault(); handleStart('jump'); }}
              onTouchEnd={(e) => { e.preventDefault(); handleEnd('jump'); }}
              className="w-12 h-12 bg-slate-800/50 backdrop-blur-md border border-slate-700 rounded-lg flex items-center justify-center text-white active:bg-cyan-500 active:text-black transition-colors"
            >
              <ArrowUp size={20} />
            </button>
            <div />
          </div>
        )}
      </div>

      {/* Combat Actions */}
      <div className="flex gap-4 pointer-events-auto transition-all duration-200 origin-bottom-right">
        <button 
          onMouseDown={() => handleStart('block')}
          onMouseUp={() => handleEnd('block')}
          onMouseLeave={() => handleEnd('block')}
          onTouchStart={(e) => { e.preventDefault(); handleStart('block'); }}
          onTouchEnd={(e) => { e.preventDefault(); handleEnd('block'); }}
          style={getButtonStyle('block')}
          className="w-16 h-16 bg-slate-800/50 backdrop-blur-md border border-slate-700 rounded-full flex items-center justify-center text-blue-400 active:bg-blue-500 active:text-white transition-all"
        >
          <Shield size={28} />
        </button>
        <button 
          onMouseDown={() => handleStart('dash')}
          onMouseUp={() => handleEnd('dash')}
          onMouseLeave={() => handleEnd('dash')}
          onTouchStart={(e) => { e.preventDefault(); handleStart('dash'); }}
          onTouchEnd={(e) => { e.preventDefault(); handleEnd('dash'); }}
          className="w-16 h-16 bg-slate-800/50 backdrop-blur-md border border-slate-700 rounded-full flex items-center justify-center text-cyan-400 active:bg-cyan-500 active:text-white transition-all"
        >
          <Zap size={28} />
        </button>
        <button 
          onMouseDown={() => handleStart('attack')}
          onMouseUp={() => handleEnd('attack')}
          onMouseLeave={() => handleEnd('attack')}
          onTouchStart={(e) => { e.preventDefault(); handleStart('attack'); }}
          onTouchEnd={(e) => { e.preventDefault(); handleEnd('attack'); }}
          style={getButtonStyle('attack')}
          className="w-20 h-20 bg-pink-500/20 backdrop-blur-md border border-pink-500/50 rounded-full flex items-center justify-center text-pink-500 active:bg-pink-500 active:text-white transition-all shadow-[0_0_20px_rgba(236,72,153,0.3)]"
        >
          <Sword size={32} />
        </button>
      </div>
    </div>
  );
};

export default FighterControls;
