export type GameState = 'START' | 'TEAM_SETUP' | 'CHARACTER_SELECT' | 'PLAYING' | 'PAUSED' | 'GAMEOVER' | 'WIN' | 'GACHA' | 'LABORATORY' | 'INTRO';

export type Rarity = 'NORMAL' | 'EPIC' | 'ULTRA' | 'LEGENDARY';

export interface Move {
  name: string;
  input: string;
  description: string;
}

export interface Transformation {
  id: string;
  name: string;
  color: string;
  speed: number;
  damage: number;
  moves: Move[];
}

export interface Character {
  id: string;
  name: string;
  color: string;
  speed: number;
  damage: number;
  moves: Move[];
  unlockCondition?: string;
  rarity: Rarity;
  transformations?: Transformation[];
}

export const CHARACTERS: Character[] = [
  { 
    id: 'neon', 
    name: 'Neon Pulse', 
    color: '#00ffff', 
    speed: 5, 
    damage: 10,
    rarity: 'NORMAL',
    moves: [
      { name: 'Neon Jab', input: 'Attack', description: 'Fast energy-infused punch' },
      { name: 'Pulse Kick', input: 'Forward + Attack', description: 'High-speed roundhouse' },
      { name: 'Static Burst', input: 'Down + Attack', description: 'Area of effect shockwave' },
      { name: 'Volt Dive', input: 'Jump + Attack', description: 'Downward energy strike' }
    ]
  },
  { 
    id: 'ruby', 
    name: 'Crimson Ruby', 
    color: '#ff0055', 
    speed: 7, 
    damage: 8,
    rarity: 'NORMAL',
    moves: [
      { name: 'Ruby Slash', input: 'Attack', description: 'Quick horizontal blade strike' },
      { name: 'Blood Lunge', input: 'Forward + Attack', description: 'Long-range thrust' },
      { name: 'Crimson Vortex', input: 'Down + Attack', description: 'Spinning blade attack' },
      { name: 'Scarlet Drop', input: 'Jump + Attack', description: 'Vertical overhead slam' }
    ]
  },
  { 
    id: 'volt', 
    name: 'Volt Striker', 
    color: '#fbbf24', 
    speed: 6, 
    damage: 12,
    rarity: 'NORMAL',
    moves: [
      { name: 'Thunder Punch', input: 'Attack', description: 'Electric-charged strike' },
      { name: 'Lightning Dash', input: 'Forward + Attack', description: 'Instant forward movement' },
      { name: 'Storm Pillar', input: 'Down + Attack', description: 'Vertical lightning strike' },
      { name: 'Sky Bolt', input: 'Jump + Attack', description: 'Aerial energy projectile' }
    ]
  },
  { 
    id: 'shadow', 
    name: 'Night Shadow', 
    color: '#4f46e5', 
    speed: 9, 
    damage: 7,
    rarity: 'EPIC',
    unlockCondition: 'win3Matches',
    moves: [
      { name: 'Shadow Claw', input: 'Attack', description: 'Stealthy rapid strikes' },
      { name: 'Abyssal Step', input: 'Forward + Attack', description: 'Teleport behind opponent' },
      { name: 'Void Trap', input: 'Down + Attack', description: 'Stuns the opponent' },
      { name: 'Dark Descent', input: 'Jump + Attack', description: 'Crushing shadow drop' }
    ]
  },
  { 
    id: 'titan', 
    name: 'Iron Titan', 
    color: '#94a3b8', 
    speed: 3, 
    damage: 20,
    rarity: 'EPIC',
    unlockCondition: 'winOnHard',
    moves: [
      { name: 'Heavy Slam', input: 'Attack', description: 'Slow but powerful punch' },
      { name: 'Shoulder Charge', input: 'Forward + Attack', description: 'Unstoppable charge' },
      { name: 'Earthquake', input: 'Down + Attack', description: 'Shakes the entire arena' },
      { name: 'Meteor Press', input: 'Jump + Attack', description: 'Devastating body slam' }
    ]
  },
  { 
    id: 'plasma', 
    name: 'Plasma Ghost', 
    color: '#22c55e', 
    speed: 8, 
    damage: 8,
    rarity: 'ULTRA',
    moves: [
      { name: 'Plasma Bolt', input: 'Attack', description: 'Ranged energy projectile' },
      { name: 'Ghost Dash', input: 'Forward + Attack', description: 'Intangible dash' },
      { name: 'Ecto Burst', input: 'Down + Attack', description: 'Explosive energy wave' },
      { name: 'Spectral Dive', input: 'Jump + Attack', description: 'Phase through ground' }
    ]
  },
  { 
    id: 'omega', 
    name: 'Omega Zero', 
    color: '#ffffff', 
    speed: 6, 
    damage: 25, 
    rarity: 'LEGENDARY',
    moves: [
      { name: 'Zero Strike', input: 'Attack', description: 'Ultimate precision hit' },
      { name: 'Omega Lunge', input: 'Forward + Attack', description: 'Full screen dash' },
      { name: 'God Hand', input: 'Down + Attack', description: 'Unblockable ground slam' },
      { name: 'Final Judgment', input: 'Jump + Attack', description: 'Screen clearing blast' }
    ]
  },
  {
    id: 'goku',
    name: 'Goku',
    color: '#f97316',
    speed: 6,
    damage: 12,
    rarity: 'ULTRA',
    moves: [
      { name: 'Punch Combo', input: 'Attack', description: 'Rapid punches' },
      { name: 'Kamehameha', input: 'Forward + Attack', description: 'Energy beam' },
      { name: 'Kaioken Strike', input: 'Down + Attack', description: 'Powerful dash' },
      { name: 'Spirit Bomb', input: 'Jump + Attack', description: 'Massive energy ball' }
    ],
    transformations: [
      {
        id: 'ssj',
        name: 'Super Saiyan',
        color: '#fde047',
        speed: 8,
        damage: 18,
        moves: [
          { name: 'SSJ Combo', input: 'Attack', description: 'Faster punches' },
          { name: 'Super Kamehameha', input: 'Forward + Attack', description: 'Stronger beam' },
          { name: 'Instant Transmission', input: 'Down + Attack', description: 'Teleport strike' },
          { name: 'Angry Kamehameha', input: 'Jump + Attack', description: 'Aerial blast' }
        ]
      },
      {
        id: 'ssjblue',
        name: 'SSJ Blue',
        color: '#3b82f6',
        speed: 10,
        damage: 25,
        moves: [
          { name: 'Godly Strike', input: 'Attack', description: 'Divine punches' },
          { name: 'God Kamehameha', input: 'Forward + Attack', description: 'Divine beam' },
          { name: 'Divine Dash', input: 'Down + Attack', description: 'Light speed dash' },
          { name: 'Blue Burst', input: 'Jump + Attack', description: 'Energy explosion' }
        ]
      },
      {
        id: 'ui',
        name: 'Ultra Instinct',
        color: '#e2e8f0',
        speed: 15,
        damage: 35,
        moves: [
          { name: 'Instinctive Strike', input: 'Attack', description: 'Unavoidable hit' },
          { name: 'UI Kamehameha', input: 'Forward + Attack', description: 'Ultimate beam' },
          { name: 'Autonomous Dodge', input: 'Down + Attack', description: 'Auto-counter' },
          { name: 'Silver Dragon', input: 'Jump + Attack', description: 'Final blast' }
        ]
      }
    ]
  },
  {
    id: 'vegeta',
    name: 'Vegeta',
    color: '#1d4ed8',
    speed: 5,
    damage: 14,
    rarity: 'ULTRA',
    moves: [
      { name: 'Galick Gun', input: 'Forward + Attack', description: 'Purple energy beam' },
      { name: 'Big Bang Attack', input: 'Down + Attack', description: 'Energy sphere' },
      { name: 'Final Flash', input: 'Jump + Attack', description: 'Massive blast' }
    ],
    transformations: [
      {
        id: 'ssj',
        name: 'Super Saiyan',
        color: '#fde047',
        speed: 7,
        damage: 20,
        moves: [
          { name: 'Super Galick Gun', input: 'Forward + Attack', description: 'Stronger beam' },
          { name: 'Final Impact', input: 'Down + Attack', description: 'Piercing blast' },
          { name: 'Big Bang Storm', input: 'Jump + Attack', description: 'Aerial barrage' }
        ]
      },
      {
        id: 'ssjblue',
        name: 'SSJ Blue',
        color: '#3b82f6',
        speed: 9,
        damage: 28,
        moves: [
          { name: 'God Galick Gun', input: 'Forward + Attack', description: 'Divine beam' },
          { name: 'Final Shine', input: 'Down + Attack', description: 'Green blast' },
          { name: 'Gamma Burst Ray', input: 'Jump + Attack', description: 'Ultimate explosion' }
        ]
      }
    ]
  },
  {
    id: 'freeza',
    name: 'Freeza',
    color: '#a855f7',
    speed: 7,
    damage: 11,
    rarity: 'EPIC',
    moves: [
      { name: 'Death Beam', input: 'Forward + Attack', description: 'Fast finger beam' },
      { name: 'Death Ball', input: 'Jump + Attack', description: 'Giant energy ball' }
    ],
    transformations: [
      {
        id: 'golden',
        name: 'Golden Freeza',
        color: '#fbbf24',
        speed: 11,
        damage: 22,
        moves: [
          { name: 'Golden Death Beam', input: 'Forward + Attack', description: 'Ultimate beam' },
          { name: 'Earth Breaker', input: 'Down + Attack', description: 'Ground explosion' }
        ]
      }
    ]
  }
];
