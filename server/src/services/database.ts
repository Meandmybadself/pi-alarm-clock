import Database from 'better-sqlite3';
import path from 'path';
import { Alarm, Settings } from '../types';

const dbPath = path.join(__dirname, '../../data/alarms.db');
const db = new Database(dbPath);

// Initialize database
const initDatabase = () => {
  db.exec(`
    CREATE TABLE IF NOT EXISTS alarms (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      time TEXT NOT NULL,
      enabled INTEGER NOT NULL DEFAULT 1,
      days TEXT NOT NULL,
      soundFile TEXT NOT NULL,
      createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
      updatedAt TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      volume INTEGER NOT NULL DEFAULT 50,
      fadeInDuration INTEGER NOT NULL DEFAULT 30,
      snoozeMinutes INTEGER NOT NULL DEFAULT 9,
      displayBrightness INTEGER NOT NULL DEFAULT 100
    );

    INSERT OR IGNORE INTO settings (id, volume, fadeInDuration, snoozeMinutes, displayBrightness)
    VALUES (1, 50, 30, 9, 100);
  `);
};

// Alarm CRUD operations
export const getAllAlarms = (): Alarm[] => {
  const stmt = db.prepare('SELECT * FROM alarms ORDER BY time ASC');
  const rows = stmt.all() as any[];
  
  return rows.map(row => ({
    id: row.id,
    name: row.name,
    time: row.time,
    enabled: Boolean(row.enabled),
    days: JSON.parse(row.days),
    soundFile: row.soundFile,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt
  }));
};

export const getAlarmById = (id: number): Alarm | undefined => {
  const stmt = db.prepare('SELECT * FROM alarms WHERE id = ?');
  const row = stmt.get(id) as any;
  
  if (!row) return undefined;
  
  return {
    id: row.id,
    name: row.name,
    time: row.time,
    enabled: Boolean(row.enabled),
    days: JSON.parse(row.days),
    soundFile: row.soundFile,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt
  };
};

export const createAlarm = (alarm: Omit<Alarm, 'id' | 'createdAt' | 'updatedAt'>): number => {
  const stmt = db.prepare(`
    INSERT INTO alarms (name, time, enabled, days, soundFile)
    VALUES (?, ?, ?, ?, ?)
  `);
  
  const result = stmt.run(
    alarm.name,
    alarm.time,
    alarm.enabled ? 1 : 0,
    JSON.stringify(alarm.days),
    alarm.soundFile
  );
  
  return result.lastInsertRowid as number;
};

export const updateAlarm = (id: number, alarm: Partial<Alarm>): boolean => {
  const fields: string[] = [];
  const values: any[] = [];
  
  if (alarm.name !== undefined) {
    fields.push('name = ?');
    values.push(alarm.name);
  }
  if (alarm.time !== undefined) {
    fields.push('time = ?');
    values.push(alarm.time);
  }
  if (alarm.enabled !== undefined) {
    fields.push('enabled = ?');
    values.push(alarm.enabled ? 1 : 0);
  }
  if (alarm.days !== undefined) {
    fields.push('days = ?');
    values.push(JSON.stringify(alarm.days));
  }
  if (alarm.soundFile !== undefined) {
    fields.push('soundFile = ?');
    values.push(alarm.soundFile);
  }
  
  fields.push('updatedAt = CURRENT_TIMESTAMP');
  
  if (fields.length === 1) return false; // Only updatedAt, nothing to update
  
  values.push(id);
  
  const stmt = db.prepare(`
    UPDATE alarms
    SET ${fields.join(', ')}
    WHERE id = ?
  `);
  
  const result = stmt.run(...values);
  return result.changes > 0;
};

export const deleteAlarm = (id: number): boolean => {
  const stmt = db.prepare('DELETE FROM alarms WHERE id = ?');
  const result = stmt.run(id);
  return result.changes > 0;
};

// Settings operations
export const getSettings = (): Settings => {
  const stmt = db.prepare('SELECT * FROM settings WHERE id = 1');
  const row = stmt.get() as any;
  
  return {
    volume: row.volume,
    fadeInDuration: row.fadeInDuration,
    snoozeMinutes: row.snoozeMinutes,
    displayBrightness: row.displayBrightness
  };
};

export const updateSettings = (settings: Partial<Settings>): boolean => {
  const fields: string[] = [];
  const values: any[] = [];
  
  if (settings.volume !== undefined) {
    fields.push('volume = ?');
    values.push(settings.volume);
  }
  if (settings.fadeInDuration !== undefined) {
    fields.push('fadeInDuration = ?');
    values.push(settings.fadeInDuration);
  }
  if (settings.snoozeMinutes !== undefined) {
    fields.push('snoozeMinutes = ?');
    values.push(settings.snoozeMinutes);
  }
  if (settings.displayBrightness !== undefined) {
    fields.push('displayBrightness = ?');
    values.push(settings.displayBrightness);
  }
  
  if (fields.length === 0) return false;
  
  values.push(1);
  
  const stmt = db.prepare(`
    UPDATE settings
    SET ${fields.join(', ')}
    WHERE id = ?
  `);
  
  const result = stmt.run(...values);
  return result.changes > 0;
};

// Initialize on import
initDatabase();

export default db;

