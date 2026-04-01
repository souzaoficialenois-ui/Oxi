'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sword, RotateCcw, Trophy, Skull, Zap, List, X, FlaskConical } from 'lucide-react';
import FighterCanvas from './FighterCanvas';
import FighterControls from './FighterControls';
import MobileUIEditor from './MobileUIEditor';
import HUDDesigner from './HUDDesigner';
import { MobileUISettings, DEFAULT_MOBILE_UI_SETTINGS } from '../lib/types';
import { useTranslation } from '../lib/LanguageContext';
import { Language } from '../lib/translations';
import { Character, CHARACTERS, GameState, Rarity, Move } from '../lib/characters';

export type { GameState, Rarity, Move, Transformation, Character } from '../lib/characters';

const FightingGame: React.FC = () => {
  const { t, language, setLanguage } = useTranslation();
  const [gameState, setGameState] = useState<GameState>('START');
  const [playerHealth, setPlayerHealth] = useState(100);
  const [aiHealth, setAiHealth] = useState(100);
  const [aiStyle, setAiStyle] = useState('Balanced');
  const [combo, setCombo] = useState(0);
  const [transName, setTransName] = useState<string | null>(null);
  const [transColor, setTransColor] = useState<string | null>(null);
  const [aiTransName, setAiTransName] = useState<string | null>(null);
  const [aiTransColor, setAiTransColor] = useState<string | null>(null);
  const [playerTeamSize, setPlayerTeamSize] = useState(1);
  const [opponentTeamSize, setOpponentTeamSize] = useState(1);
  const [selectedPlayerTeam, setSelectedPlayerTeam] = useState<Character[]>([]);
  const [selectedAiTeam, setSelectedAiTeam] = useState<Character[]>([]);
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [currentAiIndex, setCurrentAiIndex] = useState(0);
  const [selectedChar, setSelectedChar] = useState<Character>(CHARACTERS[0]);
  const [opponent, setOpponent] = useState<Character>(CHARACTERS[1]);
  const [showSettings, setShowSettings] = useState(false);
  const [showHUDDesigner, setShowHUDDesigner] = useState(false);
  const [difficulty, setDifficulty] = useState('Normal');
  const [showMoveList, setShowMoveList] = useState(false);
  const [totalWins, setTotalWins] = useState(0);
  const [unlockedChars, setUnlockedChars] = useState<string[]>(['neon', 'ruby', 'volt']);
  const [credits, setCredits] = useState(100);
  const [gachaResult, setGachaResult] = useState<Character | null>(null);
  const [isGachaSpinning, setIsGachaSpinning] = useState(false);
  const [labSelectedChar, setLabSelectedChar] = useState<Character>(CHARACTERS[0]);
  const [newlyUnlockedChar, setNewlyUnlockedChar] = useState<Character | null>(null);
  const [mobileUISettings, setMobileUISettings] = useState<MobileUISettings>(DEFAULT_MOBILE_UI_SETTINGS);
  
  useEffect(() => {
    if (newlyUnlockedChar) {
      const timer = setTimeout(() => {
        setNewlyUnlockedChar(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [newlyUnlockedChar]);

  useEffect(() => {
    if (gameState === 'INTRO') {
      const timer = setTimeout(() => {
        setGameState('PLAYING');
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [gameState]);

  const [inputs, setInputs] = useState({
    left: false,
    right: false,
    up: false,
    down: false,
    jump: false,
    attack: false,
    block: false,
    dash: false
  });

  const startGame = () => {
    setGameState('INTRO');
    setPlayerHealth(100);
    setAiHealth(100);
    setAiStyle('Balanced');
    setTransName(null);
    setTransColor(null);
    setAiTransName(null);
    setAiTransColor(null);
    setCurrentPlayerIndex(0);
    setCurrentAiIndex(0);
    
    // Select random opponent team if not already set
    if (selectedAiTeam.length === 0) {
      const others = CHARACTERS.filter(c => !selectedPlayerTeam.find(p => p.id === c.id));
      const team: Character[] = [];
      for (let i = 0; i < opponentTeamSize; i++) {
        team.push(others[Math.floor(Math.random() * others.length)] || CHARACTERS[0]);
      }
      setSelectedAiTeam(team);
    }
  };

  const handleGameOver = (winner: 'PLAYER' | 'AI') => {
    if (winner === 'PLAYER') {
      const newWins = totalWins + 1;
      setTotalWins(newWins);
      setCredits(prev => prev + 50); // Earn credits for winning
      
      // Unlock logic
      const newUnlocked = [...unlockedChars];
      let unlockedCharId: string | null = null;

      if (newWins >= 3 && !newUnlocked.includes('shadow')) {
        newUnlocked.push('shadow');
        unlockedCharId = 'shadow';
      } else if (difficulty === 'Hard' && !newUnlocked.includes('titan')) {
        newUnlocked.push('titan');
        unlockedCharId = 'titan';
      }

      if (unlockedCharId) {
        setUnlockedChars(newUnlocked);
        const char = CHARACTERS.find(c => c.id === unlockedCharId);
        if (char) setNewlyUnlockedChar(char);
      }
    }
    setGameState(winner === 'PLAYER' ? 'WIN' : 'GAMEOVER');
  };

  const togglePause = useCallback(() => {
    if (gameState === 'PLAYING') setGameState('PAUSED');
    else if (gameState === 'PAUSED') setGameState('PLAYING');
  }, [gameState]);

  useEffect(() => {
    if (gameState !== 'PLAYING') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key.toLowerCase()) {
        case 'arrowleft': case 'a': setInputs(prev => ({ ...prev, left: true })); break;
        case 'arrowright': case 'd': setInputs(prev => ({ ...prev, right: true })); break;
        case 'arrowup': case 'w': setInputs(prev => ({ ...prev, up: true })); break;
        case 'arrowdown': case 's': setInputs(prev => ({ ...prev, down: true })); break;
        case ' ': case 'k': setInputs(prev => ({ ...prev, jump: true })); break;
        case 'j': setInputs(prev => ({ ...prev, attack: true })); break;
        case 'l': setInputs(prev => ({ ...prev, block: true })); break;
        case 'shift': case 'z': setInputs(prev => ({ ...prev, dash: true })); break;
        case 'p': case 'escape': togglePause(); break;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      switch (e.key.toLowerCase()) {
        case 'arrowleft': case 'a': setInputs(prev => ({ ...prev, left: false })); break;
        case 'arrowright': case 'd': setInputs(prev => ({ ...prev, right: false })); break;
        case 'arrowup': case 'w': setInputs(prev => ({ ...prev, up: false })); break;
        case 'arrowdown': case 's': setInputs(prev => ({ ...prev, down: false })); break;
        case ' ': case 'k': setInputs(prev => ({ ...prev, jump: false })); break;
        case 'j': setInputs(prev => ({ ...prev, attack: false })); break;
        case 'l': setInputs(prev => ({ ...prev, block: false })); break;
        case 'shift': case 'z': setInputs(prev => ({ ...prev, dash: false })); break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [gameState, togglePause]);

  const performGacha = () => {
    if (credits < 100 || isGachaSpinning) return;
    
    setCredits(prev => prev - 100);
    setIsGachaSpinning(true);
    
    // Probabilities
    // Normal: 60%, Epic: 25%, Ultra: 10%, Legendary: 5%
    const rand = Math.random() * 100;
    let rarity: Rarity = 'NORMAL';
    
    if (rand < 5) rarity = 'LEGENDARY';
    else if (rand < 15) rarity = 'ULTRA';
    else if (rand < 40) rarity = 'EPIC';
    else rarity = 'NORMAL';
    
    const possibleChars = CHARACTERS.filter(c => c.rarity === rarity);
    const result = possibleChars[Math.floor(Math.random() * possibleChars.length)];
    
    setTimeout(() => {
      setGachaResult(result);
      setIsGachaSpinning(false);
      if (!unlockedChars.includes(result.id)) {
        setUnlockedChars(prev => [...prev, result.id]);
      }
    }, 2000);
  };

  const getRarityLabel = (rarity: Rarity) => {
    switch (rarity) {
      case 'NORMAL': return t('normalRarity');
      case 'EPIC': return t('epicRarity');
      case 'ULTRA': return t('ultraRarity');
      case 'LEGENDARY': return t('legendaryRarity');
      default: return rarity;
    }
  };

  const getRarityColor = (rarity: Rarity) => {
    switch (rarity) {
      case 'NORMAL': return 'text-slate-400';
      case 'EPIC': return 'text-purple-400';
      case 'ULTRA': return 'text-yellow-400';
      case 'LEGENDARY': return 'text-orange-500';
      default: return 'text-white';
    }
  };

  const getCharacterIntroAnim = (id: string) => {
    switch (id) {
      case 'neon':
        return {
          initial: { scale: 0, x: -100, opacity: 0 },
          animate: { scale: [0, 1.2, 1], x: 0, opacity: 1 },
          transition: { duration: 0.6, ease: "backOut" }
        } as any;
      case 'ruby':
        return {
          initial: { x: 300, y: -300, opacity: 0, rotate: 45 },
          animate: { x: 0, y: 0, opacity: 1, rotate: 0 },
          transition: { duration: 0.5, ease: "circOut" }
        } as any;
      case 'volt':
        return {
          initial: { scale: 2, opacity: 0, filter: 'brightness(5)' },
          animate: { scale: 1, opacity: 1, filter: 'brightness(1)' },
          transition: { duration: 0.4, ease: "easeOut" }
        } as any;
      case 'shadow':
        return {
          initial: { opacity: 0, scale: 0.8, filter: 'blur(20px)' },
          animate: { opacity: 1, scale: 1, filter: 'blur(0px)' },
          transition: { duration: 1.2, ease: "easeInOut" }
        } as any;
      case 'titan':
        return {
          initial: { y: -500, opacity: 0 },
          animate: { y: 0, opacity: 1 },
          transition: { type: "spring", damping: 12, stiffness: 100 }
        } as any;
      case 'plasma':
        return {
          initial: { opacity: 0, y: 20 },
          animate: { opacity: 1, y: [20, -10, 0] },
          transition: { duration: 1, repeat: 0 }
        } as any;
      case 'omega':
        return {
          initial: { scale: 0, opacity: 0 },
          animate: { scale: [0, 2, 1], opacity: 1 },
          transition: { duration: 0.8, times: [0, 0.2, 1] }
        } as any;
      default:
        return {
          initial: { scale: 0, opacity: 0 },
          animate: { scale: 1, opacity: 1 },
          transition: { duration: 0.5 }
        } as any;
    }
  };

  return (
    <div className="relative w-full h-full max-w-md mx-auto bg-slate-950 overflow-hidden shadow-2xl border-x border-slate-800">
      {/* HUD */}
      <div className={`absolute top-0 left-0 right-0 p-4 z-10 pointer-events-none transition-opacity ${gameState === 'PLAYING' || gameState === 'PAUSED' ? 'opacity-100' : 'opacity-0'}`}>
        <div className="flex justify-between items-center mb-2">
          <div className="w-1/2 pr-2">
            <div className="flex justify-between text-[10px] uppercase tracking-widest text-cyan-400 font-mono mb-1">
              <span className="flex flex-col">
                <span className="flex items-center gap-1">
                  {(selectedPlayerTeam[currentPlayerIndex] || selectedChar).name}
                  {transName && <span className="text-white opacity-60">({transName})</span>}
                </span>
                <span className="flex gap-1 mt-0.5">
                  {Array.from({ length: playerTeamSize }).map((_, i) => (
                    <div 
                      key={i} 
                      className={`w-2 h-1 rounded-full ${i < currentPlayerIndex ? 'bg-slate-700' : i === currentPlayerIndex ? 'bg-cyan-400 shadow-[0_0_5px_#22d3ee]' : 'bg-slate-500'}`} 
                    />
                  ))}
                </span>
              </span>
              <span>{Math.ceil(playerHealth)}%</span>
            </div>
            <div className="h-2 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
              <motion.div 
                initial={{ width: '100%' }}
                animate={{ width: `${playerHealth}%` }}
                style={{ backgroundColor: transColor || selectedChar.color }}
                className="h-full shadow-[0_0_10px_rgba(255,255,255,0.3)]"
              />
            </div>
          </div>
          <div className="w-1/2 pl-2">
            <div className="flex justify-between text-[10px] uppercase tracking-widest text-pink-500 font-mono mb-1">
              <span>{Math.ceil(aiHealth)}%</span>
              <span className="flex flex-col items-end">
                <span className="flex items-center gap-1">
                  {aiTransName && <span className="text-white opacity-60">({aiTransName})</span>}
                  {(selectedAiTeam[currentAiIndex] || opponent).name}
                </span>
                <span className="flex gap-1 mt-0.5">
                  {Array.from({ length: opponentTeamSize }).map((_, i) => (
                    <div 
                      key={i} 
                      className={`w-2 h-1 rounded-full ${i < currentAiIndex ? 'bg-slate-700' : i === currentAiIndex ? 'bg-pink-500 shadow-[0_0_5px_#ec4899]' : 'bg-slate-500'}`} 
                    />
                  ))}
                </span>
              </span>
            </div>
            <div className="h-2 bg-slate-800 rounded-full overflow-hidden border border-slate-700 flex justify-end">
              <motion.div 
                initial={{ width: '100%' }}
                animate={{ width: `${aiHealth}%` }}
                style={{ backgroundColor: aiTransColor || opponent.color }}
                className="h-full shadow-[0_0_10px_rgba(255,255,255,0.3)]"
              />
            </div>
          </div>
        </div>
        
        <div className="flex justify-between items-center">
          <button 
            onClick={togglePause}
            className="pointer-events-auto px-3 py-1 bg-slate-900/80 border border-slate-700 rounded-full text-[10px] font-mono text-white uppercase tracking-widest hover:bg-slate-800"
          >
            {t('paused')}
          </button>
          <div className="px-3 py-1 bg-slate-900/80 border border-slate-700 rounded-full flex items-center gap-2">
            <Zap size={12} className="text-yellow-400" />
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-tighter">
              AI: <span className="text-white">{t(aiStyle.toLowerCase() as any) || aiStyle}</span>
            </span>
          </div>
        </div>

        {/* Combo Counter */}
        <AnimatePresence>
          {combo > 1 && (
            <motion.div
              initial={{ x: -100, opacity: 0, scale: 0.5 }}
              animate={{ x: 0, opacity: 1, scale: 1 }}
              exit={{ x: -100, opacity: 0, scale: 0.5 }}
              className="mt-4 flex flex-col items-start"
            >
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-black text-white italic tracking-tighter drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">
                  {combo}
                </span>
                <span className="text-xl font-black text-cyan-400 uppercase italic tracking-tighter">
                  Hits!
                </span>
              </div>
              <div className="h-1 bg-slate-800 w-32 rounded-full overflow-hidden mt-1 border border-white/10">
                <motion.div
                  initial={{ width: '100%' }}
                  animate={{ width: '0%' }}
                  transition={{ duration: 1, ease: "linear" }}
                  key={combo}
                  className="h-full bg-cyan-400"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Game Canvas */}
      <div className={gameState === 'PAUSED' ? 'blur-sm grayscale-[0.5] transition-all duration-300' : 'transition-all duration-300'}>
        <FighterCanvas 
          gameState={gameState} 
          inputs={inputs} 
          playerTeam={selectedPlayerTeam}
          aiTeam={selectedAiTeam}
          difficulty={difficulty}
          onHealthChange={(p, a) => {
            setPlayerHealth(p);
            setAiHealth(a);
          }}
          onComboChange={setCombo}
          onTransformation={(name, color) => {
            setTransName(name);
            setTransColor(color);
          }}
          onAiTransformation={(name, color) => {
            setAiTransName(name);
            setAiTransColor(color);
          }}
          onAiStyleChange={setAiStyle}
          onPlayerSwitch={setCurrentPlayerIndex}
          onAiSwitch={setCurrentAiIndex}
          onGameOver={handleGameOver}
        />
      </div>

      {/* Mobile Controls */}
      {gameState === 'PLAYING' && (
        <FighterControls setInputs={setInputs} uiSettings={mobileUISettings} />
      )}

      {/* Overlays */}
      <AnimatePresence>
        {gameState === 'START' && (
          <motion.div 
            key="start"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-20 bg-black/90 flex flex-col items-center justify-center p-8 text-center"
          >
            <div className="relative mb-6">
              <Sword size={80} className="text-cyan-500 rotate-45" />
              <div className="absolute inset-0 bg-cyan-500/20 blur-3xl rounded-full" />
            </div>
            <motion.h1 
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              className="text-5xl font-black text-white mb-2 italic uppercase tracking-tighter"
            >
              {t('neonStrike')}
            </motion.h1>
            <p className="text-slate-400 text-sm mb-8 max-w-[240px]">
              {t('aiDescription')}
            </p>
            <div className="flex flex-col gap-3 w-full max-w-[200px]">
              <div className="flex items-center justify-center gap-2 mb-2 bg-slate-900/50 px-4 py-2 rounded-full border border-slate-800">
                <Zap size={16} className="text-yellow-400" />
                <span className="text-white font-mono font-bold">{credits} CR</span>
              </div>
              <button 
                onClick={() => setGameState('TEAM_SETUP')}
                className="group relative px-12 py-4 bg-white text-black font-black rounded-sm overflow-hidden transition-all hover:scale-105 active:scale-95 skew-x-[-12deg]"
              >
                <span className="relative flex items-center justify-center gap-2 skew-x-[12deg]">
                  {t('enterCombat')}
                </span>
              </button>
              <button 
                onClick={() => setGameState('GACHA')}
                className="px-12 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold rounded-sm transition-all hover:scale-105 skew-x-[-12deg]"
              >
                <span className="block skew-x-[12deg]">{t('gacha').toUpperCase()} (100 CR)</span>
              </button>
              <button 
                onClick={() => setGameState('LABORATORY')}
                className="px-12 py-3 bg-cyan-600 text-white font-bold rounded-sm transition-all hover:scale-105 skew-x-[-12deg]"
              >
                <span className="block skew-x-[12deg]">{t('laboratory').toUpperCase()}</span>
              </button>
              <button 
                onClick={() => setShowSettings(true)}
                className="px-12 py-3 border border-slate-700 text-slate-400 font-bold rounded-sm transition-all hover:bg-slate-900 skew-x-[-12deg]"
              >
                <span className="block skew-x-[12deg]">{t('settings')}</span>
              </button>
            </div>
          </motion.div>
        )}

        {gameState === 'TEAM_SETUP' && (
          <motion.div 
            key="team-setup"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute inset-0 z-20 bg-slate-950 flex flex-col items-center justify-center p-8 text-center"
          >
            <h2 className="text-3xl font-black text-white mb-8 uppercase italic tracking-tighter">{t('teamSetup' as any) || 'Team Setup'}</h2>
            
            <div className="w-full max-w-[300px] flex flex-col gap-8">
              <div className="flex flex-col gap-3">
                <label className="text-[10px] uppercase tracking-[0.2em] text-cyan-500 font-mono font-bold">{t('yourTeamSize' as any) || 'Your Team Size'}</label>
                <div className="flex gap-2">
                  {[1, 2, 3].map(size => (
                    <button
                      key={size}
                      onClick={() => setPlayerTeamSize(size)}
                      className={`flex-1 py-3 text-xl font-black rounded-xl border-2 transition-all ${playerTeamSize === size ? 'bg-cyan-500 text-black border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.5)]' : 'border-slate-800 text-slate-500 hover:border-slate-700'}`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <label className="text-[10px] uppercase tracking-[0.2em] text-pink-500 font-mono font-bold">{t('cpuTeamSize' as any) || 'CPU Team Size'}</label>
                <div className="flex gap-2">
                  {[1, 2, 3].map(size => (
                    <button
                      key={size}
                      onClick={() => setOpponentTeamSize(size)}
                      className={`flex-1 py-3 text-xl font-black rounded-xl border-2 transition-all ${opponentTeamSize === size ? 'bg-pink-500 text-black border-pink-400 shadow-[0_0_15px_rgba(236,72,153,0.5)]' : 'border-slate-800 text-slate-500 hover:border-slate-700'}`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-4 mt-4">
                <button 
                  onClick={() => setGameState('START')}
                  className="flex-1 py-4 border border-slate-700 text-white font-bold rounded-sm skew-x-[-12deg]"
                >
                  <span className="block skew-x-[12deg]">{t('back')}</span>
                </button>
                <button 
                  onClick={() => {
                    setSelectedPlayerTeam([]);
                    setGameState('CHARACTER_SELECT');
                  }}
                  className="flex-1 py-4 bg-white text-black font-black rounded-sm skew-x-[-12deg]"
                >
                  <span className="block skew-x-[12deg]">{t('next' as any) || 'NEXT'}</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {gameState === 'CHARACTER_SELECT' && (
          <motion.div 
            key="char-select"
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -100 }}
            className="absolute inset-0 z-20 bg-slate-950 flex flex-col p-8"
          >
            <h2 className="text-3xl font-black text-white mb-2 uppercase italic tracking-tighter text-center">{t('selectFighter')}</h2>
            <div className="text-center mb-6">
              <span className="text-[10px] uppercase tracking-[0.2em] text-cyan-500 font-mono font-bold">
                {t('selected' as any) || 'SELECTED'}: {selectedPlayerTeam.length} / {playerTeamSize}
              </span>
            </div>
            
            <div className="flex flex-col gap-4 flex-1 overflow-y-auto pr-2 custom-scrollbar mb-6">
              {CHARACTERS.map((char) => {
                const isLocked = !unlockedChars.includes(char.id);
                const isSelected = selectedPlayerTeam.find(p => p.id === char.id);
                
                return (
                  <button
                    key={char.id}
                    disabled={isLocked}
                    onClick={() => {
                      if (isSelected) {
                        setSelectedPlayerTeam(prev => prev.filter(p => p.id !== char.id));
                      } else if (selectedPlayerTeam.length < playerTeamSize) {
                        setSelectedPlayerTeam(prev => [...prev, char]);
                      }
                    }}
                    className={`relative p-4 border-2 transition-all flex items-center justify-between ${isLocked ? 'border-slate-900 bg-slate-950 opacity-50 cursor-not-allowed' : isSelected ? 'border-cyan-500 bg-cyan-500/10' : 'border-slate-800 bg-slate-900/50'}`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-sm flex items-center justify-center" style={{ backgroundColor: isLocked ? '#1e293b' : char.color }}>
                        {isLocked && <Skull size={20} className="text-slate-600" />}
                      </div>
                      <div className="text-left">
                        <div className="flex items-center gap-2">
                          <div className="text-white font-bold uppercase">{isLocked ? '???' : char.name}</div>
                          {!isLocked && (
                            <span className={`text-[8px] font-bold px-1 rounded border ${getRarityColor(char.rarity).replace('text-', 'border-').replace('text-', 'bg-') + '20'}`}>
                              {getRarityLabel(char.rarity).toUpperCase()}
                            </span>
                          )}
                        </div>
                        {isLocked ? (
                          <div className="text-[10px] text-cyan-500 font-mono italic">{t(char.unlockCondition as any) || char.unlockCondition}</div>
                        ) : (
                          <div className="text-[10px] text-slate-500 font-mono">SPD: {char.speed} | DMG: {char.damage}</div>
                        )}
                      </div>
                    </div>
                    {!isLocked && isSelected && <Zap size={16} className="text-cyan-400" />}
                    {isLocked && <div className="text-[8px] font-mono text-slate-700 uppercase tracking-widest">{t('locked' as any)}</div>}
                  </button>
                );
              })}
            </div>
            <div className="mt-auto flex gap-4">
              <button 
                onClick={() => setGameState('TEAM_SETUP')}
                className="flex-1 py-4 border border-slate-700 text-white font-bold rounded-sm skew-x-[-12deg]"
              >
                <span className="block skew-x-[12deg]">{t('back')}</span>
              </button>
              <button 
                disabled={selectedPlayerTeam.length < playerTeamSize}
                onClick={startGame}
                className={`flex-1 py-4 font-black rounded-sm skew-x-[-12deg] transition-all ${selectedPlayerTeam.length === playerTeamSize ? 'bg-cyan-500 text-black hover:scale-105' : 'bg-slate-800 text-slate-600 cursor-not-allowed'}`}
              >
                <span className="block skew-x-[12deg]">{t('fight').toUpperCase()}</span>
              </button>
            </div>
          </motion.div>
        )}

        {gameState === 'PAUSED' && (
          <motion.div 
            key="paused"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-30 bg-slate-950/60 backdrop-blur-md flex flex-col items-center justify-center p-8"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="w-full max-w-[320px] flex flex-col items-center"
            >
              <div className="mb-8 text-center">
                <div className="text-[10px] font-mono text-cyan-500 uppercase tracking-[0.3em] mb-2">{t('systemInterrupted')}</div>
                <h2 className="text-6xl font-black text-white uppercase italic tracking-tighter leading-none mb-2">{t('paused')}</h2>
                <div className="h-1 w-24 bg-cyan-500 mx-auto rounded-full shadow-[0_0_15px_#06b6d4]" />
              </div>

              {/* Status Dashboard */}
              <div className="w-full bg-slate-900/90 border-2 border-slate-800 rounded-2xl p-5 mb-8 backdrop-blur-2xl shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-2">
                  <Zap size={12} className="text-slate-700" />
                </div>
                
                <div className="flex items-center gap-4 mb-6">
                  <div className="relative">
                    <div className="w-14 h-14 rounded-xl shadow-inner flex items-center justify-center relative z-10 overflow-hidden" style={{ backgroundColor: selectedChar.color + '15', border: `2px solid ${selectedChar.color}` }}>
                      <Sword size={28} style={{ color: selectedChar.color }} className="drop-shadow-[0_0_8px_currentColor]" />
                    </div>
                    <div className="absolute -inset-1 blur-lg opacity-30" style={{ backgroundColor: selectedChar.color }} />
                  </div>
                  <div className="text-left">
                    <div className="text-[9px] font-mono text-slate-500 uppercase tracking-widest mb-0.5">{t('combatantProfile')}</div>
                    <div className="text-xl font-black text-white uppercase italic tracking-tight">{selectedChar.name}</div>
                    <div className="flex gap-1 mt-1">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <div key={i} className={`h-1 w-3 rounded-full ${i <= (selectedChar.speed / 2) ? 'bg-cyan-500' : 'bg-slate-800'}`} />
                      ))}
                    </div>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800/80 group transition-colors hover:border-cyan-500/30">
                    <div className="text-[8px] font-mono text-slate-500 uppercase tracking-widest mb-1.5">{t('aiDifficulty')}</div>
                    <div className="flex items-center gap-2">
                      <div className={`w-1.5 h-1.5 rounded-full ${difficulty === 'Hard' ? 'bg-red-500 shadow-[0_0_5px_#ef4444]' : difficulty === 'Normal' ? 'bg-yellow-500 shadow-[0_0_5px_#eab308]' : 'bg-green-500 shadow-[0_0_5px_#22c55e]'}`} />
                      <div className="text-sm font-black text-white uppercase tracking-tight">{t(difficulty.toLowerCase() as any) || difficulty}</div>
                    </div>
                  </div>
                  <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800/80 group transition-colors hover:border-pink-500/30">
                    <div className="text-[8px] font-mono text-slate-500 uppercase tracking-widest mb-1.5">{t('aiBehavior')}</div>
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-pink-500 shadow-[0_0_5px_#ec4899]" />
                      <div className="text-sm font-black text-white uppercase tracking-tight">{t(aiStyle.toLowerCase().replace(' ', '-') as any) || aiStyle}</div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-slate-800/50 flex justify-between items-center">
                  <div className="text-[8px] font-mono text-slate-600 uppercase tracking-widest">{t('neuralSync')}</div>
                  <div className="flex gap-1">
                    <div className="w-1 h-1 rounded-full bg-cyan-500 animate-pulse" />
                    <div className="w-1 h-1 rounded-full bg-cyan-500 animate-pulse delay-75" />
                    <div className="w-1 h-1 rounded-full bg-cyan-500 animate-pulse delay-150" />
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-3 w-full">
                <button 
                  onClick={() => setGameState('PLAYING')}
                  className="group relative py-4 bg-white text-black font-black rounded-xl overflow-hidden transition-all hover:scale-[1.02] active:scale-95 shadow-[0_0_20px_rgba(255,255,255,0.2)]"
                >
                  <span className="relative flex items-center justify-center gap-3">
                    <Sword size={20} />
                    {t('resumeCombat')}
                  </span>
                </button>
                
                <div className="grid grid-cols-2 gap-3">
                  <button 
                    onClick={() => setShowMoveList(true)}
                    className="py-3 bg-slate-900 border border-slate-700 text-cyan-400 font-bold rounded-xl transition-all hover:bg-slate-800 hover:text-cyan-300 flex items-center justify-center gap-2"
                  >
                    <List size={14} />
                    {t('moveList')}
                  </button>

                  <button 
                    onClick={() => setShowSettings(true)}
                    className="py-3 bg-slate-900 border border-slate-700 text-slate-300 font-bold rounded-xl transition-all hover:bg-slate-800 hover:text-white flex items-center justify-center gap-2"
                  >
                    {t('settings')}
                  </button>
                </div>

                <button 
                  onClick={() => {
                    setGameState('START');
                    setSelectedPlayerTeam([]);
                    setSelectedAiTeam([]);
                  }}
                  className="py-3 bg-slate-900 border border-red-900/30 text-red-500/70 font-bold rounded-xl transition-all hover:bg-red-950/20 hover:text-red-500 flex items-center justify-center gap-2"
                >
                  <RotateCcw size={14} />
                  {t('quit')}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {showMoveList && (
          <motion.div 
            key="movelist"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="absolute inset-0 z-50 bg-slate-950/95 flex flex-col items-center justify-center p-8"
          >
            <div className="w-full max-w-md flex flex-col h-full">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-3xl font-black text-white uppercase italic tracking-tighter">{t('moveList')}</h2>
                  <div className="text-[10px] font-mono text-cyan-500 uppercase tracking-widest">{selectedChar.name}</div>
                </div>
                <button 
                  onClick={() => setShowMoveList(false)}
                  className="p-2 text-slate-400 hover:text-white transition-colors"
                >
                  {t('close').toUpperCase()}
                </button>
              </div>

              <div className="flex flex-col gap-4 overflow-y-auto pr-2 custom-scrollbar flex-1">
                {/* Universal Moves */}
                <div className="mb-2">
                  <div className="text-[8px] font-mono text-cyan-500 uppercase tracking-[0.2em] mb-3">{t('universalMoves' as any) || 'Universal Moves'}</div>
                  <div className="bg-cyan-500/5 border border-cyan-500/20 p-4 rounded-xl">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-cyan-400 font-bold uppercase tracking-tight">{t('comboBreaker')}</h3>
                      <div className="px-2 py-0.5 bg-cyan-500/20 border border-cyan-500/40 rounded text-[9px] font-mono text-cyan-300 uppercase">
                        {t('block')} + {t('jump')}
                      </div>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed italic">
                      {t('breakerDescription')}
                    </p>
                  </div>

                  <div className="bg-yellow-500/5 border border-yellow-500/20 p-4 rounded-xl mt-3">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-yellow-400 font-bold uppercase tracking-tight">{t('dash' as any) || 'Dash'}</h3>
                      <div className="px-2 py-0.5 bg-yellow-500/20 border border-yellow-500/40 rounded text-[9px] font-mono text-yellow-300 uppercase">
                        {t('dash' as any) || 'Dash'} Button
                      </div>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed italic">
                      {t('dashDescription' as any) || 'Quickly move towards the opponent. Consumes 15 Ki.'}
                    </p>
                  </div>
                </div>

                <div className="h-px bg-slate-800 my-2" />
                
                <div className="text-[8px] font-mono text-slate-500 uppercase tracking-[0.2em] mb-1">{t('characterSpecific' as any) || 'Character Specific'}</div>
                {selectedChar.moves.map((move, idx) => (
                  <div key={idx} className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-white font-bold uppercase tracking-tight">{move.name}</h3>
                      <div className="px-2 py-0.5 bg-cyan-500/10 border border-cyan-500/30 rounded text-[9px] font-mono text-cyan-400 uppercase">
                        {move.input}
                      </div>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      {move.description}
                    </p>
                  </div>
                ))}
              </div>

              <button 
                onClick={() => setShowMoveList(false)}
                className="mt-6 py-4 bg-white text-black font-black rounded-xl shadow-[0_0_20px_rgba(255,255,255,0.2)] hover:scale-[1.02] active:scale-95 transition-all"
              >
                {t('back').toUpperCase()}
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

                {/* AI Difficulty */}
                <div className="flex flex-col gap-3">
                  <label className="text-[10px] uppercase tracking-[0.2em] text-cyan-500 font-mono font-bold">{t('aiDifficultyLevel')}</label>
                  <div className="flex gap-2">
                    {['Easy', 'Normal', 'Hard'].map((d) => (
                      <button
                        key={d}
                        onClick={() => setDifficulty(d)}
                        className={`flex-1 py-3 text-xs font-black rounded-xl border-2 transition-all ${difficulty === d ? 'bg-white text-black border-white shadow-[0_0_15px_rgba(255,255,255,0.3)]' : 'border-slate-800 text-slate-500 hover:border-slate-700'}`}
                      >
                        {t(d.toLowerCase() as any).toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Mobile UI Editor */}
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
                    mode="fighting"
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
            mode="fighting"
          />
        )}

        {gameState === 'GACHA' && (
          <motion.div 
            key="gacha"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-slate-950 flex flex-col items-center justify-center p-8 text-center"
          >
            <div className="absolute top-8 left-8 flex items-center gap-2 bg-slate-900 px-4 py-2 rounded-full border border-slate-800">
              <Zap size={16} className="text-yellow-400" />
              <span className="text-white font-mono font-bold">{credits} {t('credits').toUpperCase()}</span>
            </div>

            <h2 className="text-4xl font-black text-white mb-8 uppercase italic tracking-tighter">{t('gacha').toUpperCase()}</h2>
            
            <div className="relative w-64 h-64 mb-12 flex items-center justify-center">
              <AnimatePresence mode="wait">
                {isGachaSpinning ? (
                  <motion.div
                    key="spinning"
                    initial={{ rotate: 0 }}
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 0.5, ease: "linear" }}
                    className="w-48 h-48 border-4 border-dashed border-cyan-500 rounded-full flex items-center justify-center"
                  >
                    <Zap size={48} className="text-cyan-400" />
                  </motion.div>
                ) : gachaResult ? (
                  <motion.div
                    key="result"
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    className="flex flex-col items-center"
                  >
                    <div 
                      className="w-48 h-48 rounded-2xl flex items-center justify-center mb-4 shadow-[0_0_50px_rgba(255,255,255,0.2)]"
                      style={{ backgroundColor: gachaResult.color }}
                    >
                      <Sword size={64} className="text-white" />
                    </div>
                    <div className={`text-2xl font-black uppercase italic ${getRarityColor(gachaResult.rarity)}`}>
                      {getRarityLabel(gachaResult.rarity)}
                    </div>
                    <div className="text-white text-xl font-bold uppercase">{gachaResult.name}</div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="idle"
                    className="w-48 h-48 bg-slate-900 border-2 border-slate-800 rounded-2xl flex items-center justify-center"
                  >
                    <Sword size={48} className="text-slate-700" />
                  </motion.div>
                )}
              </AnimatePresence>
              
              {/* Particles/Glow */}
              <div className="absolute inset-0 bg-cyan-500/10 blur-3xl rounded-full -z-10" />
            </div>

            <div className="flex flex-col gap-4 w-full max-w-[240px]">
              <button 
                disabled={credits < 100 || isGachaSpinning}
                onClick={performGacha}
                className={`py-4 font-black rounded-xl transition-all shadow-lg ${credits < 100 ? 'bg-slate-800 text-slate-500 cursor-not-allowed' : 'bg-white text-black hover:scale-105 active:scale-95'}`}
              >
                {isGachaSpinning ? t('spinning').toUpperCase() : `${t('spin').toUpperCase()} (100 CR)`}
              </button>
              <button 
                disabled={isGachaSpinning}
                onClick={() => {
                  setGameState('START');
                  setGachaResult(null);
                }}
                className="py-3 border border-slate-700 text-slate-400 font-bold rounded-xl hover:bg-slate-900"
              >
                {t('back')}
              </button>
            </div>

            <div className="mt-8 grid grid-cols-4 gap-2 w-full">
              {[
                { r: 'NORMAL' as Rarity, p: '60%' },
                { r: 'EPIC' as Rarity, p: '25%' },
                { r: 'ULTRA' as Rarity, p: '10%' },
                { r: 'LEGENDARY' as Rarity, p: '5%' }
              ].map(item => (
                <div key={item.r} className="flex flex-col items-center">
                  <div className={`text-[8px] font-bold ${getRarityColor(item.r)}`}>{getRarityLabel(item.r).toUpperCase()}</div>
                  <div className="text-[10px] text-slate-500 font-mono">{item.p}</div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {gameState === 'LABORATORY' && (
          <motion.div 
            key="laboratory"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="absolute inset-0 z-50 bg-slate-950 flex flex-col p-6 overflow-hidden"
          >
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-cyan-500/20 rounded-lg border border-cyan-500/30">
                  <FlaskConical size={24} className="text-cyan-400" />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-white uppercase italic tracking-tighter leading-none">{t('laboratory')}</h2>
                  <p className="text-[9px] text-slate-500 uppercase tracking-widest mt-1">{t('labDescription' as any)}</p>
                </div>
              </div>
              <button 
                onClick={() => setGameState('START')}
                className="p-2 text-slate-400 hover:text-white transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            <div className="flex-1 flex flex-col gap-6 overflow-hidden">
              {/* Character Preview */}
              <div className="relative bg-slate-900/50 border border-slate-800 rounded-2xl p-6 flex flex-col items-center justify-center min-h-[200px]">
                <div className="absolute top-4 right-4">
                  <div className={`text-[10px] font-black px-2 py-1 rounded border ${getRarityColor(labSelectedChar.rarity).replace('text-', 'border-').replace('text-', 'bg-') + '20'}`}>
                    {getRarityLabel(labSelectedChar.rarity).toUpperCase()}
                  </div>
                </div>
                
                <motion.div 
                  key={labSelectedChar.id}
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  className="w-32 h-32 rounded-3xl flex items-center justify-center mb-4 shadow-[0_0_40px_rgba(0,0,0,0.3)]"
                  style={{ backgroundColor: labSelectedChar.color }}
                >
                  <Sword size={64} className="text-white/80" />
                </motion.div>
                
                <h3 className="text-2xl font-black text-white uppercase italic tracking-tight">{labSelectedChar.name}</h3>
                
                {/* Stats */}
                <div className="grid grid-cols-2 gap-4 w-full mt-6">
                  <div className="bg-slate-950/50 p-3 rounded-xl border border-slate-800/50">
                    <div className="text-[8px] text-slate-500 uppercase tracking-widest mb-1">{t('speed' as any)}</div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${(labSelectedChar.speed / 10) * 100}%` }}
                          className="h-full bg-cyan-500"
                        />
                      </div>
                      <span className="text-xs font-mono text-white">{labSelectedChar.speed}</span>
                    </div>
                  </div>
                  <div className="bg-slate-950/50 p-3 rounded-xl border border-slate-800/50">
                    <div className="text-[8px] text-slate-500 uppercase tracking-widest mb-1">{t('damage' as any)}</div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${(labSelectedChar.damage / 25) * 100}%` }}
                          className="h-full bg-red-500"
                        />
                      </div>
                      <span className="text-xs font-mono text-white">{labSelectedChar.damage}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Character List */}
              <div className="flex flex-col gap-2 overflow-hidden">
                <div className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mb-1">{t('unlockedCharacters' as any)}</div>
                <div className="flex gap-3 overflow-x-auto pb-4 custom-scrollbar">
                  {CHARACTERS.map((char) => {
                    const isUnlocked = unlockedChars.includes(char.id);
                    if (!isUnlocked) return null;
                    
                    return (
                      <button
                        key={char.id}
                        onClick={() => setLabSelectedChar(char)}
                        className={`relative shrink-0 w-16 h-16 rounded-xl border-2 transition-all ${labSelectedChar.id === char.id ? 'border-white scale-105 shadow-[0_0_15px_rgba(255,255,255,0.2)]' : 'border-slate-800 opacity-60 hover:opacity-100'}`}
                        style={{ backgroundColor: char.color + '20' }}
                      >
                        <div className="absolute inset-2 rounded-lg" style={{ backgroundColor: char.color }} />
                        {labSelectedChar.id === char.id && (
                          <motion.div 
                            layoutId="lab-active"
                            className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-white rounded-full"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Moves List */}
              <div className="flex-1 flex flex-col gap-2 overflow-hidden">
                <div className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mb-1">{t('moves')}</div>
                <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar flex flex-col gap-2">
                  {labSelectedChar.moves.map((move, idx) => (
                    <div key={idx} className="bg-slate-900/80 border border-slate-800 p-3 rounded-xl flex justify-between items-center">
                      <div>
                        <div className="text-xs font-bold text-white uppercase tracking-tight">{move.name}</div>
                        <div className="text-[9px] text-slate-500 leading-tight">{move.description}</div>
                      </div>
                      <div className="px-2 py-0.5 bg-cyan-500/10 border border-cyan-500/30 rounded text-[8px] font-mono text-cyan-400 uppercase">
                        {move.input}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {gameState === 'INTRO' && (
          <motion.div
            key="intro"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-[100] bg-black flex flex-col items-center justify-center overflow-hidden"
          >
            {/* Background Effects */}
            <div className="absolute inset-0 opacity-20">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-cyan-500/20 via-transparent to-transparent" />
              <div className="absolute top-0 left-0 w-full h-full bg-[linear-gradient(to_right,_#ffffff05_1px,_transparent_1px),_linear-gradient(to_bottom,_#ffffff05_1px,_transparent_1px)] bg-[size:40px_40px]" />
            </div>

            {/* Character Intro Animation */}
            <div className="relative flex flex-col items-center">
              <motion.div
                {...getCharacterIntroAnim(selectedChar.id)}
                className="w-48 h-48 rounded-3xl flex items-center justify-center mb-8 relative"
                style={{ backgroundColor: selectedChar.color }}
              >
                <Sword size={80} className="text-white drop-shadow-[0_0_20px_rgba(255,255,255,0.5)]" />
                
                {/* Character Specific Aura */}
                <motion.div
                  animate={{ 
                    scale: [1, 1.5, 1],
                    opacity: [0.3, 0.6, 0.3]
                  }}
                  transition={{ repeat: Infinity, duration: 2 }}
                  className="absolute inset-0 rounded-3xl blur-2xl -z-10"
                  style={{ backgroundColor: selectedChar.color }}
                />
              </motion.div>

              <motion.div
                initial={{ y: 50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5, duration: 0.5 }}
                className="text-center"
              >
                <div className={`text-sm font-black uppercase tracking-[0.3em] mb-2 ${getRarityColor(selectedChar.rarity)}`}>
                  {getRarityLabel(selectedChar.rarity)}
                </div>
                <h2 className="text-6xl font-black text-white uppercase italic tracking-tighter mb-4">
                  {selectedChar.name}
                </h2>
                
                <div className="flex gap-2 justify-center">
                  {selectedChar.moves.slice(0, 2).map((move, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: i === 0 ? -20 : 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 1 + (i * 0.2) }}
                      className="px-3 py-1 bg-white/10 border border-white/20 rounded text-[10px] font-bold text-white/60 uppercase"
                    >
                      {move.name}
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </div>

            {/* VS Text */}
            <motion.div
              initial={{ scale: 5, opacity: 0 }}
              animate={{ scale: 1, opacity: 0.1 }}
              transition={{ delay: 1.5, duration: 0.5 }}
              className="absolute inset-0 flex items-center justify-center pointer-events-none"
            >
              <span className="text-[30vw] font-black text-white italic">VS</span>
            </motion.div>

            {/* Ready Text */}
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: [0, 1, 0], scale: [0.5, 1.5, 2] }}
              transition={{ delay: 2.5, duration: 1 }}
              className="absolute inset-0 flex items-center justify-center pointer-events-none"
            >
              <span className="text-8xl font-black text-cyan-400 italic uppercase tracking-tighter drop-shadow-[0_0_30px_rgba(0,255,255,0.5)]">
                Ready?
              </span>
            </motion.div>
          </motion.div>
        )}

        {gameState === 'GAMEOVER' && (
          <motion.div 
            key="gameover"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-20 bg-red-950/95 flex flex-col items-center justify-center p-8 text-center"
          >
            <Skull size={64} className="text-red-500 mb-4 animate-pulse" />
            <h2 className="text-4xl font-black text-white mb-2 uppercase italic tracking-tighter">{t('defeated')}</h2>
            <p className="text-red-400 mb-8">{t('aiPredicted')}</p>
            <div className="flex gap-4 w-full max-w-[240px]">
              <button 
                onClick={() => {
                  setGameState('START');
                  setSelectedPlayerTeam([]);
                  setSelectedAiTeam([]);
                }}
                className="flex-1 py-4 border border-slate-700 text-white font-bold rounded-sm"
              >
                {t('menu')}
              </button>
              <button 
                onClick={startGame}
                className="flex-1 py-4 bg-white text-black font-black rounded-sm"
              >
                {t('retry')}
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
            className="absolute inset-0 z-20 bg-cyan-950/95 flex flex-col items-center justify-center p-8 text-center"
          >
            <Trophy size={64} className="text-yellow-400 mb-4" />
            <h2 className="text-4xl font-black text-white mb-2 uppercase italic tracking-tighter">{t('victory')}</h2>
            <p className="text-cyan-300 mb-8">{t('outsmarted')}</p>
            <div className="flex gap-4 w-full max-w-[240px]">
              <button 
                onClick={() => {
                  setGameState('START');
                  setSelectedPlayerTeam([]);
                  setSelectedAiTeam([]);
                }}
                className="flex-1 py-4 border border-slate-700 text-white font-bold rounded-sm"
              >
                {t('menu')}
              </button>
              <button 
                onClick={startGame}
                className="flex-1 py-4 bg-cyan-400 text-black font-black rounded-sm"
              >
                {t('rematch')}
              </button>
            </div>
          </motion.div>
        )}

        {newlyUnlockedChar && (
          <motion.div 
            key="unlock-notif"
            initial={{ opacity: 0, x: 100, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 100, scale: 0.9 }}
            className="absolute bottom-6 right-6 z-[100] w-full max-w-[320px]"
          >
            <div className="relative bg-slate-900/95 border-2 border-white/20 rounded-2xl p-4 shadow-[0_10px_40px_rgba(0,0,0,0.5)] backdrop-blur-md overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1" style={{ backgroundColor: newlyUnlockedChar.color }} />
              
              <button 
                onClick={() => setNewlyUnlockedChar(null)}
                className="absolute top-2 right-2 p-1 text-slate-500 hover:text-white transition-colors"
              >
                <X size={16} />
              </button>

              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: newlyUnlockedChar.color + '20', border: `1px solid ${newlyUnlockedChar.color}` }}>
                  <Trophy size={24} className="text-yellow-400" />
                </div>
                <div className="text-left">
                  <div className="text-[10px] text-cyan-400 font-mono uppercase tracking-widest leading-none mb-1">{t('characterUnlocked')}</div>
                  <div className="text-lg font-black text-white uppercase italic leading-none">{newlyUnlockedChar.name}</div>
                </div>
              </div>

              <div className="bg-slate-950/50 p-2 rounded-lg border border-slate-800/50">
                <div className="text-[7px] font-mono text-slate-500 uppercase tracking-widest mb-0.5">{t('unlockedVia')}</div>
                <div className="text-[10px] text-white font-bold italic uppercase tracking-tight leading-tight">
                  {t(newlyUnlockedChar.unlockCondition as any) || newlyUnlockedChar.unlockCondition}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default FightingGame;
