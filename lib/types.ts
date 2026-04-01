export interface Character {
  id: string;
  name: string;
  color: string;
  price: number;
  unlocked: boolean;
}

export interface ControlButtonSettings {
  size: number;
  x: number; // percentage from left
  y: number; // percentage from bottom
  opacity: number;
}

export interface MobileUISettings {
  controlType: 'dpad' | 'joystick';
  left: ControlButtonSettings;
  right: ControlButtonSettings;
  jump: ControlButtonSettings;
  attack: ControlButtonSettings;
  block: ControlButtonSettings;
  joystick: ControlButtonSettings;
}

export const DEFAULT_MOBILE_UI_SETTINGS: MobileUISettings = {
  controlType: 'dpad',
  left: { size: 1, x: 0, y: 0, opacity: 0.8 },
  right: { size: 1, x: 0, y: 0, opacity: 0.8 },
  jump: { size: 1, x: 0, y: 0, opacity: 0.8 },
  attack: { size: 1, x: 0, y: 0, opacity: 0.8 },
  block: { size: 1, x: 0, y: 0, opacity: 0.8 },
  joystick: { size: 1, x: 0, y: 0, opacity: 0.8 },
};
