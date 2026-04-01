'use client';

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MobileUISettings, ControlButtonSettings, DEFAULT_MOBILE_UI_SETTINGS } from '../lib/types';
import { ChevronLeft, ChevronRight, ArrowUp, Maximize, Sun, RotateCcw, Check, Shield, Sword } from 'lucide-react';
import { useTranslation } from '../lib/LanguageContext';

interface HUDDesignerProps {
  settings: MobileUISettings;
  onSettingsChange: (settings: MobileUISettings) => void;
  onClose: () => void;
  mode?: 'fighting' | 'platformer';
}

const HUDDesigner: React.FC<HUDDesignerProps> = ({ settings, onSettingsChange, onClose, mode = 'fighting' }) => {
  const { t } = useTranslation();
  const [activeButton, setActiveButton] = useState<keyof MobileUISettings | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleDrag = (button: keyof MobileUISettings, info: any) => {
    if (!containerRef.current || button === 'controlType') return;
    
    const buttonSettings = settings[button] as ControlButtonSettings;
    onSettingsChange({
      ...settings,
      [button]: {
        ...buttonSettings,
        x: buttonSettings.x + info.delta.x,
        y: buttonSettings.y - info.delta.y,
      }
    });
  };

  const updateValue = (button: keyof MobileUISettings, field: 'size' | 'opacity', value: number) => {
    if (button === 'controlType') return;
    const buttonSettings = settings[button] as ControlButtonSettings;
    onSettingsChange({
      ...settings,
      [button]: {
        ...buttonSettings,
        [field]: value,
      }
    });
  };

  const setControlType = (type: 'dpad' | 'joystick') => {
    onSettingsChange({
      ...settings,
      controlType: type,
    });
  };

  const resetLayout = () => {
    onSettingsChange(DEFAULT_MOBILE_UI_SETTINGS);
  };

  const renderButton = (id: keyof MobileUISettings, icon: React.ReactNode, label: string, isRound: boolean = false) => {
    if (id === 'controlType') return null;
    const buttonSettings = settings[id] as ControlButtonSettings;
    
    return (
      <motion.div
        drag
        dragMomentum={false}
        onDragStart={() => setActiveButton(id)}
        onDrag={(e, info) => handleDrag(id, info)}
        onTap={() => setActiveButton(id)}
        className={`relative p-2 border-2 cursor-move transition-all group ${isRound ? 'rounded-full' : 'rounded-2xl'} ${activeButton === id ? 'border-cyan-500 bg-cyan-500/10 shadow-[0_0_30px_rgba(6,182,212,0.2)]' : 'border-transparent hover:border-slate-700 hover:bg-slate-800/20'}`}
        style={{
          transform: `scale(${buttonSettings.size}) translate(${buttonSettings.x}px, ${-buttonSettings.y}px)`,
          opacity: buttonSettings.opacity,
        }}
      >
        {activeButton === id && (
          <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-[8px] font-mono text-cyan-500 uppercase tracking-widest bg-slate-900 px-2 py-0.5 rounded border border-cyan-500/30 whitespace-nowrap">
            {label}
          </div>
        )}
        <div className={`flex items-center justify-center bg-slate-800/80 backdrop-blur-sm border border-slate-700 shadow-xl ${isRound ? 'w-16 h-16 rounded-full' : 'w-14 h-14 rounded-xl'}`}>
          {icon}
        </div>
      </motion.div>
    );
  };

  return (
    <div className="fixed inset-0 z-[100] bg-slate-950 flex flex-col font-sans">
      {/* Header */}
      <div className="bg-slate-900/80 backdrop-blur-md border-b border-slate-800 p-4 flex justify-between items-center z-10">
        <div className="flex flex-col">
          <h2 className="text-xl font-black text-white uppercase italic tracking-tighter leading-none">HUD DESIGNER</h2>
          <span className="text-[9px] font-mono text-cyan-500 uppercase tracking-widest mt-1">
            {mode === 'fighting' ? t('neonStrike') : t('neonLeap')} • {t('mobileUICustomization')}
          </span>
        </div>

        {/* Control Type Selector in Header */}
        <div className="hidden md:flex bg-slate-800/50 p-1 rounded-lg border border-slate-700 gap-1">
          <button
            onClick={() => setControlType('dpad')}
            className={`px-4 py-1.5 rounded-md text-[9px] font-bold uppercase tracking-widest transition-all ${settings.controlType === 'dpad' ? 'bg-cyan-500 text-black shadow-[0_0_15px_rgba(6,182,212,0.3)]' : 'text-slate-400 hover:text-white'}`}
          >
            {t('dpad' as any)}
          </button>
          <button
            onClick={() => setControlType('joystick')}
            className={`px-4 py-1.5 rounded-md text-[9px] font-bold uppercase tracking-widest transition-all ${settings.controlType === 'joystick' ? 'bg-cyan-500 text-black shadow-[0_0_15px_rgba(6,182,212,0.3)]' : 'text-slate-400 hover:text-white'}`}
          >
            {t('joystick' as any)}
          </button>
        </div>

        <div className="flex gap-3">
          <button 
            onClick={resetLayout}
            className="px-4 py-2 bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-all flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest border border-slate-700"
          >
            <RotateCcw size={14} /> {t('retry')}
          </button>
          <button 
            onClick={onClose}
            className="px-6 py-2 bg-cyan-500 text-black rounded-lg font-black flex items-center gap-2 text-[10px] uppercase tracking-widest shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:scale-105 active:scale-95 transition-all"
          >
            <Check size={14} /> {t('saveExit')}
          </button>
        </div>
      </div>

      {/* Design Area */}
      <div 
        ref={containerRef}
        className="flex-1 relative overflow-hidden bg-slate-950 flex items-center justify-center"
      >
        {/* Grid Background */}
        <div className="absolute inset-0 opacity-10 pointer-events-none" 
             style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
        
        {/* Screen Boundary Simulation */}
        <div className="relative w-full h-full max-w-4xl aspect-video bg-slate-900/30 border-2 border-dashed border-slate-800 rounded-xl overflow-hidden">
          {/* Safe Zone Indicator */}
          <div className="absolute inset-8 border border-cyan-500/10 rounded-lg pointer-events-none flex items-center justify-center">
            <div className="text-[8px] font-mono text-slate-800 uppercase tracking-[1em] rotate-90 md:rotate-0">SAFE ZONE</div>
          </div>

          {/* HUD Elements in Edit Mode */}
          <div className="absolute inset-0 p-12 pointer-events-auto">
            {/* Movement Buttons (Left-ish) */}
            <div className="absolute bottom-12 left-12 flex items-end gap-2">
              {settings.controlType === 'joystick' ? (
                renderButton('joystick', <div className="w-12 h-12 rounded-full border-2 border-cyan-500/50 flex items-center justify-center"><div className="w-6 h-6 rounded-full bg-cyan-500" /></div>, t('joystick' as any), true)
              ) : (
                <>
                  {renderButton('left', <ChevronLeft size={32} />, t('left' as any))}
                  <div className="flex flex-col gap-2">
                    {mode === 'fighting' && renderButton('jump', <ArrowUp size={32} />, t('jump' as any))}
                    {renderButton('right', <ChevronRight size={32} />, t('right' as any))}
                  </div>
                </>
              )}
            </div>

            {/* Action Buttons (Right-ish) */}
            <div className="absolute bottom-12 right-12 flex items-end gap-4">
              {mode === 'fighting' ? (
                <>
                  {renderButton('block', <Shield size={36} />, t('block' as any), true)}
                  {renderButton('attack', <Sword size={40} />, t('attack' as any), true)}
                </>
              ) : (
                renderButton('jump', <ArrowUp size={48} />, t('jump' as any), true)
              )}
            </div>
          </div>

          {/* Instructions Overlay */}
          <div className="absolute top-12 left-1/2 -translate-x-1/2 text-center opacity-30 select-none pointer-events-none">
            <div className="text-sm font-mono text-slate-500 uppercase tracking-[0.5em]">DRAG TO MOVE • TAP TO EDIT</div>
          </div>
        </div>
      </div>

      {/* Controls Panel */}
      <AnimatePresence>
        {activeButton && (
          <motion.div 
            initial={{ y: 200 }}
            animate={{ y: 0 }}
            exit={{ y: 200 }}
            className="bg-slate-900/90 backdrop-blur-xl border-t border-slate-800 p-8 flex flex-col gap-8 shadow-[0_-20px_50px_rgba(0,0,0,0.5)] z-20"
          >
            <div className="flex justify-between items-center max-w-4xl mx-auto w-full">
              <div className="flex items-center gap-4">
                <div className="w-3 h-3 rounded-full animate-pulse bg-cyan-500 shadow-[0_0_10px_#06b6d4]" />
                <h3 className="text-lg font-black text-white uppercase italic tracking-tighter">
                  {t(activeButton as any)}
                </h3>
              </div>
              <button 
                onClick={() => setActiveButton(null)}
                className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-full transition-all"
              >
                <Check size={20} />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 max-w-4xl mx-auto w-full">
              {/* Size Slider */}
              <div className="flex flex-col gap-4">
                <div className="flex justify-between text-[10px] font-mono text-slate-400 uppercase tracking-[0.2em] font-bold">
                  <div className="flex items-center gap-2"><Maximize size={14} /> {t('size')}</div>
                  <span className="text-white bg-slate-800 px-2 py-0.5 rounded">{Math.round((settings[activeButton] as ControlButtonSettings).size * 100)}%</span>
                </div>
                <div className="relative flex items-center">
                  <div className="absolute left-0 right-0 h-1 bg-slate-800 rounded-full" />
                  <input
                    type="range"
                    min="0.5"
                    max="2"
                    step="0.05"
                    value={(settings[activeButton] as ControlButtonSettings).size}
                    onChange={(e) => updateValue(activeButton, 'size', parseFloat(e.target.value))}
                    className="w-full h-6 bg-transparent appearance-none cursor-pointer accent-white relative z-10"
                  />
                </div>
              </div>

              {/* Opacity Slider */}
              <div className="flex flex-col gap-4">
                <div className="flex justify-between text-[10px] font-mono text-slate-400 uppercase tracking-[0.2em] font-bold">
                  <div className="flex items-center gap-2"><Sun size={14} /> {t('opacity')}</div>
                  <span className="text-white bg-slate-800 px-2 py-0.5 rounded">{Math.round((settings[activeButton] as ControlButtonSettings).opacity * 100)}%</span>
                </div>
                <div className="relative flex items-center">
                  <div className="absolute left-0 right-0 h-1 bg-slate-800 rounded-full" />
                  <input
                    type="range"
                    min="0.1"
                    max="1"
                    step="0.05"
                    value={(settings[activeButton] as ControlButtonSettings).opacity}
                    onChange={(e) => updateValue(activeButton, 'opacity', parseFloat(e.target.value))}
                    className="w-full h-6 bg-transparent appearance-none cursor-pointer accent-white relative z-10"
                  />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default HUDDesigner;
