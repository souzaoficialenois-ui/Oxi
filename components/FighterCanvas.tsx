'use client';

import React, { useEffect, useRef, useCallback } from 'react';
import { GameState, Character, CHARACTERS } from '../lib/characters';

interface FighterCanvasProps {
  gameState: GameState;
  inputs: { left: boolean; right: boolean; up: boolean; down: boolean; jump: boolean; attack: boolean; block: boolean; dash: boolean };
  playerTeam: Character[];
  aiTeam: Character[];
  difficulty: string;
  onHealthChange: (player: number, ai: number) => void;
  onComboChange: (combo: number) => void;
  onTransformation: (name: string, color: string) => void;
  onAiTransformation: (name: string, color: string) => void;
  onAiStyleChange: (style: string) => void;
  onPlayerSwitch: (index: number) => void;
  onAiSwitch: (index: number) => void;
  onGameOver: (winner: 'PLAYER' | 'AI') => void;
}

const GRAVITY = 0.6;
const JUMP_FORCE = -12;
const SPEED = 5;
const FRICTION = 0.8;
const ATTACK_RANGE = 60;
const ATTACK_COOLDOWN = 30; // frames
const BREAKER_COOLDOWN_MAX = 300; // 5 seconds at 60fps
const BREAKER_STUN_DURATION = 60; // 1 second stun

