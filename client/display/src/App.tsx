import { useState, useEffect } from 'react';
import { useWebSocket, useCurrentTime, useTheme } from './hooks';
import './App.css';

const App = () => {
  const { lastEvent } = useWebSocket();
  const currentTime = useCurrentTime();
  const theme = useTheme();
  const [isAlarmActive, setIsAlarmActive] = useState(false);
  const [alarmFlash, setAlarmFlash] = useState(false);

  useEffect(() => {
    if (!lastEvent) return;

    switch (lastEvent.type) {
      case 'alarm_triggered':
        setIsAlarmActive(true);
        break;
      case 'alarm_dismissed':
        setIsAlarmActive(false);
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

  const formatTime = (date: Date): string => {
    const hours24 = date.getHours();
    const hours12 = hours24 % 12 || 12;
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const period = hours24 >= 12 ? 'PM' : 'AM';
    return `${hours12}:${minutes} ${period}`;
  };

  const formatDate = (date: Date): string => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    
    return `${days[date.getDay()]}, ${months[date.getMonth()]} ${date.getDate()}`;
  };

  return (
    <div className={`app theme-${theme} ${alarmFlash ? 'alarm-flash' : ''}`}>
      {isAlarmActive ? (
        <div className="alarm-screen">
          <div className="alarm-message">ALARM!</div>
          <div className="alarm-time">{formatTime(currentTime)}</div>
          <div className="alarm-buttons">
            <button className="alarm-button dismiss-button" onClick={handleDismiss}>
              Dismiss
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="clock">
            <div className="time">{formatTime(currentTime)}</div>
          </div>

          <div className="date">{formatDate(currentTime).toUpperCase()}</div>
        </>
      )}
    </div>
  );
};

export default App;

