import { Router, Request, Response } from 'express';
import {
  getAllAlarms,
  getAlarmById,
  createAlarm,
  updateAlarm,
  deleteAlarm
} from '../services/database';
import { alarmScheduler } from '../services/alarm-scheduler';
import { broadcastEvent } from '../services/websocket';
import { Alarm } from '../types';

const router = Router();

// GET all alarms
router.get('/', (req: Request, res: Response) => {
  try {
    const alarms = getAllAlarms();
    res.json(alarms);
  } catch (error) {
    console.error('Error getting alarms:', error);
    res.status(500).json({ error: 'Failed to get alarms' });
  }
});

// GET alarm by ID
router.get('/:id', (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const alarm = getAlarmById(id);
    
    if (!alarm) {
      return res.status(404).json({ error: 'Alarm not found' });
    }
    
    res.json(alarm);
  } catch (error) {
    console.error('Error getting alarm:', error);
    res.status(500).json({ error: 'Failed to get alarm' });
  }
});

// POST create new alarm
router.post('/', (req: Request, res: Response) => {
  try {
    const alarm: Omit<Alarm, 'id' | 'createdAt' | 'updatedAt'> = req.body;
    
    // Validation
    if (!alarm.name || !alarm.time || !alarm.soundFile) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    if (!Array.isArray(alarm.days) || alarm.days.length === 0) {
      return res.status(400).json({ error: 'Days array must not be empty' });
    }
    
    const id = createAlarm(alarm);
    const newAlarm = getAlarmById(id);
    
    broadcastEvent({ type: 'next_alarm_changed' });
    
    res.status(201).json(newAlarm);
  } catch (error) {
    console.error('Error creating alarm:', error);
    res.status(500).json({ error: 'Failed to create alarm' });
  }
});

// PUT update alarm
router.put('/:id', (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const updates: Partial<Alarm> = req.body;
    
    const success = updateAlarm(id, updates);
    
    if (!success) {
      return res.status(404).json({ error: 'Alarm not found' });
    }
    
    const updatedAlarm = getAlarmById(id);
    
    broadcastEvent({ type: 'next_alarm_changed' });
    
    res.json(updatedAlarm);
  } catch (error) {
    console.error('Error updating alarm:', error);
    res.status(500).json({ error: 'Failed to update alarm' });
  }
});

// DELETE alarm
router.delete('/:id', (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const success = deleteAlarm(id);
    
    if (!success) {
      return res.status(404).json({ error: 'Alarm not found' });
    }
    
    broadcastEvent({ type: 'next_alarm_changed' });
    
    res.status(204).send();
  } catch (error) {
    console.error('Error deleting alarm:', error);
    res.status(500).json({ error: 'Failed to delete alarm' });
  }
});

// GET next scheduled alarm
router.get('/next/scheduled', (req: Request, res: Response) => {
  try {
    const nextAlarm = alarmScheduler.getNextAlarm();
    res.json(nextAlarm);
  } catch (error) {
    console.error('Error getting next alarm:', error);
    res.status(500).json({ error: 'Failed to get next alarm' });
  }
});

// POST dismiss active alarm
router.post('/:id/dismiss', async (req: Request, res: Response) => {
  try {
    await alarmScheduler.dismissAlarm();
    res.json({ success: true });
  } catch (error) {
    console.error('Error dismissing alarm:', error);
    res.status(500).json({ error: 'Failed to dismiss alarm' });
  }
});

// POST snooze active alarm
router.post('/:id/snooze', async (req: Request, res: Response) => {
  try {
    await alarmScheduler.snoozeAlarm();
    res.json({ success: true });
  } catch (error) {
    console.error('Error snoozing alarm:', error);
    res.status(500).json({ error: 'Failed to snooze alarm' });
  }
});

export default router;

