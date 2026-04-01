'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, RotateCcw, Trophy, Skull, ShoppingBag, Coins } from 'lucide-react';
import GameCanvas from './GameCanvas';
import MobileControls from './MobileControls';
import MobileUIEditor from './MobileUIEditor';
import HUDDesigner from './HUDDesigner';
import { MobileUISettings, DEFAULT_MOBILE_UI_SETTINGS, Character } from '../lib/types';
import { useTranslation } from '../lib/LanguageContext';
import { Language } from '../lib/translations';

export type GameState = 'START' | 'PLAYING' | 'GAMEOVER' | 'WIN';

const INITIAL_CHARACTERS: Character[] = [
  { id: 'neon', name: 'Neon', color: '#00ffff', price: 0, unlocked: true },
  { id: 'ruby', name: 'Ruby', color: '#ef4444', price: 500, unlocked: false },
  { id: 'emerald', name: 'Emerald', color: '#10b981', price: 1000, unlocked: false },
  { id: 'gold', name: 'Gold', color: '#fbbf24', price: 2000, unlocked: false },
];

const PlatformerGame: React.FC = () => {
  const { t, language, setLanguage } = useTranslation();
  const [gameState, setGameState] = useState<GameState>('START');
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [coins, setCoins] = useState(0);
  const [level, setLevel] = useState(1);
  const [showSettings, setShowSettings] = useState(false);
  const [showShop, setShowShop] = useState(false);
  const [showHUDDesigner, setShowHUDDesigner] = useState(false);
  const [mobileUISettings, setMobileUISettings] = useState<MobileUISettings>(DEFAULT_MOBILE_UI_SETTINGS);
  const [characters, setCharacters] = useState<Character[]>(INITIAL_CHARACTERS);
  const [selectedCharacter, setSelectedCharacter] = useState<Character>(INITIAL_CHARACTERS[0]);
  
  // Input state
  const [inputs, setInputs] = useState({
    left: false,
    right: false,
    jump: false
  });

  const startGame = () => {
    setGameState('PLAYING');
    setScore(0);
  };

  const resetGame = () => {
    setGameState('START');
    setScore(0);
    setLevel(1);
  };

  const handleGameOver = (finalScore: number) => {
    setScore(finalScore);
    if (finalScore > highScore) {
      setHighScore(finalScore);
    }
    setGameState('GAMEOVER');
  };

  const handleWin = (finalScore: number) => {
    setScore(finalScore);
    if (finalScore > highScore) {
      setHighScore(finalScore);
    }
    setGameState('WIN');
  };

  const buyCharacter = (char: Character) => {
    if (coins >= char.price) {
      setCoins(prev => prev - char.price);
      setCharacters(prev => prev.map(c => c.id === char.id ? { ...c, unlocked: true } : c));
    }
  };

  const selectCharacter = (char: Character) => {
    if (char.unlocked) {
      setSelectedCharacter(char);
    }
  };

  return (
    <div className="relative w-full h-full max-w-md mx-auto bg-slate-950 overflow-hidden shadow-2xl border-x border-slate-800">
      {/* HUD */}
      <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center z-10 pointer-events-none">
        <div className="flex flex-col">
          <span className="text-[10px] uppercase tracking-widest text-cyan-400 font-mono">{t('score')}</span>
          <span className="text-2xl font-bold text-white font-mono">{score}</span>
        </div>
        <div className="flex gap-2 pointer-events-auto">
          <button 
            onClick={() => setShowShop(true)}
            className="p-2 bg-slate-900/50 border border-slate-800 rounded-lg text-yellow-400 hover:text-yellow-300 transition-colors"
          >
            <ShoppingBag size={16} />
          </button>
          <button 
            onClick={() => setShowSettings(true)}
            className="p-2 bg-slate-900/50 border border-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors"
          >
            <Play size={16} className="rotate-90" />
          </button>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-[10px] uppercase tracking-widest text-pink-500 font-mono">{t('level')}</span>
          <span className="text-2xl font-bold text-white font-mono">{level}</span>
        </div>
      </div>

      {/* Game Canvas */}
      <GameCanvas 
        gameState={gameState} 
        inputs={inputs} 
        onGameOver={handleGameOver}
        onWin={handleWin}
        onScoreUpdate={setScore}
        onLevelUpdate={setLevel}
        onCoinsUpdate={(newCoins) => setCoins(prev => prev + newCoins)}
        selectedCharacter={selectedCharacter}
      />

      {/* Mobile Controls */}
      {gameState === 'PLAYING' && (
        <MobileControls setInputs={setInputs} uiSettings={mobileUISettings} />
      )}

      {/* Overlays */}
      <AnimatePresence>
        {gameState === 'START' && (
          <motion.div 
            key="start"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-20 bg-black/80 flex flex-col items-center justify-center p-8 text-center"
          >
            <motion.h1 
              initial={{ y: -20 }}
              animate={{ y: 0 }}
              className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-b from-cyan-400 to-blue-600 mb-2 italic uppercase tracking-tighter"
            >
              {t('neonLeap')}
            </motion.h1>
            <p className="text-slate-400 text-sm mb-8 max-w-[200px]">
              {t('platformerDescription')}
            </p>
            
            <div className="flex flex-col gap-4 w-full max-w-[240px]">
              <button 
                onClick={startGame}
                className="group relative px-8 py-4 bg-cyan-500 text-black font-bold rounded-full overflow-hidden transition-all hover:scale-105 active:scale-95"
              >
                <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform" />
                <span className="relative flex items-center justify-center gap-2">
                  <Play size={20} fill="currentColor" /> {t('startMission').toUpperCase()}
                </span>
              </button>

              <button 
                onClick={() => setShowShop(true)}
                className="group relative px-8 py-4 bg-slate-800 text-white font-bold rounded-full overflow-hidden transition-all hover:scale-105 active:scale-95 border border-slate-700"
              >
                <span className="relative flex items-center justify-center gap-2">
                  <ShoppingBag size={20} /> {t('shop').toUpperCase()}
                </span>
              </button>
            </div>

            <div className="mt-8 flex items-center gap-2 text-yellow-400 font-mono">
              <Coins size={16} />
              <span>{coins}</span>
            </div>

            {highScore > 0 && (
              <div className="mt-4 text-slate-500 font-mono text-xs uppercase tracking-widest">
                {t('bestRecord')}: {highScore}
              </div>
            )}
          </motion.div>
        )}

        {showShop && (
          <motion.div 
            key="shop"
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 100 }}
            className="absolute inset-0 z-50 bg-slate-900 flex flex-col p-6"
          >
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-3xl font-black text-white uppercase italic tracking-tighter">{t('shop')}</h2>
              <div className="flex items-center gap-2 text-yellow-400 font-mono font-bold bg-slate-800 px-3 py-1 rounded-full">
                <Coins size={16} />
                <span>{coins}</span>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
              <label className="text-[10px] uppercase tracking-[0.2em] text-cyan-500 font-mono font-bold">{t('characters')}</label>
              <div className="grid grid-cols-2 gap-4">
                {characters.map((char) => (
                  <button
                    key={char.id}
                    onClick={() => char.unlocked ? selectCharacter(char) : buyCharacter(char)}
                    className={`relative p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-3 ${
                      selectedCharacter.id === char.id 
                        ? 'border-cyan-400 bg-cyan-400/10' 
                        : char.unlocked 
                          ? 'border-slate-700 bg-slate-800 hover:border-slate-600' 
                          : 'border-slate-800 bg-slate-900/50'
                    }`}
                  >
                    <div 
                      className="w-12 h-12 rounded-lg shadow-lg"
                      style={{ 
                        backgroundColor: char.color,
                        boxShadow: `0 0 20px ${char.color}44`
                      }}
                    />
                    <div className="text-center">
                      <div className="text-sm font-bold text-white">{char.name}</div>
                      {!char.unlocked ? (
                        <div className="flex items-center justify-center gap-1 text-yellow-400 text-xs font-mono mt-1">
                          <Coins size={10} />
                          {char.price}
                        </div>
                      ) : (
                        <div className="text-[10px] text-slate-500 uppercase tracking-widest mt-1">
                          {selectedCharacter.id === char.id ? t('selected') : t('unlocked')}
                        </div>
                      )}
                    </div>
                    {selectedCharacter.id === char.id && (
                      <div className="absolute top-2 right-2 w-2 h-2 bg-cyan-400 rounded-full animate-pulse" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            <button 
              onClick={() => setShowShop(false)}
              className="mt-6 py-4 bg-white text-black font-black rounded-xl shadow-[0_0_20px_rgba(255,255,255,0.2)] hover:scale-[1.02] active:scale-95 transition-all"
            >
              {t('back').toUpperCase()}
            </button>
          </motion.div>
        )}

        {gameState === 'GAMEOVER' && (
          <motion.div 
            key="gameover"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-20 bg-red-950/90 flex flex-col items-center justify-center p-8 text-center"
          >
            <Skull size={64} className="text-red-500 mb-4 animate-pulse" />
            <h2 className="text-4xl font-black text-white mb-2 uppercase italic tracking-tighter">{t('missionFailed')}</h2>
            <div className="text-red-400 font-mono text-xl mb-8">{t('score')}: {score}</div>
            <div className="flex flex-col gap-3 w-full max-w-[200px]">
              <button 
                onClick={startGame}
                className="flex items-center justify-center gap-2 px-8 py-4 bg-white text-black font-bold rounded-full transition-all hover:scale-105 active:scale-95"
              >
                <RotateCcw size={20} /> {t('retry').toUpperCase()}
              </button>
              <button 
                onClick={() => setShowShop(true)}
                className="flex items-center justify-center gap-2 px-8 py-4 bg-slate-800 text-white font-bold rounded-full transition-all hover:scale-105 active:scale-95 border border-slate-700"
              >
                <ShoppingBag size={20} /> {t('shop').toUpperCase()}
              </button>
            </div>
          </motion.div>
        )}

        {gameState === 'WIN' && (
          <motion.div 
            key="win"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-20 bg-cyan-950/90 flex flex-col items-center justify-center p-8 text-center"
          >
            <Trophy size={64} className="text-yellow-400 mb-4" />
            <h2 className="text-4xl font-black text-white mb-2 uppercase italic tracking-tighter">{t('victory')}!</h2>
            <p className="text-cyan-300 mb-8">{t('conquered')}</p>
            <div className="text-white font-mono text-xl mb-8">{t('finalScore')}: {score}</div>
            <div className="flex flex-col gap-3 w-full max-w-[200px]">
              <button 
                onClick={resetGame}
                className="flex items-center justify-center gap-2 px-8 py-4 bg-cyan-400 text-black font-bold rounded-full transition-all hover:scale-105 active:scale-95"
              >
                <RotateCcw size={20} /> {t('menu').toUpperCase()}
              </button>
              <button 
                onClick={() => setShowShop(true)}
                className="flex items-center justify-center gap-2 px-8 py-4 bg-slate-800 text-white font-bold rounded-full transition-all hover:scale-105 active:scale-95 border border-slate-700"
              >
                <ShoppingBag size={20} /> {t('shop').toUpperCase()}
              </button>
            </div>
          </motion.div>
        )}
        {showSettings && (
          <motion.div 
            key="settings"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="absolute inset-0 z-40 bg-slate-900/95 flex flex-col items-center justify-center p-8"
          >
            <div className="w-full max-w-md flex flex-col h-full">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-3xl font-black text-white uppercase italic tracking-tighter">{t('settings')}</h2>
                <button 
                  onClick={() => setShowSettings(false)}
                  className="p-2 text-slate-400 hover:text-white transition-colors"
                >
                  {t('close').toUpperCase()}
                </button>
              </div>

              <div className="flex flex-col gap-8 overflow-y-auto pr-2 custom-scrollbar">
                {/* Language */}
                <div className="flex flex-col gap-3">
                  <label className="text-[10px] uppercase tracking-[0.2em] text-cyan-500 font-mono font-bold">{t('language')}</label>
                  <div className="flex gap-2">
                    {[
                      { code: 'en', label: 'English' },
                      { code: 'pt', label: 'Português' }
                    ].map((lang) => (
                      <button
                        key={lang.code}
                        onClick={() => setLanguage(lang.code as Language)}
                        className={`flex-1 py-3 text-xs font-black rounded-xl border-2 transition-all ${language === lang.code ? 'bg-white text-black border-white shadow-[0_0_15px_rgba(255,255,255,0.3)]' : 'border-slate-800 text-slate-500 hover:border-slate-700'}`}
                      >
                        {lang.label.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] uppercase tracking-[0.2em] text-cyan-500 font-mono font-bold">{t('mobileUICustomization')}</label>
                    <button 
                      onClick={() => setShowHUDDesigner(true)}
                      className="text-[10px] font-black text-white bg-slate-800 px-3 py-1 rounded-full border border-slate-700 hover:bg-slate-700 transition-colors"
                    >
                      {t('customizeLayout' as any).toUpperCase()}
                    </button>
                  </div>
                  <MobileUIEditor 
                    settings={mobileUISettings} 
                    onSettingsChange={setMobileUISettings} 
                    mode="platformer"
                  />
                </div>
              </div>

              <button 
                onClick={() => setShowSettings(false)}
                className="mt-6 py-4 bg-white text-black font-black rounded-xl shadow-[0_0_20px_rgba(255,255,255,0.2)] hover:scale-[1.02] active:scale-95 transition-all"
              >
                {t('saveExit').toUpperCase()}
              </button>
            </div>
          </motion.div>
        )}

        {showHUDDesigner && (
          <HUDDesigner 
            settings={mobileUISettings}
            onSettingsChange={setMobileUISettings}
            onClose={() => setShowHUDDesigner(false)}
            mode="platformer"
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default PlatformerGame;
