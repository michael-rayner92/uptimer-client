import dayjs from 'dayjs';
import { toast } from 'react-toastify';
import { IHeartbeat } from '@/interfaces/monitor.interface';

export interface IFrequency {
  value: number;
  name: string;
}

export const FREQUENCIES: IFrequency[] = [
  {
    name: '10 sec',
    value: 10,
  },
  {
    name: '30 sec',
    value: 30,
  },
  {
    name: '1 min',
    value: 60,
  },
  {
    name: '5 mins',
    value: 300,
  },
  {
    name: '15 mins',
    value: 900,
  },
  {
    name: '30 mins',
    value: 1800,
  },
  {
    name: '1 hour',
    value: 3600,
  },
  {
    name: '24 hours',
    value: 86400,
  },
];

export const SSL_FREQUENCIES: IFrequency[] = [
  {
    name: '30 sec',
    value: 30,
  },
  {
    name: '24 hours',
    value: 86400,
  },
  {
    name: '5 days',
    value: 432000,
  },
  {
    name: '7 days',
    value: 604800,
  },
  {
    name: '15 days',
    value: 1.296e6,
  },
  {
    name: '30 days',
    value: 2.592e6,
  },
];

export const HTTP_METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD'];
export const EXCLUDED_HTTP_METHODS = ['POST', 'PUT', 'PATCH'];

export const showSuccessToast = (message: string) => {
  toast.success(message, {
    position: 'bottom-right',
    autoClose: 3000,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: false,
    progress: undefined,
    theme: 'colored',
  });
};

export const showErrorToast = (message: string) => {
  toast.error(message, {
    position: 'bottom-right',
    autoClose: 3000,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: false,
    progress: undefined,
    theme: 'colored',
  });
};

export const setLocalStorageItem = (key: string, value: string) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(key, value);
  }
};

export const getLocalStorageItem = (key: string): string => {
  if (typeof window !== 'undefined') {
    const data = localStorage.getItem(key);
    return JSON.parse(data as string);
  }

  return '';
};

export const convertFrequency = (frequency: number): string => {
  const hours = frequency / (60 * 60);
  const minutes = frequency / 60;

  if (hours > 1) return `${hours} hour(s)`;
  if (minutes > 1 && minutes <= 59) return `${minutes} min(s)`;
  return `${frequency}s`;
};

export const timeFromNow = (date: string) => {
  if (date === 'null') return 'None';
  return dayjs(new Date(JSON.parse(date))).fromNow();
};

export const uptimePercentage = (heartbeats: IHeartbeat[]): number => {
  if (!heartbeats) {
    return 0;
  }

  const totalHeartBeats = heartbeats.length;
  const downtimeHeartbeats = heartbeats.filter(
    (heartbeat) => heartbeat.status === 1,
  ).length;
  return (
    Math.round(
      ((totalHeartBeats - downtimeHeartbeats) / totalHeartBeats) * 100,
    ) || 0
  );
};

/**
 * Email validator
 * @returns  {boolean}
 */
export const isEmail = (email: string): boolean => {
  const regexExp =
    /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/gi;
  return regexExp.test(email);
};
