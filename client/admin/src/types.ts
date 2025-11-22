export interface Alarm {
  id?: number;
  name: string;
  time: string;
  enabled: boolean;
  days: number[];
  soundFile: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Settings {
  volume: number;
  fadeInDuration: number;
  snoozeMinutes: number;
  displayBrightness: number;
}

export interface SoundFile {
  filename: string;
  size: number;
  createdAt: string;
}

