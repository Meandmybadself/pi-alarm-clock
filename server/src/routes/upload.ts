import { Router, Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

const router = Router();

// Ensure sounds directory exists
const soundsDir = path.join(__dirname, '../../assets/sounds');
if (!fs.existsSync(soundsDir)) {
  fs.mkdirSync(soundsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, soundsDir);
  },
  filename: (req, file, cb) => {
    // Sanitize filename
    const sanitized = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
    cb(null, `${Date.now()}-${sanitized}`);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB max
  },
  fileFilter: (req, file, cb) => {
    // Only accept MP3 files
    if (file.mimetype === 'audio/mpeg' || file.originalname.toLowerCase().endsWith('.mp3')) {
      cb(null, true);
    } else {
      cb(new Error('Only MP3 files are allowed'));
    }
  }
});

// POST upload MP3 file
router.post('/', upload.single('sound'), (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    
    res.json({
      filename: req.file.filename,
      originalName: req.file.originalname,
      size: req.file.size
    });
  } catch (error) {
    console.error('Error uploading file:', error);
    res.status(500).json({ error: 'Failed to upload file' });
  }
}, (error: any, req: Request, res: Response, next: any) => {
  // Multer error handler
  console.error('Multer error:', error);
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({ error: 'File too large. Maximum size is 50MB.' });
    }
    return res.status(400).json({ error: error.message });
  }
  res.status(500).json({ error: error.message || 'Failed to upload file' });
});

// GET list all sound files
router.get('/sounds', (req: Request, res: Response) => {
  try {
    const files = fs.readdirSync(soundsDir)
      .filter(file => file.toLowerCase().endsWith('.mp3'))
      .map(file => {
        const stats = fs.statSync(path.join(soundsDir, file));
        return {
          filename: file,
          size: stats.size,
          createdAt: stats.birthtime
        };
      });
    
    res.json(files);
  } catch (error) {
    console.error('Error listing sounds:', error);
    res.status(500).json({ error: 'Failed to list sounds' });
  }
});

// DELETE sound file
router.delete('/sounds/:filename', (req: Request, res: Response) => {
  try {
    const filename = req.params.filename;
    const filePath = path.join(soundsDir, filename);
    
    // Security: ensure the path is within sounds directory
    if (!filePath.startsWith(soundsDir)) {
      return res.status(400).json({ error: 'Invalid filename' });
    }
    
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'File not found' });
    }
    
    fs.unlinkSync(filePath);
    res.status(204).send();
  } catch (error) {
    console.error('Error deleting sound:', error);
    res.status(500).json({ error: 'Failed to delete sound' });
  }
});

export default router;

