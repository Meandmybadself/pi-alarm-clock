import { useState, useEffect } from 'react';
import { useWebSocket, useCurrentTime, useNextAlarm } from './hooks';
import './App.css';

const App = () => {
  const { isConnected, lastEvent } = useWebSocket();
  const currentTime = useCurrentTime();
  const [isAlarmActive, setIsAlarmActive] = useState(false);
  const [alarmFlash, setAlarmFlash] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const nextAlarm = useNextAlarm(refreshTrigger);

  useEffect(() => {
    if (!lastEvent) return;

    switch (lastEvent.type) {
      case 'alarm_triggered':
        setIsAlarmActive(true);
        break;
      case 'alarm_dismissed':
      case 'alarm_snoozed':
        setIsAlarmActive(false);
        break;
      case 'next_alarm_changed':
        setRefreshTrigger(prev => prev + 1);
        break;
    }
  }, [lastEvent]);

  useEffect(() => {
    if (!isAlarmActive) {
      setAlarmFlash(false);
      return;
    }

    const flashInterval = setInterval(() => {
      setAlarmFlash(prev => !prev);
    }, 500);

    return () => clearInterval(flashInterval);
  }, [isAlarmActive]);

  const handleDismiss = async () => {
    if (!isAlarmActive) return;

    try {
      await fetch('/api/alarms/0/dismiss', { method: 'POST' });
      setIsAlarmActive(false);
    } catch (error) {
      console.error('Failed to dismiss alarm:', error);
    }
  };

  const handleSnooze = async () => {
    if (!isAlarmActive) return;

    try {
      await fetch('/api/alarms/0/snooze', { method: 'POST' });
      setIsAlarmActive(false);
    } catch (error) {
      console.error('Failed to snooze alarm:', error);
    }
  };

  const formatTime = (date: Date): string => {
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  };

  const formatDate = (date: Date): string => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    
    return `${days[date.getDay()]}, ${months[date.getMonth()]} ${date.getDate()}`;
  };

  const formatNextAlarmTime = (isoString: string): string => {
    const date = new Date(isoString);
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const isToday = date.toDateString() === now.toDateString();
    const isTomorrow = date.toDateString() === tomorrow.toDateString();

    const timeStr = formatTime(date);

    if (isToday) {
      return `Today at ${timeStr}`;
    } else if (isTomorrow) {
      return `Tomorrow at ${timeStr}`;
    } else {
      const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      return `${days[date.getDay()]} at ${timeStr}`;
    }
  };

  return (
    <div className={`app ${alarmFlash ? 'alarm-flash' : ''}`}>
      <div className="status-indicator">
        <div className={`connection-dot ${isConnected ? 'connected' : 'disconnected'}`} />
      </div>

      {isAlarmActive ? (
        <div className="alarm-screen">
          <div className="alarm-message">ALARM!</div>
          <div className="alarm-time">{formatTime(currentTime)}</div>
          <div className="alarm-buttons">
            <button className="alarm-button dismiss-button" onClick={handleDismiss}>
              Dismiss
            </button>
            <button className="alarm-button snooze-button" onClick={handleSnooze}>
              Snooze
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="clock">
            <div className="time">{formatTime(currentTime)}</div>
          </div>

          <div className="date">{formatDate(currentTime)}</div>

          {nextAlarm && (
            <div className="next-alarm">
              <div className="next-alarm-icon">⏰</div>
              <div className="next-alarm-text">
                <div className="next-alarm-label">Next alarm</div>
                <div className="next-alarm-time">{formatNextAlarmTime(nextAlarm.nextOccurrence)}</div>
                <div className="next-alarm-name">{nextAlarm.name}</div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default App;

