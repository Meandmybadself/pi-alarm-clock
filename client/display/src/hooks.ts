import { useState, useEffect } from 'react';

interface NextAlarm {
  id: number;
  name: string;
  time: string;
  nextOccurrence: string;
}

interface AlarmEvent {
  type: 'alarm_triggered' | 'alarm_dismissed' | 'settings_updated' | 'next_alarm_changed';
  data?: any;
}

export const useWebSocket = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [lastEvent, setLastEvent] = useState<AlarmEvent | null>(null);

  useEffect(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${protocol}//${window.location.host}/ws`);

    ws.onopen = () => {
      console.log('WebSocket connected');
      setIsConnected(true);
    };

    ws.onclose = () => {
      console.log('WebSocket disconnected');
      setIsConnected(false);
      // Attempt to reconnect after 3 seconds
      setTimeout(() => {
        window.location.reload();
      }, 3000);
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data) as AlarmEvent;
        setLastEvent(data);
      } catch (error) {
        console.error('Failed to parse WebSocket message:', error);
      }
    };

    return () => {
      ws.close();
    };
  }, []);

  return { isConnected, lastEvent };
};

export const useCurrentTime = () => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return time;
};

export const useNextAlarm = (triggerRefresh: any) => {
  const [nextAlarm, setNextAlarm] = useState<NextAlarm | null>(null);

  const fetchNextAlarm = async () => {
    try {
      const response = await fetch('/api/alarms/next/scheduled');
      const data = await response.json();
      setNextAlarm(data);
    } catch (error) {
      console.error('Failed to fetch next alarm:', error);
    }
  };

  useEffect(() => {
    fetchNextAlarm();
    const interval = setInterval(fetchNextAlarm, 60000); // Refresh every minute
    return () => clearInterval(interval);
  }, [triggerRefresh]);

  return nextAlarm;
};

export type Theme = 'light' | 'dark';

export const useTheme = (): Theme => {
  const [theme, setTheme] = useState<Theme>('light');
  const currentTime = useCurrentTime();

  useEffect(() => {
    const hour = currentTime.getHours();
    // Dark mode: 6pm (18:00) - 8am (08:00) = white background, black text
    // Light mode: 8am (08:00) - 6pm (18:00) = black background, white text
    const isDarkMode = hour >= 18 || hour < 8;
    setTheme(isDarkMode ? 'dark' : 'light');
  }, [currentTime]);

  return theme;
};

