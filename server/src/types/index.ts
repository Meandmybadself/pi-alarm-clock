export interface Alarm {
  id?: number;
  name: string;
  time: string; // HH:MM format
  enabled: boolean;
  days: number[]; // 0-6, Sunday = 0
  soundFile: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Settings {
  volume: number; // 0-100
  fadeInDuration: number; // seconds
  snoozeMinutes: number;
  displayBrightness: number; // 0-100
}

export interface AlarmEvent {
  type: 'alarm_triggered' | 'alarm_dismissed' | 'alarm_snoozed' | 'settings_updated' | 'next_alarm_changed';
  data?: any;
}

export interface NextAlarm {
  id: number;
  name: string;
  time: string;
  nextOccurrence: string; // ISO timestamp
}

