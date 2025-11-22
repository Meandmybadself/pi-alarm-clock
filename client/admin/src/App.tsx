import { useState, useEffect } from 'react';
import { api } from './api';
import { Alarm, Settings, SoundFile } from './types';
import './App.css';

const App = () => {
  const [alarms, setAlarms] = useState<Alarm[]>([]);
  const [sounds, setSounds] = useState<SoundFile[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [showAlarmForm, setShowAlarmForm] = useState(false);
  const [editingAlarm, setEditingAlarm] = useState<Alarm | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [alarmsData, soundsData, settingsData] = await Promise.all([
        api.getAlarms(),
        api.getSounds(),
        api.getSettings(),
      ]);
      setAlarms(alarmsData);
      setSounds(soundsData);
      setSettings(settingsData);
    } catch (error) {
      console.error('Failed to load data:', error);
    }
  };

  const handleSaveAlarm = async (alarm: Omit<Alarm, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      if (editingAlarm) {
        await api.updateAlarm(editingAlarm.id!, alarm);
      } else {
        await api.createAlarm(alarm);
      }
      await loadData();
      setShowAlarmForm(false);
      setEditingAlarm(null);
    } catch (error) {
      console.error('Failed to save alarm:', error);
      alert('Failed to save alarm');
    }
  };

  const handleDeleteAlarm = async (id: number) => {
    if (!confirm('Are you sure you want to delete this alarm?')) return;

    try {
      await api.deleteAlarm(id);
      await loadData();
    } catch (error) {
      console.error('Failed to delete alarm:', error);
      alert('Failed to delete alarm');
    }
  };

  const handleToggleAlarm = async (alarm: Alarm) => {
    try {
      await api.updateAlarm(alarm.id!, { enabled: !alarm.enabled });
      await loadData();
    } catch (error) {
      console.error('Failed to toggle alarm:', error);
      alert('Failed to toggle alarm');
    }
  };

  const handleUploadSound = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      await api.uploadSound(file);
      await loadData();
      event.target.value = '';
    } catch (error) {
      console.error('Failed to upload sound:', error);
      alert('Failed to upload sound file');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteSound = async (filename: string) => {
    if (!confirm('Are you sure you want to delete this sound?')) return;

    try {
      await api.deleteSound(filename);
      await loadData();
    } catch (error) {
      console.error('Failed to delete sound:', error);
      alert('Failed to delete sound');
    }
  };

  const handleUpdateSettings = async (updates: Partial<Settings>) => {
    try {
      const newSettings = await api.updateSettings(updates);
      setSettings(newSettings);
    } catch (error) {
      console.error('Failed to update settings:', error);
      alert('Failed to update settings');
    }
  };

  return (
    <div className="admin-app">
      <header className="header">
        <h1>Alarm Clock Admin</h1>
      </header>

      <main className="main-content">
        <section className="section">
          <div className="section-header">
            <h2>Alarms</h2>
            <button
              className="btn btn-primary"
              onClick={() => {
                setEditingAlarm(null);
                setShowAlarmForm(true);
              }}
            >
              + Add Alarm
            </button>
          </div>

          {alarms.length === 0 ? (
            <div className="empty-state">No alarms configured</div>
          ) : (
            <div className="alarms-list">
              {alarms.map((alarm) => (
                <AlarmCard
                  key={alarm.id}
                  alarm={alarm}
                  onToggle={() => handleToggleAlarm(alarm)}
                  onEdit={() => {
                    setEditingAlarm(alarm);
                    setShowAlarmForm(true);
                  }}
                  onDelete={() => handleDeleteAlarm(alarm.id!)}
                />
              ))}
            </div>
          )}
        </section>

        <section className="section">
          <h2>Sound Files</h2>
          <div className="upload-section">
            <label className="btn btn-secondary">
              {isUploading ? 'Uploading...' : '+ Upload MP3'}
              <input
                type="file"
                accept="audio/mpeg,.mp3"
                onChange={handleUploadSound}
                disabled={isUploading}
                style={{ display: 'none' }}
              />
            </label>
          </div>

          {sounds.length === 0 ? (
            <div className="empty-state">No sound files uploaded</div>
          ) : (
            <div className="sounds-list">
              {sounds.map((sound) => (
                <SoundCard
                  key={sound.filename}
                  sound={sound}
                  onDelete={() => handleDeleteSound(sound.filename)}
                />
              ))}
            </div>
          )}
        </section>

        {settings && (
          <section className="section">
            <h2>Settings</h2>
            <SettingsPanel settings={settings} onUpdate={handleUpdateSettings} />
          </section>
        )}
      </main>

      {showAlarmForm && (
        <AlarmForm
          alarm={editingAlarm}
          sounds={sounds}
          onSave={handleSaveAlarm}
          onCancel={() => {
            setShowAlarmForm(false);
            setEditingAlarm(null);
          }}
        />
      )}
    </div>
  );
};

