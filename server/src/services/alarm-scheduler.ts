import cron from 'node-cron';
import { getAllAlarms, getSettings } from './database';
import { audioPlayer } from './audio-player';
import { Alarm, NextAlarm } from '../types';
import { broadcastEvent } from './websocket';

class AlarmScheduler {
  private activeAlarm: number | null = null;
  private snoozeTimeout: NodeJS.Timeout | null = null;
  private checkTask: cron.ScheduledTask | null = null;

  start(): void {
    // Check for alarms every minute
    this.checkTask = cron.schedule('* * * * *', () => {
      this.checkAlarms();
    });

    console.log('Alarm scheduler started');
  }

  stop(): void {
    if (this.checkTask) {
      this.checkTask.stop();
      this.checkTask = null;
    }
  }

  private checkAlarms(): void {
    if (this.activeAlarm !== null) {
      // Already an alarm playing
      return;
    }

    const now = new Date();
    const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    const currentDay = now.getDay(); // 0 = Sunday

    const alarms = getAllAlarms();

    for (const alarm of alarms) {
      if (!alarm.enabled) continue;
      if (alarm.time !== currentTime) continue;
      if (!alarm.days.includes(currentDay)) continue;

      // Trigger this alarm
      this.triggerAlarm(alarm);
      break; // Only trigger one alarm at a time
    }
  }

  private async triggerAlarm(alarm: Alarm): Promise<void> {
    console.log(`Triggering alarm: ${alarm.name} at ${alarm.time}`);
    
    this.activeAlarm = alarm.id!;
    const settings = getSettings();

    try {
      await audioPlayer.play(alarm.soundFile, settings.volume, settings.fadeInDuration);
      
      broadcastEvent({
        type: 'alarm_triggered',
        data: {
          id: alarm.id,
          name: alarm.name,
          time: alarm.time
        }
      });
    } catch (error) {
      console.error('Failed to play alarm:', error);
      this.activeAlarm = null;
    }
  }

  async dismissAlarm(): Promise<void> {
    if (this.activeAlarm === null) return;

    await audioPlayer.stop();
    this.activeAlarm = null;

    if (this.snoozeTimeout) {
      clearTimeout(this.snoozeTimeout);
      this.snoozeTimeout = null;
    }

    broadcastEvent({
      type: 'alarm_dismissed'
    });

    console.log('Alarm dismissed');
  }

  async snoozeAlarm(): Promise<void> {
    if (this.activeAlarm === null) return;

    const alarmId = this.activeAlarm;
    await audioPlayer.stop();
    this.activeAlarm = null;

    const settings = getSettings();
    const snoozeMs = settings.snoozeMinutes * 60 * 1000;

    broadcastEvent({
      type: 'alarm_snoozed',
      data: { snoozeMinutes: settings.snoozeMinutes }
    });

    console.log(`Alarm snoozed for ${settings.snoozeMinutes} minutes`);

    this.snoozeTimeout = setTimeout(async () => {
      const alarms = getAllAlarms();
      const alarm = alarms.find(a => a.id === alarmId);
      
      if (alarm && alarm.enabled) {
        await this.triggerAlarm(alarm);
      }
      
      this.snoozeTimeout = null;
    }, snoozeMs);
  }

  getActiveAlarm(): number | null {
    return this.activeAlarm;
  }

  getNextAlarm(): NextAlarm | null {
    const alarms = getAllAlarms().filter(a => a.enabled);
    if (alarms.length === 0) return null;

    const now = new Date();
    let nextAlarm: { alarm: Alarm; occurrence: Date } | null = null;

    for (const alarm of alarms) {
      const nextOccurrence = this.calculateNextOccurrence(alarm, now);
      
      if (!nextAlarm || nextOccurrence < nextAlarm.occurrence) {
        nextAlarm = { alarm, occurrence: nextOccurrence };
      }
    }

    if (!nextAlarm) return null;

    return {
      id: nextAlarm.alarm.id!,
      name: nextAlarm.alarm.name,
      time: nextAlarm.alarm.time,
      nextOccurrence: nextAlarm.occurrence.toISOString()
    };
  }

  private calculateNextOccurrence(alarm: Alarm, from: Date): Date {
    const [hours, minutes] = alarm.time.split(':').map(Number);
    const now = new Date(from);
    
    // Start checking from today
    for (let daysAhead = 0; daysAhead < 8; daysAhead++) {
      const checkDate = new Date(now);
      checkDate.setDate(now.getDate() + daysAhead);
      checkDate.setHours(hours, minutes, 0, 0);
      
      // If it's today, check if the time has passed
      if (daysAhead === 0 && checkDate <= now) {
        continue;
      }
      
      const dayOfWeek = checkDate.getDay();
      if (alarm.days.includes(dayOfWeek)) {
        return checkDate;
      }
    }
    
    // Fallback (shouldn't happen if days array is not empty)
    const fallback = new Date(now);
    fallback.setDate(now.getDate() + 7);
    fallback.setHours(hours, minutes, 0, 0);
    return fallback;
  }
}

export const alarmScheduler = new AlarmScheduler();

