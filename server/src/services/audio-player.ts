import { exec, spawn, ChildProcess } from 'child_process';
import { promisify } from 'util';
import path from 'path';
import fs from 'fs';

const execAsync = promisify(exec);

export class AudioPlayer {
  private currentProcess: ChildProcess | null = null;
  private isPlaying = false;
  private currentVolume = 50;
  private fadeInterval: NodeJS.Timeout | null = null;

  async play(soundFile: string, volume: number = 50, fadeInDuration: number = 0): Promise<void> {
    const soundPath = path.join(__dirname, '../../assets/sounds', soundFile);
    
    // Check if file exists
    if (!fs.existsSync(soundPath)) {
      throw new Error(`Sound file not found: ${soundFile}`);
    }

    // Stop any currently playing audio
    await this.stop();

    this.isPlaying = true;
    this.currentVolume = volume;

    if (fadeInDuration > 0) {
      // Start at low volume and fade in
      await this.setSystemVolume(1);
      this.startFadeIn(volume, fadeInDuration);
    } else {
      await this.setSystemVolume(volume);
    }

    // Use mpg123 for MP3 playback (install via apt: sudo apt-get install mpg123)
    // Loop the audio continuously
    this.currentProcess = spawn('mpg123', ['--loop', '-1', soundPath]);
    
    this.currentProcess.on('error', (error) => {
      console.error('Audio playback error:', error);
      this.isPlaying = false;
    });
    
    this.currentProcess.on('exit', (code) => {
      if (this.isPlaying && code !== 0 && code !== null) {
        console.error(`mpg123 exited with code ${code}`);
      }
      this.isPlaying = false;
    });
  }

  async stop(): Promise<void> {
    this.isPlaying = false;

    if (this.fadeInterval) {
      clearInterval(this.fadeInterval);
      this.fadeInterval = null;
    }

    if (this.currentProcess) {
      try {
        // Kill the process and all its children
        this.currentProcess.kill('SIGTERM');
        
        // Also try to kill any lingering mpg123 processes
        try {
          await execAsync('killall mpg123 2>/dev/null || true');
        } catch (e) {
          // Ignore errors if no processes found
        }
      } catch (error) {
        console.error('Error stopping audio:', error);
      }
      
      this.currentProcess = null;
    }
  }

  private startFadeIn(targetVolume: number, durationSeconds: number): void {
    const steps = 30; // 30 steps for smooth fade
    const stepDelay = (durationSeconds * 1000) / steps;
    const volumeIncrement = (targetVolume - 1) / steps;
    let currentStep = 0;

    this.fadeInterval = setInterval(async () => {
      currentStep++;
      const newVolume = Math.min(1 + (volumeIncrement * currentStep), targetVolume);
      await this.setSystemVolume(Math.round(newVolume));

      if (currentStep >= steps) {
        if (this.fadeInterval) {
          clearInterval(this.fadeInterval);
          this.fadeInterval = null;
        }
      }
    }, stepDelay);
  }

  private async setSystemVolume(volume: number): Promise<void> {
    // Volume is 0-100, convert to percentage for ALSA
    const volumePercent = Math.max(0, Math.min(100, volume));
    
    try {
      // Set volume using amixer for the default playback device
      await execAsync(`amixer set Master ${volumePercent}% unmute`);
    } catch (error) {
      console.error('Failed to set volume:', error);
    }
  }

  async setVolume(volume: number): Promise<void> {
    this.currentVolume = volume;
    await this.setSystemVolume(volume);
  }

  getIsPlaying(): boolean {
    return this.isPlaying;
  }
}

export const audioPlayer = new AudioPlayer();