const AlarmCard = ({ alarm, onToggle, onEdit, onDelete }: any) => {
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className={`alarm-card ${alarm.enabled ? 'enabled' : 'disabled'}`}>
      <div className="alarm-card-main">
        <div className="alarm-time-display">{alarm.time}</div>
        <div className="alarm-details">
          <div className="alarm-name">{alarm.name}</div>
          <div className="alarm-days">
            {alarm.days.map((day: number) => dayNames[day]).join(', ')}
          </div>
        </div>
      </div>
      <div className="alarm-card-actions">
        <label className="switch">
          <input type="checkbox" checked={alarm.enabled} onChange={onToggle} />
          <span className="slider"></span>
        </label>
        <button className="btn-icon" onClick={onEdit}>✏️</button>
        <button className="btn-icon" onClick={onDelete}>🗑️</button>
      </div>
    </div>
  );
};

const SoundCard = ({ sound, onDelete }: any) => {
  const formatSize = (bytes: number) => {
    return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
  };

  return (
    <div className="sound-card">
      <div className="sound-info">
        <div className="sound-name">{sound.filename}</div>
        <div className="sound-size">{formatSize(sound.size)}</div>
      </div>
      <button className="btn-icon" onClick={onDelete}>🗑️</button>
    </div>
  );
};

const AlarmForm = ({ alarm, sounds, onSave, onCancel }: any) => {
  const [name, setName] = useState(alarm?.name || '');
  const [time, setTime] = useState(alarm?.time || '07:00');
  const [days, setDays] = useState<number[]>(alarm?.days || [1, 2, 3, 4, 5]);
  const [soundFile, setSoundFile] = useState(alarm?.soundFile || sounds[0]?.filename || '');
  const [enabled, setEnabled] = useState(alarm?.enabled ?? true);

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const toggleDay = (day: number) => {
    if (days.includes(day)) {
      setDays(days.filter(d => d !== day));
    } else {
      setDays([...days, day].sort());
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim()) {
      alert('Please enter an alarm name');
      return;
    }

    if (days.length === 0) {
      alert('Please select at least one day');
      return;
    }

    if (!soundFile) {
      alert('Please select a sound file');
      return;
    }

    onSave({ name, time, days, soundFile, enabled });
  };

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{alarm ? 'Edit Alarm' : 'New Alarm'}</h2>
          <button className="btn-close" onClick={onCancel}>×</button>
        </div>

        <form onSubmit={handleSubmit} className="alarm-form">
          <div className="form-group">
            <label>Alarm Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., School Morning"
              required
            />
          </div>

          <div className="form-group">
            <label>Time</label>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Days</label>
            <div className="days-selector">
              {dayNames.map((day, index) => (
                <button
                  key={index}
                  type="button"
                  className={`day-button ${days.includes(index) ? 'active' : ''}`}
                  onClick={() => toggleDay(index)}
                >
                  {day}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label>Sound</label>
            <select value={soundFile} onChange={(e) => setSoundFile(e.target.value)} required>
              {sounds.length === 0 ? (
                <option value="">No sounds available</option>
              ) : (
                sounds.map((sound: SoundFile) => (
                  <option key={sound.filename} value={sound.filename}>
                    {sound.filename}
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="form-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={enabled}
                onChange={(e) => setEnabled(e.target.checked)}
              />
              <span>Enabled</span>
            </label>
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={onCancel}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const SettingsPanel = ({ settings, onUpdate }: any) => {
  return (
    <div className="settings-panel">
      <div className="setting-item">
        <label>
          Volume
          <span className="setting-value">{settings.volume}%</span>
        </label>
        <input
          type="range"
          min="0"
          max="100"
          value={settings.volume}
          onChange={(e) => onUpdate({ volume: parseInt(e.target.value) })}
        />
      </div>

      <div className="setting-item">
        <label>
          Fade In Duration
          <span className="setting-value">{settings.fadeInDuration}s</span>
        </label>
        <input
          type="range"
          min="0"
          max="60"
          value={settings.fadeInDuration}
          onChange={(e) => onUpdate({ fadeInDuration: parseInt(e.target.value) })}
        />
      </div>

      <div className="setting-item">
        <label>
          Snooze Duration
          <span className="setting-value">{settings.snoozeMinutes} min</span>
        </label>
        <input
          type="range"
          min="1"
          max="30"
          value={settings.snoozeMinutes}
          onChange={(e) => onUpdate({ snoozeMinutes: parseInt(e.target.value) })}
        />
      </div>

      <div className="setting-item">
        <label>
          Display Brightness
          <span className="setting-value">{settings.displayBrightness}%</span>
        </label>
        <input
          type="range"
          min="10"
          max="100"
          value={settings.displayBrightness}
          onChange={(e) => onUpdate({ displayBrightness: parseInt(e.target.value) })}
        />
      </div>
    </div>
  );
};

export default App;

