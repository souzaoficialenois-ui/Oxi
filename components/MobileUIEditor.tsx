'use client';

import React from 'react';
import { MobileUISettings, ControlButtonSettings } from '../lib/types';
import { Settings2, Move, Maximize, Sun } from 'lucide-react';
import { useTranslation } from '../lib/LanguageContext';

interface MobileUIEditorProps {
  settings: MobileUISettings;
  onSettingsChange: (settings: MobileUISettings) => void;
  mode?: 'fighting' | 'platformer';
}

const MobileUIEditor: React.FC<MobileUIEditorProps> = ({ settings, onSettingsChange, mode = 'fighting' }) => {
  const { t } = useTranslation();

  const updateButton = (button: keyof MobileUISettings, field: keyof ControlButtonSettings, value: number) => {
    onSettingsChange({
      ...settings,
      [button]: {
        ...(settings[button] as ControlButtonSettings),
        [field]: value,
      },
    });
  };

  const setControlType = (type: 'dpad' | 'joystick') => {
    onSettingsChange({
      ...settings,
      controlType: type,
    });
  };

  const renderButtonEditor = (button: keyof MobileUISettings) => {
    if (button === 'controlType') return null;
    const buttonSettings = settings[button] as ControlButtonSettings;

    return (
      <div key={button} className="flex flex-col gap-4 p-4 bg-slate-800/50 rounded-xl border border-slate-700">
        <div className="flex items-center gap-2 mb-2">
          <Settings2 size={16} className="text-cyan-400" />
          <h3 className="text-xs font-black text-white uppercase tracking-widest">{t(button as any)}</h3>
        </div>

        {/* Size */}
        <div className="flex flex-col gap-1">
          <div className="flex justify-between text-[8px] font-mono text-slate-500 uppercase tracking-widest">
            <div className="flex items-center gap-1"><Maximize size={10} /> {t('size')}</div>
            <span>{Math.round(buttonSettings.size * 100)}%</span>
          </div>
          <input
            type="range"
            min="0.5"
            max="2"
            step="0.1"
            value={buttonSettings.size}
            onChange={(e) => updateButton(button, 'size', parseFloat(e.target.value))}
            className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
          />
        </div>

        {/* Position X */}
        <div className="flex flex-col gap-1">
          <div className="flex justify-between text-[8px] font-mono text-slate-500 uppercase tracking-widest">
            <div className="flex items-center gap-1"><Move size={10} /> {t('offsetX')}</div>
            <span>{Math.round(buttonSettings.x)}px</span>
          </div>
          <input
            type="range"
            min="-200"
            max="200"
            step="1"
            value={buttonSettings.x}
            onChange={(e) => updateButton(button, 'x', parseFloat(e.target.value))}
            className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
          />
        </div>

        {/* Position Y */}
        <div className="flex flex-col gap-1">
          <div className="flex justify-between text-[8px] font-mono text-slate-500 uppercase tracking-widest">
            <div className="flex items-center gap-1"><Move size={10} className="rotate-90" /> {t('offsetY')}</div>
            <span>{Math.round(buttonSettings.y)}px</span>
          </div>
          <input
            type="range"
            min="-200"
            max="200"
            step="1"
            value={buttonSettings.y}
            onChange={(e) => updateButton(button, 'y', parseFloat(e.target.value))}
            className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
          />
        </div>

        {/* Opacity */}
        <div className="flex flex-col gap-1">
          <div className="flex justify-between text-[8px] font-mono text-slate-500 uppercase tracking-widest">
            <div className="flex items-center gap-1"><Sun size={10} /> {t('opacity')}</div>
            <span>{Math.round(buttonSettings.opacity * 100)}%</span>
          </div>
          <input
            type="range"
            min="0.1"
            max="1"
            step="0.05"
            value={buttonSettings.opacity}
            onChange={(e) => updateButton(button, 'opacity', parseFloat(e.target.value))}
            className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
          />
        </div>
      </div>
    );
  };

  const buttons: (keyof MobileUISettings)[] = mode === 'fighting' 
    ? (settings.controlType === 'joystick' ? ['joystick', 'jump', 'attack', 'block'] : ['left', 'right', 'jump', 'attack', 'block'])
    : (settings.controlType === 'joystick' ? ['joystick', 'jump'] : ['left', 'right', 'jump']);

  return (
    <div className="w-full flex flex-col gap-4 overflow-y-auto max-h-[400px] pr-2 custom-scrollbar">
      {/* Control Type Selector */}
      <div className="flex flex-col gap-3 p-4 bg-slate-800/50 rounded-xl border border-slate-700">
        <label className="text-[10px] font-black text-cyan-400 uppercase tracking-widest">{t('controlType' as any)}</label>
        <div className="flex gap-2">
          <button
            onClick={() => setControlType('dpad')}
            className={`flex-1 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all border ${settings.controlType === 'dpad' ? 'bg-cyan-500 text-black border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.3)]' : 'bg-slate-900 text-slate-400 border-slate-700 hover:bg-slate-800'}`}
          >
            {t('dpad' as any)}
          </button>
          <button
            onClick={() => setControlType('joystick')}
            className={`flex-1 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all border ${settings.controlType === 'joystick' ? 'bg-cyan-500 text-black border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.3)]' : 'bg-slate-900 text-slate-400 border-slate-700 hover:bg-slate-800'}`}
          >
            {t('joystick' as any)}
          </button>
        </div>
      </div>

      {buttons.map(renderButtonEditor)}
      
      <div className="p-3 bg-cyan-500/10 border border-cyan-500/20 rounded-lg">
        <p className="text-[9px] text-cyan-400 font-mono leading-relaxed">
          {t('uiEditorNote')}
        </p>
      </div>
    </div>
  );
};


export default MobileUIEditor;
