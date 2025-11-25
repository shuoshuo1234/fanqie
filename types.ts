export enum TimerMode {
  FOCUS = 'FOCUS',
  SHORT_BREAK = 'SHORT_BREAK',
  LONG_BREAK = 'LONG_BREAK',
}

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  estimatedPomodoros: number;
}

export interface TimerSettings {
  [TimerMode.FOCUS]: number;
  [TimerMode.SHORT_BREAK]: number;
  [TimerMode.LONG_BREAK]: number;
}

export const DEFAULT_TIMES: TimerSettings = {
  [TimerMode.FOCUS]: 25 * 60,
  [TimerMode.SHORT_BREAK]: 5 * 60,
  [TimerMode.LONG_BREAK]: 15 * 60,
};

export const MODE_COLORS = {
  [TimerMode.FOCUS]: 'bg-rose-500',
  [TimerMode.SHORT_BREAK]: 'bg-teal-500',
  [TimerMode.LONG_BREAK]: 'bg-indigo-500',
};

export const MODE_BG_LIGHT = {
  [TimerMode.FOCUS]: 'bg-rose-50',
  [TimerMode.SHORT_BREAK]: 'bg-teal-50',
  [TimerMode.LONG_BREAK]: 'bg-indigo-50',
};

export const MODE_TEXT = {
  [TimerMode.FOCUS]: 'text-rose-600',
  [TimerMode.SHORT_BREAK]: 'text-teal-600',
  [TimerMode.LONG_BREAK]: 'text-indigo-600',
};