const FighterCanvas: React.FC<FighterCanvasProps> = ({ 
  gameState, 
  inputs, 
  playerTeam,
  aiTeam,
  difficulty,
  onHealthChange,
  onComboChange,
  onTransformation,
  onAiTransformation,
  onAiStyleChange,
  onPlayerSwitch,
  onAiSwitch,
  onGameOver
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const requestRef = useRef<number>(null);
  
  const playerTeamIndex = useRef(0);
  const aiTeamIndex = useRef(0);
  const playerChar = playerTeam[0] || CHARACTERS[0];
  const aiChar = aiTeam[0] || CHARACTERS[0];

  // Refs for game state
  const playerRef = useRef({
    x: 100,
    y: 300,
    vx: 0,
    vy: 0,
    width: 40,
    height: 80,
    health: 100,
    grounded: false,
    color: playerChar.color,
    attacking: 0,
    specialType: null as string | null,
    blocking: false,
    facing: 1, // 1 for right, -1 for left
    hitstun: 0,
    breakerCooldown: 0,
    breakerActive: 0, // For visual effect
    combo: 0,
    comboTimer: 0,
    energy: 0,
    dashCooldown: 0,
    dashing: 0,
    transformationIndex: -1,
    currentStats: {
      color: playerChar.color,
      speed: playerChar.speed,
      damage: playerChar.damage,
      name: playerChar.name
    }
  });

  const aiRef = useRef({
    x: 300,
    y: 300,
    vx: 0,
    vy: 0,
    width: 40,
    height: 80,
    health: 100,
    grounded: false,
    color: '#ec4899',
    attacking: 0,
    specialType: null as string | null,
    blocking: false,
    facing: -1,
    decisionCooldown: 0,
    hitstun: 0,
    energy: 0,
    dashCooldown: 0,
    dashing: 0,
    transformationIndex: -1,
    currentStats: {
      color: aiChar.color,
      speed: aiChar.speed,
      damage: aiChar.damage,
      name: aiChar.name
    }
  });

  // AI Learning State
  const learningRef = useRef({
    playerJumpCount: 0,
    playerAttackCount: 0,
    playerBlockCount: 0,
    playerMoveCount: 0,
    totalFrames: 0,
    currentStyle: 'Balanced'
  });

  const inputsRef = useRef(inputs);
  const gameStateRef = useRef(gameState);
  const onHealthChangeRef = useRef(onHealthChange);
  const onComboChangeRef = useRef(onComboChange);
  const onTransformationRef = useRef(onTransformation);
  const onAiTransformationRef = useRef(onAiTransformation);
  const onAiStyleChangeRef = useRef(onAiStyleChange);
  const onPlayerSwitchRef = useRef(onPlayerSwitch);
  const onAiSwitchRef = useRef(onAiSwitch);
  const onGameOverRef = useRef(onGameOver);
  const difficultyRef = useRef(difficulty);
  const playerCharRef = useRef(playerChar);
  const aiCharRef = useRef(aiChar);
  const playerTeamRef = useRef(playerTeam);
  const aiTeamRef = useRef(aiTeam);

  const initLevel = useCallback(() => {
    playerTeamIndex.current = 0;
    aiTeamIndex.current = 0;
    const pChar = playerTeamRef.current[0] || CHARACTERS[0];
    const aChar = aiTeamRef.current[0] || CHARACTERS[0];

    playerRef.current = {
      ...playerRef.current,
      x: 100,
      y: 300,
      vx: 0,
      vy: 0,
      health: 100,
      color: pChar.color,
      specialType: null,
      breakerCooldown: 0,
      breakerActive: 0,
      energy: 0,
      dashCooldown: 0,
      dashing: 0,
      transformationIndex: -1,
      currentStats: {
        color: pChar.color,
        speed: pChar.speed,
        damage: pChar.damage,
        name: pChar.name
      }
    };

    aiRef.current = {
      ...aiRef.current,
      x: 300,
      y: 300,
      vx: 0,
      vy: 0,
      health: 100,
      specialType: null,
      decisionCooldown: 0,
      energy: 0,
      dashCooldown: 0,
      dashing: 0,
      transformationIndex: -1,
      currentStats: {
        color: aChar.color,
        speed: aChar.speed,
        damage: aChar.damage,
        name: aChar.name
      }
    };
  }, []);

  useEffect(() => {
    if (gameState === 'PLAYING' || gameState === 'CHARACTER_SELECT') {
      initLevel();
    }
  }, [gameState, initLevel]);

  useEffect(() => { inputsRef.current = inputs; }, [inputs]);
  useEffect(() => { gameStateRef.current = gameState; }, [gameState]);
  useEffect(() => { onHealthChangeRef.current = onHealthChange; }, [onHealthChange]);
  useEffect(() => { onComboChangeRef.current = onComboChange; }, [onComboChange]);
  useEffect(() => { onTransformationRef.current = onTransformation; }, [onTransformation]);
  useEffect(() => { onAiTransformationRef.current = onAiTransformation; }, [onAiTransformation]);
  useEffect(() => { onAiStyleChangeRef.current = onAiStyleChange; }, [onAiStyleChange]);
  useEffect(() => { onPlayerSwitchRef.current = onPlayerSwitch; }, [onPlayerSwitch]);
  useEffect(() => { onAiSwitchRef.current = onAiSwitch; }, [onAiSwitch]);
  useEffect(() => { onGameOverRef.current = onGameOver; }, [onGameOver]);
  useEffect(() => { difficultyRef.current = difficulty; }, [difficulty]);
  useEffect(() => { playerCharRef.current = playerChar; }, [playerChar]);
  useEffect(() => { aiCharRef.current = aiChar; }, [aiChar]);
  useEffect(() => { playerTeamRef.current = playerTeam; }, [playerTeam]);
  useEffect(() => { aiTeamRef.current = aiTeam; }, [aiTeam]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const hitEffects: { x: number, y: number, life: number, color: string }[] = [];
    let shakeAmount = 0;

    const updateAI = () => {
      const ai = aiRef.current;
      const player = playerRef.current;
      const learn = learningRef.current;
      const diff = difficultyRef.current;

      const diffMultiplier = diff === 'Easy' ? 0.6 : diff === 'Hard' ? 1.8 : 1.0;
      const reactionSpeed = diff === 'Easy' ? 0.3 : diff === 'Hard' ? 0.9 : 0.6;

      learn.totalFrames++;
      if (inputsRef.current.jump) learn.playerJumpCount++;
      if (inputsRef.current.attack) learn.playerAttackCount++;
      if (inputsRef.current.block) learn.playerBlockCount++;
      if (inputsRef.current.left || inputsRef.current.right) learn.playerMoveCount++;

      // Adapt AI style every 120 frames (2 seconds)
      if (learn.totalFrames % 120 === 0) {
        const total = learn.playerJumpCount + learn.playerAttackCount + learn.playerBlockCount + learn.playerMoveCount;
        if (total > 0) {
          const jumpP = learn.playerJumpCount / total;
          const attackP = learn.playerAttackCount / total;
          const blockP = learn.playerBlockCount / total;

          if (jumpP > 0.35) {
            learn.currentStyle = 'Anti-Air';
          } else if (attackP > 0.4) {
            learn.currentStyle = 'Defensive';
          } else if (blockP > 0.4) {
            learn.currentStyle = 'Aggressive';
          } else {
            learn.currentStyle = 'Balanced';
          }
          onAiStyleChangeRef.current(learn.currentStyle);
        }
      }

      // AI Decision Making
      if (ai.decisionCooldown > 0) {
        ai.decisionCooldown--;
      } else {
        const dist = Math.abs(ai.x - player.x);
        const playerIsAttacking = player.attacking > 0;
        const playerIsJumping = !player.grounded;
        
        // 1. Reactive Defense (High Priority)
        if (playerIsAttacking && dist < 80 && Math.random() < reactionSpeed) {
          ai.blocking = true;
          ai.decisionCooldown = 5; // React quickly
          return;
        } else {
          ai.blocking = false;
        }

        // 2. Movement & Spacing
        const targetDist = learn.currentStyle === 'Aggressive' ? 40 : learn.currentStyle === 'Defensive' ? 100 : 60;
        
        if (dist > targetDist + 20) {
          // Move towards player
          if (ai.x < player.x) {
            ai.vx += 0.4 * diffMultiplier;
            ai.facing = 1;
          } else {
            ai.vx -= 0.4 * diffMultiplier;
            ai.facing = -1;
          }
        } else if (dist < targetDist - 20) {
          // Back off
          if (ai.x < player.x) {
            ai.vx -= 0.3 * diffMultiplier;
          } else {
            ai.vx += 0.3 * diffMultiplier;
          }
        }

        // 3. Jumping Logic
        if (playerIsJumping && dist < 120 && Math.random() < 0.05 * diffMultiplier && ai.grounded) {
          ai.vy = JUMP_FORCE;
        }

        // 4. Offensive Actions
        const attackChance = 0.08 * diffMultiplier;
        
        if (dist < 100) {
          let chance = attackChance;
          if (learn.currentStyle === 'Aggressive') chance *= 1.5;
          if (learn.currentStyle === 'Anti-Air' && playerIsJumping) chance *= 2;
          
          if (Math.random() < chance && ai.attacking === 0) {
            const useSpecial = Math.random() < (diff === 'Hard' ? 0.4 : 0.1);
            
            if (useSpecial) {
              ai.attacking = ATTACK_COOLDOWN + 10;
              // AI doesn't have a specific character ID in the ref, but we can assume it's a generic "AI" or use a default
              // For now, let's give the AI a generic special move visual
              ai.specialType = 'AI Strike';
              ai.vx = ai.facing * 10;
            } else {
              ai.attacking = ATTACK_COOLDOWN;
              ai.specialType = null;
            }

            // Combo potential on Hard
            if (diff === 'Hard' && Math.random() < 0.4) {
              ai.decisionCooldown = 10; // Short cooldown for combo
            }
          }
        }

        // 5. Anti-Air Specific
        if (learn.currentStyle === 'Anti-Air' && playerIsJumping && dist < 100 && ai.grounded) {
          if (Math.random() < 0.1 * diffMultiplier) {
            ai.vy = JUMP_FORCE;
            ai.attacking = ATTACK_COOLDOWN;
          }
        }

        // 6. Dash Decision
        if (dist > 150 && ai.energy >= 20 && ai.dashCooldown === 0 && Math.random() < 0.02 * diffMultiplier) {
          ai.dashing = 15;
          ai.dashCooldown = 60;
          ai.energy -= 15;
          ai.vx = ai.facing * 15;
        }

        // 7. Transformation Decision
        if (aiCharRef.current.transformations && ai.energy >= 60 && ai.transformationIndex < aiCharRef.current.transformations.length - 1) {
          if (dist > 120 || ai.health < 30) {
            // AI transforms!
            const nextIndex = ai.transformationIndex + 1;
            const trans = aiCharRef.current.transformations[nextIndex];
            ai.transformationIndex = nextIndex;
            ai.energy -= 50;
            ai.currentStats = {
              color: trans.color,
              speed: trans.speed,
              damage: trans.damage,
              name: trans.name
            };
            ai.color = trans.color;
            onAiTransformationRef.current(trans.name, trans.color);
            
            hitEffects.push({
              x: ai.x + ai.width / 2,
              y: ai.y + ai.height / 2,
              life: 30,
              color: trans.color
            });
            shakeAmount = 20;
            ai.decisionCooldown = 40; // Pause after transforming
            return;
          }
        }

        ai.decisionCooldown = (15 + Math.random() * 25) / diffMultiplier;
      }
    };

    const update = () => {
      if (gameStateRef.current !== 'PLAYING') return;

      const p = playerRef.current;
      const ai = aiRef.current;
      const inp = inputsRef.current;
      const pChar = playerCharRef.current;
      const diff = difficultyRef.current;

      // Energy Gain
      if (p.energy < 100) p.energy += 0.1;
      if (inp.block && p.grounded) p.energy += 0.2; // Charging Ki
      if (ai.energy < 100) ai.energy += 0.1;
      if (ai.blocking && ai.grounded) ai.energy += 0.1;

      // Transformation Logic (Up + Block)
      if (inp.up && inp.block && pChar.transformations && p.energy >= 50) {
        const nextIndex = p.transformationIndex + 1;
        if (nextIndex < pChar.transformations.length) {
          const trans = pChar.transformations[nextIndex];
          p.transformationIndex = nextIndex;
          p.energy -= 50;
          p.currentStats = {
            color: trans.color,
            speed: trans.speed,
            damage: trans.damage,
            name: trans.name
          };
          p.color = trans.color;
          onTransformationRef.current(trans.name, trans.color);
          
          // Transformation Effect
          hitEffects.push({
            x: p.x + p.width / 2,
            y: p.y + p.height / 2,
            life: 30,
            color: trans.color
          });
          shakeAmount = 20;
        }
      }

      // Dash Logic (Player)
      if (inp.dash && p.dashCooldown === 0 && p.energy >= 15 && p.hitstun === 0) {
        p.dashing = 15; // Dash duration in frames
        p.dashCooldown = 60; // 1 second cooldown
        p.energy -= 15;
        
        // Dash towards opponent
        const dashDir = ai.x > p.x ? 1 : -1;
        p.vx = dashDir * 18;
        p.facing = dashDir;
        
        // Dash Effect
        hitEffects.push({
          x: p.x + p.width / 2,
          y: p.y + p.height / 2,
          life: 20,
          color: p.color
        });
      }

      if (p.dashing > 0) {
        p.dashing--;
        p.vy = 0; // Maintain height during dash
        // Trail effect
        if (p.dashing % 3 === 0) {
          hitEffects.push({
            x: p.x + p.width / 2,
            y: p.y + p.height / 2,
            life: 10,
            color: p.color + '80'
          });
        }
      }

      if (ai.dashing > 0) {
        ai.dashing--;
        ai.vy = 0;
        if (ai.dashing % 3 === 0) {
          hitEffects.push({
            x: ai.x + ai.width / 2,
            y: ai.y + ai.height / 2,
            life: 10,
            color: ai.color + '80'
          });
        }
      }

      if (p.dashCooldown > 0) p.dashCooldown--;
      if (ai.dashCooldown > 0) ai.dashCooldown--;

      // Player Physics
      const pSpeed = p.currentStats.speed / 5;

      // Combo Breaker Check (Block + Jump while in hitstun)
      if (p.hitstun > 0 && inp.block && inp.jump && p.breakerCooldown === 0) {
        p.hitstun = 0;
        p.breakerCooldown = BREAKER_COOLDOWN_MAX;
        p.breakerActive = 15; // 15 frames of visual effect
        
        // Stun AI
        ai.hitstun = BREAKER_STUN_DURATION;
        ai.vx = p.facing * -10; // Push AI away
        ai.vy = -5;
      }

      if (p.hitstun === 0 && p.dashing === 0) {
        if (inp.left) { p.vx -= 0.8 * pSpeed; p.facing = -1; }
        if (inp.right) { p.vx += 0.8 * pSpeed; p.facing = 1; }
        if (inp.jump && p.grounded) { p.vy = JUMP_FORCE; p.grounded = false; }
        p.blocking = inp.block;
        
        if (inp.attack && p.attacking === 0) {
          const isForward = (p.facing === 1 && inp.right) || (p.facing === -1 && inp.left);
          
          if (isForward) {
            // Trigger Special Move
            p.attacking = ATTACK_COOLDOWN + 10; // Slightly longer for special
            if (pChar.id === 'neon') {
              p.specialType = 'Neon Kick';
              p.vx = p.facing * 12;
            } else if (pChar.id === 'ruby') {
              p.specialType = 'Crimson Thrust';
              p.vx = p.facing * 8;
            } else if (pChar.id === 'volt') {
              p.specialType = 'Spark Dash';
              p.vx = p.facing * 15;
            } else if (pChar.id === 'shadow') {
              p.specialType = 'Shadow Step';
              p.vx = p.facing * 20;
            } else if (pChar.id === 'titan') {
              p.specialType = 'Titan Slam';
              p.vy = 5; // Slam down if in air
            } else {
              p.specialType = 'Special';
            }
          } else {
            p.attacking = ATTACK_COOLDOWN;
            p.specialType = null;
          }
        }
      } else {
        p.hitstun--;
        p.blocking = false;
        p.attacking = 0;
        // Reset combo if hit
        if (p.combo > 0) {
          p.combo = 0;
          onComboChangeRef.current(0);
        }
      }

      p.vx *= FRICTION;
      p.vy += GRAVITY;
      p.x += p.vx;
      p.y += p.vy;

      // AI Physics
      const aiSpeed = ai.currentStats.speed / 5;

      if (ai.hitstun === 0 && ai.dashing === 0) {
        updateAI();
      } else if (ai.hitstun > 0) {
        ai.hitstun--;
        ai.blocking = false;
        ai.attacking = 0;
      }

      if (ai.hitstun === 0) {
        // AI movement is handled in updateAI by modifying vx/vy directly for now
        // but let's ensure speed is applied
        ai.vx *= aiSpeed; 
      }
      ai.vx *= FRICTION;
      ai.vy += GRAVITY;
      ai.x += ai.vx;
      ai.y += ai.vy;

      // Ground Collision
      [p, ai].forEach(char => {
        if (char.y + char.height > 450) {
          char.y = 450 - char.height;
          char.vy = 0;
          char.grounded = true;
        }
        // Wall Collision
        if (char.x < 0) char.x = 0;
        if (char.x > 400 - char.width) char.x = 400 - char.width;
      });

      // Combat Logic
      if (p.attacking > 0) {
        const isSpecial = p.specialType !== null;
        const currentAtkFrame = isSpecial ? ATTACK_COOLDOWN + 10 : ATTACK_COOLDOWN;
        
        if (p.attacking === currentAtkFrame) {
          const dist = Math.abs(p.x - ai.x);
          let range = ATTACK_RANGE;
          let damage = pChar.damage;
          let knockback = 12;
          let lift = -4;

          // Special Move Modifiers
          let currentDamage = p.currentStats.damage;
          
          if (p.specialType === 'Neon Kick') {
            range += 20;
            currentDamage *= 1.2;
            knockback = 15;
          } else if (p.specialType === 'Crimson Thrust') {
            range += 40;
            currentDamage *= 1.1;
            knockback = 10;
          } else if (p.specialType === 'Spark Dash') {
            range += 10;
            currentDamage *= 0.8;
            knockback = 5;
          } else if (p.specialType === 'Titan Slam') {
            range += 30;
            currentDamage *= 1.5;
            lift = -8;
          } else if (p.specialType === 'Kamehameha' || p.specialType === 'Super Kamehameha' || p.specialType === 'God Kamehameha' || p.specialType === 'UI Kamehameha') {
            range += 150;
            currentDamage *= 1.3;
            knockback = 20;
          } else if (p.specialType === 'Galick Gun' || p.specialType === 'Super Galick Gun' || p.specialType === 'God Galick Gun') {
            range += 120;
            currentDamage *= 1.2;
            knockback = 18;
          }

          if (dist < range && !ai.blocking) {
            ai.health -= currentDamage;
            ai.vx += p.facing * knockback;
            ai.vy = lift;
            ai.hitstun = isSpecial ? 25 : 15;
            shakeAmount = isSpecial ? 12 : 6;
            
            // Hit Effect
            hitEffects.push({
              x: ai.x + ai.width / 2,
              y: ai.y + ai.height / 2,
              life: 15,
              color: '#fff'
            });

            // Combo Logic
            p.combo++;
            p.comboTimer = 60; // 1 second to continue combo
            onComboChangeRef.current(p.combo);

          } else if (dist < range && ai.blocking) {
            ai.health -= currentDamage * 0.2;
            ai.vx += p.facing * (knockback / 2);
            
            // Block Effect
            hitEffects.push({
              x: ai.x + (p.facing === 1 ? 0 : ai.width),
              y: ai.y + ai.height / 2,
              life: 10,
              color: '#94a3b8'
            });
          }
        }
      }

      if (ai.attacking > 0) {
        const isSpecial = ai.specialType !== null;
        const currentAtkFrame = isSpecial ? ATTACK_COOLDOWN + 10 : ATTACK_COOLDOWN;
        
        if (ai.attacking === currentAtkFrame) {
          const dist = Math.abs(ai.x - p.x);
          const aiDamageBase = diff === 'Hard' ? 15 : diff === 'Easy' ? 5 : 10;
          const aiDamage = aiDamageBase * (ai.currentStats.damage / 10);
          let range = ATTACK_RANGE;
          let damage = aiDamage;
          let knockback = 12;
          let lift = -4;

          if (isSpecial) {
            if (ai.specialType?.includes('Kamehameha')) {
              range += 150;
              damage *= 1.3;
              knockback = 20;
            } else if (ai.specialType?.includes('Galick Gun')) {
              range += 120;
              damage *= 1.2;
              knockback = 18;
            } else {
              range += 20;
              damage *= 1.2;
              knockback = 15;
            }
          }

          if (dist < range && !p.blocking) {
            p.health -= damage;
            p.vx += ai.facing * knockback;
            p.vy = lift;
            p.hitstun = isSpecial ? 25 : 15;
            shakeAmount = isSpecial ? 12 : 6;

            // Hit Effect
            hitEffects.push({
              x: p.x + p.width / 2,
              y: p.y + p.height / 2,
              life: 15,
              color: '#fff'
            });

            // Reset combo if player hit
            if (p.combo > 0) {
              p.combo = 0;
              onComboChangeRef.current(0);
            }

          } else if (dist < range && p.blocking) {
            p.health -= damage * 0.2;
            p.vx += ai.facing * (knockback / 2);

            // Block Effect
            hitEffects.push({
              x: p.x + (ai.facing === 1 ? 0 : p.width),
              y: p.y + p.height / 2,
              life: 10,
              color: '#94a3b8'
            });
          }
        }
      }

      if (p.attacking > 0) p.attacking--;
      if (ai.attacking > 0) ai.attacking--;
      if (p.breakerCooldown > 0) p.breakerCooldown--;
      if (p.breakerActive > 0) p.breakerActive--;

      // Combo Timer
      if (p.comboTimer > 0) {
        p.comboTimer--;
        if (p.comboTimer === 0) {
          p.combo = 0;
          onComboChangeRef.current(0);
        }
      }

      // Update Hit Effects
      for (let i = hitEffects.length - 1; i >= 0; i--) {
        hitEffects[i].life--;
        if (hitEffects[i].life <= 0) {
          hitEffects.splice(i, 1);
        }
      }

      if (shakeAmount > 0) {
        shakeAmount *= 0.9;
        if (shakeAmount < 0.1) shakeAmount = 0;
      }

      onHealthChangeRef.current(p.health, ai.health);

      if (p.health <= 0) {
        if (playerTeamIndex.current < playerTeamRef.current.length - 1) {
          playerTeamIndex.current++;
          const nextChar = playerTeamRef.current[playerTeamIndex.current];
          p.health = 100;
          p.x = 100;
          p.y = 300;
          p.vx = 0;
          p.vy = 0;
          p.color = nextChar.color;
          p.transformationIndex = -1;
          p.currentStats = {
            color: nextChar.color,
            speed: nextChar.speed,
            damage: nextChar.damage,
            name: nextChar.name
          };
          // Reset energy or keep it? Usually keep it in tag team
          p.energy = 0; 
          p.dashing = 0;
          p.dashCooldown = 0;
          p.blocking = false;
          p.attacking = 0;
          p.combo = 0;
          p.hitstun = 0;
          onTransformationRef.current(nextChar.name, nextChar.color);
          onPlayerSwitchRef.current(playerTeamIndex.current);
          onHealthChangeRef.current(p.health, ai.health);
        } else {
          onGameOverRef.current('AI');
        }
      }
      if (ai.health <= 0) {
        if (aiTeamIndex.current < aiTeamRef.current.length - 1) {
          aiTeamIndex.current++;
          const nextChar = aiTeamRef.current[aiTeamIndex.current];
          ai.health = 100;
          ai.x = 300;
          ai.y = 300;
          ai.vx = 0;
          ai.vy = 0;
          ai.color = nextChar.color;
          ai.transformationIndex = -1;
          ai.currentStats = {
            color: nextChar.color,
            speed: nextChar.speed,
            damage: nextChar.damage,
            name: nextChar.name
          };
          ai.energy = 0;
          ai.dashing = 0;
          ai.dashCooldown = 0;
          ai.blocking = false;
          ai.attacking = 0;
          ai.hitstun = 0;
          onAiTransformationRef.current(nextChar.name, nextChar.color);
          onAiSwitchRef.current(aiTeamIndex.current);
          onHealthChangeRef.current(p.health, ai.health);
        } else {
          onGameOverRef.current('PLAYER');
        }
      }
    };

    const draw = () => {
      const p = playerRef.current;
      const ai = aiRef.current;

      ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
      ctx.save();

      if (shakeAmount > 0) {
        const sx = (Math.random() - 0.5) * shakeAmount;
        const sy = (Math.random() - 0.5) * shakeAmount;
        ctx.translate(sx, sy);
      }

      // Background
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, 400, 500);
      
      // Floor
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, 450, 400, 50);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.strokeRect(0, 450, 400, 50);

      // Energy Bar UI
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(10, 460, 100, 10);
      ctx.fillStyle = '#3b82f6';
      ctx.fillRect(10, 460, p.energy, 10);
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1;
      ctx.strokeRect(10, 460, 100, 10);
      ctx.font = '10px monospace';
      ctx.fillStyle = '#fff';
      ctx.fillText('KI', 10, 455);

      // Draw Characters
      [p, ai].forEach(char => {
        ctx.save();
        ctx.shadowBlur = 15;
        ctx.shadowColor = char.color;
        ctx.fillStyle = char.color;
        
        // Body
        if (char.hitstun > 0) {
          ctx.fillStyle = '#fff'; // Flash white on hit
        } else {
          ctx.fillStyle = char.color;
        }
        ctx.fillRect(char.x, char.y, char.width, char.height);
        
        // Eyes/Facing
        ctx.fillStyle = '#fff';
        const eyeX = char.facing === 1 ? char.x + char.width - 10 : char.x + 5;
        ctx.fillRect(eyeX, char.y + 10, 5, 5);

        // Blocking Visual
        if (char.blocking) {
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 3;
          const shieldX = char.facing === 1 ? char.x + char.width : char.x - 5;
          ctx.beginPath();
          ctx.moveTo(shieldX, char.y);
          ctx.lineTo(shieldX, char.y + char.height);
          ctx.stroke();
        }

        // Attacking Visual
        if (char.attacking > 0) {
          const isSpecial = char.specialType !== null;
          const startFrame = isSpecial ? ATTACK_COOLDOWN + 10 : ATTACK_COOLDOWN;
          
          if (char.attacking > startFrame - 10) {
            ctx.fillStyle = isSpecial ? '#fde047' : '#fff'; // Yellow for special, white for normal
            
            if (char.specialType === 'Crimson Thrust') {
              const atkX = char.facing === 1 ? char.x + char.width : char.x - 60;
              ctx.fillRect(atkX, char.y + 35, 60, 4); // Long thin thrust
            } else if (char.specialType === 'Neon Kick') {
              const atkX = char.facing === 1 ? char.x + char.width : char.x - 30;
              ctx.fillRect(atkX, char.y + 50, 30, 15); // Low kick
            } else if (char.specialType === 'Titan Slam') {
              const atkX = char.facing === 1 ? char.x + char.width - 10 : char.x - 10;
              ctx.fillRect(atkX - 20, char.y + 20, 60, 60); // Big slam box
            } else {
              const atkX = char.facing === 1 ? char.x + char.width : char.x - 20;
              ctx.fillRect(atkX, char.y + 30, 20, 10);
            }

            // Draw Move Name for Player
            if (char === p && isSpecial) {
              ctx.font = 'bold 12px monospace';
              ctx.fillStyle = '#fff';
              ctx.textAlign = 'center';
              ctx.fillText(char.specialType!, char.x + char.width / 2, char.y - 10);
            }
          }
        }

        // Combo Breaker Visual
        if (char === p && p.breakerActive > 0) {
          ctx.beginPath();
          ctx.arc(p.x + p.width/2, p.y + p.height/2, 60 - p.breakerActive * 2, 0, Math.PI * 2);
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 4;
          ctx.stroke();
          
          ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
          ctx.fill();
        }

        ctx.restore();
      });

      // Draw Hit Effects
      hitEffects.forEach(effect => {
        ctx.save();
        ctx.shadowBlur = 20;
        ctx.shadowColor = effect.color;
        ctx.fillStyle = effect.color;
        ctx.globalAlpha = effect.life / 15;
        
        // Draw a star-like spark
        const size = effect.life * 2;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const angle = (i * Math.PI) / 4;
          const r = i % 2 === 0 ? size : size / 2;
          ctx.lineTo(effect.x + Math.cos(angle) * r, effect.y + Math.sin(angle) * r);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      });

      ctx.restore();
    };

    const loop = () => {
      update();
      draw();
      requestRef.current = requestAnimationFrame(loop);
    };

    requestRef.current = requestAnimationFrame(loop);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, []); // Run once on mount

  return (
    <div ref={containerRef} className="w-full h-full flex items-center justify-center bg-slate-950">
      <canvas 
        ref={canvasRef}
        width={400}
        height={500}
        className="max-w-full max-h-full aspect-[4/5] object-contain"
      />
    </div>
  );
};

export default FighterCanvas;
