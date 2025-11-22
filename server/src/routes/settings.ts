import { Router, Request, Response } from 'express';
import { getSettings, updateSettings } from '../services/database';
import { broadcastEvent } from '../services/websocket';
import { audioPlayer } from '../services/audio-player';

const router = Router();

// GET settings
router.get('/', (req: Request, res: Response) => {
  try {
    const settings = getSettings();
    res.json(settings);
  } catch (error) {
    console.error('Error getting settings:', error);
    res.status(500).json({ error: 'Failed to get settings' });
  }
});

// PUT update settings
router.put('/', async (req: Request, res: Response) => {
  try {
    const updates = req.body;
    
    // Validate values
    if (updates.volume !== undefined && (updates.volume < 0 || updates.volume > 100)) {
      return res.status(400).json({ error: 'Volume must be between 0 and 100' });
    }
    
    if (updates.displayBrightness !== undefined && (updates.displayBrightness < 0 || updates.displayBrightness > 100)) {
      return res.status(400).json({ error: 'Brightness must be between 0 and 100' });
    }
    
    const success = updateSettings(updates);
    
    if (!success) {
      return res.status(400).json({ error: 'No valid updates provided' });
    }
    
    const settings = getSettings();
    
    // Update volume immediately if changed
    if (updates.volume !== undefined && audioPlayer.getIsPlaying()) {
      await audioPlayer.setVolume(updates.volume);
    }
    
    broadcastEvent({ 
      type: 'settings_updated',
      data: settings
    });
    
    res.json(settings);
  } catch (error) {
    console.error('Error updating settings:', error);
    res.status(500).json({ error: 'Failed to update settings' });
  }
});

export default router;

