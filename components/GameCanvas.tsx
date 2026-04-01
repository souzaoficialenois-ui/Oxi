'use client';

import React, { useEffect, useRef, useCallback, useState } from 'react';
import { GameState } from './PlatformerGame';
import { Character } from '../lib/types';

interface GameCanvasProps {
  gameState: GameState;
  inputs: { left: boolean; right: boolean; jump: boolean };
  onGameOver: (score: number) => void;
  onWin: (score: number) => void;
  onScoreUpdate: (score: number) => void;
  onLevelUpdate: (level: number) => void;
  onCoinsUpdate: (coins: number) => void;
  selectedCharacter: Character;
}

const GRAVITY = 0.5;
const JUMP_FORCE = -10;
const SPEED = 4;
const FRICTION = 0.8;

const GameCanvas: React.FC<GameCanvasProps> = ({ 
  gameState, 
  inputs, 
  onGameOver, 
  onWin,
  onScoreUpdate,
  onLevelUpdate,
  onCoinsUpdate,
  selectedCharacter
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const requestRef = useRef<number>(null);
  const [checkpointMsg, setCheckpointMsg] = useState(false);
  
  // Game state refs to avoid closure issues in loop
  const playerRef = useRef({
    x: 50,
    y: 400,
    vx: 0,
    vy: 0,
    width: 20,
    height: 20,
    grounded: false,
    color: selectedCharacter.color
  });

  const levelDataRef = useRef({
    score: 0,
    level: 1,
    platforms: [] as any[],
    coins: [] as any[],
    hazards: [] as any[],
    checkpoints: [] as any[],
    portal: { x: 0, y: 0, width: 40, height: 60 },
    lastCheckpoint: { x: 50, y: 400 }
  });

  const inputsRef = useRef(inputs);
  const gameStateRef = useRef(gameState);
  const onScoreUpdateRef = useRef(onScoreUpdate);
  const onLevelUpdateRef = useRef(onLevelUpdate);
  const onCoinsUpdateRef = useRef(onCoinsUpdate);
  const onGameOverRef = useRef(onGameOver);
  const onWinRef = useRef(onWin);

  useEffect(() => { inputsRef.current = inputs; }, [inputs]);
  useEffect(() => { gameStateRef.current = gameState; }, [gameState]);
  useEffect(() => { onScoreUpdateRef.current = onScoreUpdate; }, [onScoreUpdate]);
  useEffect(() => { onLevelUpdateRef.current = onLevelUpdate; }, [onLevelUpdate]);
  useEffect(() => { onCoinsUpdateRef.current = onCoinsUpdate; }, [onCoinsUpdate]);
  useEffect(() => { onGameOverRef.current = onGameOver; }, [onGameOver]);
  useEffect(() => { onWinRef.current = onWin; }, [onWin]);
  useEffect(() => { playerRef.current.color = selectedCharacter.color; }, [selectedCharacter]);

  const initLevel = useCallback((lvl: number) => {
    let platforms = [];
    let coins = [];
    let hazards = [];
    let checkpoints = [];
    let portal = { x: 0, y: 0, width: 40, height: 50 };
    let startPos = { x: 50, y: 400 };

    if (lvl === 1) {
      platforms = [
        { x: 0, y: 460, width: 400, height: 40 }, // Ground
        { x: 50, y: 380, width: 100, height: 15 },
        { x: 200, y: 320, width: 120, height: 15 },
        { x: 80, y: 250, width: 80, height: 15 },
        { x: 220, y: 180, width: 100, height: 15 },
        { x: 50, y: 120, width: 100, height: 15 },
        { x: 200, y: 60, width: 150, height: 15 },
      ];
      coins = [
        { x: 100, y: 350, collected: false },
        { x: 260, y: 290, collected: false },
        { x: 120, y: 220, collected: false },
        { x: 270, y: 150, collected: false },
        { x: 100, y: 90, collected: false },
      ];
      hazards = [
        { x: 150, y: 440, width: 30, height: 20 },
        { x: 300, y: 440, width: 30, height: 20 },
        { x: 240, y: 305, width: 30, height: 15 },
      ];
      checkpoints = [
        { x: 100, y: 210, width: 40, height: 40, reached: false } // Middle of level 1
      ];
      portal = { x: 300, y: 10, width: 40, height: 50 };
    } else {
      // Level 2 - Harder
      platforms = [
        { x: 0, y: 460, width: 100, height: 40 },
        { x: 150, y: 400, width: 80, height: 15 },
        { x: 300, y: 340, width: 80, height: 15 },
        { x: 150, y: 280, width: 80, height: 15 },
        { x: 20, y: 220, width: 80, height: 15 },
        { x: 150, y: 160, width: 80, height: 15 },
        { x: 300, y: 100, width: 80, height: 15 },
        { x: 150, y: 40, width: 100, height: 15 },
      ];
      coins = [
        { x: 190, y: 370, collected: false },
        { x: 340, y: 310, collected: false },
        { x: 190, y: 250, collected: false },
        { x: 60, y: 190, collected: false },
        { x: 190, y: 130, collected: false },
        { x: 340, y: 70, collected: false },
      ];
      hazards = [
        { x: 100, y: 480, width: 300, height: 20 }, // Lava pit
        { x: 230, y: 385, width: 30, height: 15 },
        { x: 100, y: 265, width: 30, height: 15 },
        { x: 230, y: 145, width: 30, height: 15 },
      ];
      checkpoints = [
        { x: 40, y: 180, width: 40, height: 40, reached: false } // Middle of level 2
      ];
      portal = { x: 180, y: -10, width: 40, height: 50 };
    }

    levelDataRef.current = {
      ...levelDataRef.current,
      level: lvl,
      platforms,
      coins,
      hazards,
      checkpoints,
      portal,
      lastCheckpoint: startPos
    };

    playerRef.current = {
      ...playerRef.current,
      x: startPos.x,
      y: startPos.y,
      vx: 0,
      vy: 0,
      grounded: false
    };
  }, []);

  useEffect(() => {
    if (gameState === 'PLAYING') {
      initLevel(1);
      onLevelUpdateRef.current(1);
      onScoreUpdateRef.current(0);
    }
  }, [gameState, initLevel]);

  const respawnAtCheckpoint = () => {
    const data = levelDataRef.current;
    playerRef.current = {
      ...playerRef.current,
      x: data.lastCheckpoint.x,
      y: data.lastCheckpoint.y,
      vx: 0,
      vy: 0,
      grounded: false
    };
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const update = () => {
      if (gameStateRef.current !== 'PLAYING') return;

      const player = playerRef.current;
      const data = levelDataRef.current;
      const currentInputs = inputsRef.current;

      // Movement
      if (currentInputs.left) player.vx -= SPEED * 0.2;
      if (currentInputs.right) player.vx += SPEED * 0.2;
      if (currentInputs.jump && player.grounded) {
        player.vy = JUMP_FORCE;
        player.grounded = false;
      }

      player.vx *= FRICTION;
      player.vy += GRAVITY;

      player.x += player.vx;
      player.y += player.vy;

      // Collision detection
      player.grounded = false;
      
      // Platform collision
      data.platforms.forEach(p => {
        if (
          player.x < p.x + p.width &&
          player.x + player.width > p.x &&
          player.y < p.y + p.height &&
          player.y + player.height > p.y
        ) {
          // Top collision
          if (player.vy > 0 && player.y + player.height - player.vy <= p.y + 5) {
            player.y = p.y - player.height;
            player.vy = 0;
            player.grounded = true;
          }
        }
      });

      // Coin collection
      data.coins.forEach(c => {
        if (!c.collected) {
          const dx = player.x + player.width / 2 - c.x;
          const dy = player.y + player.height / 2 - c.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          if (distance < 20) {
            c.collected = true;
            data.score += 100;
            onScoreUpdateRef.current(data.score);
            onCoinsUpdateRef.current(10); // Give 10 coins per coin collected
          }
        }
      });

      // Checkpoint collision
      data.checkpoints.forEach(cp => {
        if (!cp.reached) {
          if (
            player.x < cp.x + cp.width &&
            player.x + player.width > cp.x &&
            player.y < cp.y + cp.height &&
            player.y + player.height > cp.y
          ) {
            cp.reached = true;
            data.lastCheckpoint = { x: cp.x, y: cp.y };
            setCheckpointMsg(true);
            setTimeout(() => setCheckpointMsg(false), 2000);
          }
        }
      });

      // Hazard collision
      data.hazards.forEach(h => {
        if (
          player.x < h.x + h.width &&
          player.x + player.width > h.x &&
          player.y < h.y + h.height &&
          player.y + player.height > h.y
        ) {
          if (data.lastCheckpoint.x === 50 && data.lastCheckpoint.y === 400) {
            onGameOverRef.current(data.score);
          } else {
            respawnAtCheckpoint();
          }
        }
      });

      // Portal collision
      const p = data.portal;
      if (
        player.x < p.x + p.width &&
        player.x + player.width > p.x &&
        player.y < p.y + p.height &&
        player.y + player.height > p.y
      ) {
        if (data.level === 1) {
          initLevel(2);
          onLevelUpdateRef.current(2);
        } else {
          onWinRef.current(data.score);
        }
      }

      // Boundary check
      if (player.y > 500) {
        if (data.lastCheckpoint.x === 50 && data.lastCheckpoint.y === 400) {
          onGameOverRef.current(data.score);
        } else {
          respawnAtCheckpoint();
        }
      }
      if (player.x < 0) player.x = 0;
      if (player.x > 400 - player.width) player.x = 400 - player.width;
    };

    const draw = () => {
      const player = playerRef.current;
      const data = levelDataRef.current;

      ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

      // Draw background grid
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1;
      for (let i = 0; i < ctx.canvas.width; i += 40) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, ctx.canvas.height);
        ctx.stroke();
      }
      for (let i = 0; i < ctx.canvas.height; i += 40) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(ctx.canvas.width, i);
        ctx.stroke();
      }

      // Draw platforms
      ctx.fillStyle = '#334155';
      ctx.shadowBlur = 10;
      ctx.shadowColor = '#000';
      data.platforms.forEach(p => {
        ctx.fillRect(p.x, p.y, p.width, p.height);
        // Neon edge
        ctx.strokeStyle = '#3b82f6';
        ctx.lineWidth = 2;
        ctx.strokeRect(p.x, p.y, p.width, p.height);
      });

      // Draw checkpoints
      data.checkpoints.forEach(cp => {
        ctx.shadowBlur = 15;
        ctx.shadowColor = cp.reached ? '#22c55e' : '#64748b';
        ctx.strokeStyle = cp.reached ? '#22c55e' : '#64748b';
        ctx.lineWidth = 2;
        ctx.strokeRect(cp.x, cp.y, cp.width, cp.height);
        if (cp.reached) {
          ctx.fillStyle = '#22c55e44';
          ctx.fillRect(cp.x, cp.y, cp.width, cp.height);
        }
      });

      // Draw coins
      ctx.shadowBlur = 15;
      ctx.shadowColor = '#fbbf24';
      ctx.fillStyle = '#fbbf24';
      data.coins.forEach(c => {
        if (!c.collected) {
          ctx.beginPath();
          ctx.arc(c.x, c.y, 6, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      // Draw hazards
      ctx.shadowBlur = 15;
      ctx.shadowColor = '#ef4444';
      ctx.fillStyle = '#ef4444';
      data.hazards.forEach(h => {
        ctx.beginPath();
        ctx.moveTo(h.x, h.y + h.height);
        ctx.lineTo(h.x + h.width / 2, h.y);
        ctx.lineTo(h.x + h.width, h.y + h.height);
        ctx.fill();
      });

      // Draw portal
      ctx.shadowBlur = 20;
      ctx.shadowColor = '#a855f7';
      ctx.strokeStyle = '#a855f7';
      ctx.lineWidth = 3;
      const portal = data.portal;
      ctx.strokeRect(portal.x, portal.y, portal.width, portal.height);
      // Portal swirl effect
      const time = Date.now() * 0.005;
      ctx.beginPath();
      ctx.arc(portal.x + portal.width / 2, portal.y + portal.height / 2, 15 + Math.sin(time) * 5, 0, Math.PI * 2);
      ctx.stroke();

      // Draw player
      ctx.shadowBlur = 15;
      ctx.shadowColor = player.color;
      ctx.fillStyle = player.color;
      ctx.fillRect(player.x, player.y, player.width, player.height);
      
      // Reset shadow
      ctx.shadowBlur = 0;
    };

    const loop = () => {
      update();
      draw();
      requestRef.current = requestAnimationFrame(loop);
    };

    requestRef.current = requestAnimationFrame(loop);
    
    const observer = new ResizeObserver(() => {
      if (canvasRef.current) {
        // We keep the internal coordinate system 400x500
        // but the canvas element itself will scale via CSS
      }
    });

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      observer.disconnect();
    };
  }, [initLevel]); // Run once on mount or when initLevel changes

  return (
    <div ref={containerRef} className="relative w-full h-full flex items-center justify-center bg-slate-950">
      <canvas 
        ref={canvasRef}
        width={400}
        height={500}
        className="max-w-full max-h-full aspect-[4/5] object-contain"
      />
      {checkpointMsg && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 bg-green-500 text-white px-4 py-2 rounded-full font-bold animate-bounce shadow-lg">
          CHECKPOINT!
        </div>
      )}
    </div>
  );
};

export default GameCanvas;
