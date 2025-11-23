import { Alarm, Settings, SoundFile } from './types';

const API_BASE = '/api';

export const api = {
  // Alarms
  getAlarms: async (): Promise<Alarm[]> => {
    const response = await fetch(`${API_BASE}/alarms`);
    return response.json();
  },

  getAlarm: async (id: number): Promise<Alarm> => {
    const response = await fetch(`${API_BASE}/alarms/${id}`);
    return response.json();
  },

  createAlarm: async (alarm: Omit<Alarm, 'id' | 'createdAt' | 'updatedAt'>): Promise<Alarm> => {
    const response = await fetch(`${API_BASE}/alarms`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(alarm),
    });
    return response.json();
  },

  updateAlarm: async (id: number, updates: Partial<Alarm>): Promise<Alarm> => {
    const response = await fetch(`${API_BASE}/alarms/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    return response.json();
  },

  deleteAlarm: async (id: number): Promise<void> => {
    await fetch(`${API_BASE}/alarms/${id}`, { method: 'DELETE' });
  },

  // Settings
  getSettings: async (): Promise<Settings> => {
    const response = await fetch(`${API_BASE}/settings`);
    return response.json();
  },

  updateSettings: async (settings: Partial<Settings>): Promise<Settings> => {
    const response = await fetch(`${API_BASE}/settings`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    });
    return response.json();
  },

  // Sounds
  getSounds: async (): Promise<SoundFile[]> => {
    const response = await fetch(`${API_BASE}/upload/sounds`);
    return response.json();
  },

  uploadSound: async (file: File): Promise<SoundFile> => {
    const formData = new FormData();
    formData.append('sound', file);
    const response = await fetch(`${API_BASE}/upload`, {
      method: 'POST',
      body: formData,
    });
    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Upload failed' }));
      throw new Error(error.error || `Upload failed with status ${response.status}`);
    }
    return response.json();
  },

  deleteSound: async (filename: string): Promise<void> => {
    await fetch(`${API_BASE}/upload/sounds/${filename}`, { method: 'DELETE' });
  },
};

