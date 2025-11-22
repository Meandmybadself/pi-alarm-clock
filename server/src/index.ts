import express from 'express';
import cors from 'cors';
import path from 'path';
import http from 'http';
import { initWebSocket } from './services/websocket';
import { alarmScheduler } from './services/alarm-scheduler';
import alarmsRouter from './routes/alarms';
import settingsRouter from './routes/settings';
import uploadRouter from './routes/upload';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files
app.use('/sounds', express.static(path.join(__dirname, '../assets/sounds')));
app.use('/fonts', express.static(path.join(__dirname, '../assets/fonts')));

// Serve display UI
app.use('/display', express.static(path.join(__dirname, '../client/display/dist')));

// Serve admin UI
app.use('/admin', express.static(path.join(__dirname, '../client/admin/dist')));

// API routes
app.use('/api/alarms', alarmsRouter);
app.use('/api/settings', settingsRouter);
app.use('/api/upload', uploadRouter);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Default route - redirect to display
app.get('/', (req, res) => {
  res.redirect('/display');
});

// Create HTTP server
const server = http.createServer(app);

// Initialize WebSocket
initWebSocket(server);

// Start alarm scheduler
alarmScheduler.start();

// Start server
server.listen(PORT, () => {
  console.log(`Alarm clock server running on port ${PORT}`);
  console.log(`Display UI: http://localhost:${PORT}/display`);
  console.log(`Admin UI: http://localhost:${PORT}/admin`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  alarmScheduler.stop();
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  alarmScheduler.stop();
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

