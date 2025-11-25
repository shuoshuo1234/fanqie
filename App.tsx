import React, { useState, useEffect, useRef, useCallback } from 'react';
import { TimerMode, Task, DEFAULT_TIMES, MODE_BG_LIGHT } from './types';
import { TimerCircle } from './components/TimerCircle';
import { TaskList } from './components/TaskList';
import { Settings, Volume2, VolumeX } from 'lucide-react';

// Simple beep generator to avoid external assets
const playNotificationSound = () => {
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime); // A5
    osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.5); // Drop to A4
    
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);

    osc.start();
    osc.stop(ctx.currentTime + 0.5);
  } catch (e) {
    console.error("Audio playback failed", e);
  }
};

const App: React.FC = () => {
  const [mode, setMode] = useState<TimerMode>(TimerMode.FOCUS);
  const [timeLeft, setTimeLeft] = useState(DEFAULT_TIMES[TimerMode.FOCUS]);
  const [isActive, setIsActive] = useState(false);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const switchMode = (newMode: TimerMode) => {
    setMode(newMode);
    setTimeLeft(DEFAULT_TIMES[newMode]);
    setIsActive(false);
  };

  const handleTimerComplete = useCallback(() => {
    setIsActive(false);
    if (soundEnabled) playNotificationSound();
    
    // Auto-switch logic could go here, but manual is often better for zen flow
    if (mode === TimerMode.FOCUS) {
        // Maybe suggest a break?
    }
  }, [mode, soundEnabled]);

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      handleTimerComplete();
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, timeLeft, handleTimerComplete]);

  const toggleTimer = () => {
    setIsActive(!isActive);
  };

  // Task Handlers
  const addTask = (taskData: Omit<Task, 'id'>) => {
    const newTask: Task = {
      ...taskData,
      id: crypto.randomUUID(),
    };
    setTasks((prev) => [...prev, newTask]);
    if (!activeTaskId) setActiveTaskId(newTask.id);
  };

  const toggleTask = (id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
    if (activeTaskId === id) setActiveTaskId(null);
  };

  return (
    <div className={`min-h-screen theme-transition transition-colors duration-700 ease-in-out ${MODE_BG_LIGHT[mode]} flex flex-col items-center py-10 px-4`}>
      
      {/* Header / Nav */}
      <header className="w-full max-w-xl flex justify-between items-center mb-10 px-4">
        <div className="flex items-center gap-2">
            <span className={`text-2xl font-bold tracking-tight theme-transition 
                ${mode === TimerMode.FOCUS ? 'text-rose-600' : mode === TimerMode.SHORT_BREAK ? 'text-teal-600' : 'text-indigo-600'}`}>
                ZenPomodoro
            </span>
        </div>
        <button 
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="p-2 rounded-full hover:bg-black/5 transition-colors text-gray-500"
        >
            {soundEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
        </button>
      </header>

      {/* Mode Selector */}
      <div className="bg-white/50 backdrop-blur-sm p-1.5 rounded-full flex gap-1 mb-12 shadow-sm border border-white/60">
        {[
          { id: TimerMode.FOCUS, label: 'Focus' },
          { id: TimerMode.SHORT_BREAK, label: 'Short Break' },
          { id: TimerMode.LONG_BREAK, label: 'Long Break' },
        ].map((m) => (
          <button
            key={m.id}
            onClick={() => switchMode(m.id as TimerMode)}
            className={`px-6 py-2 rounded-full text-sm font-medium transition-all duration-300
              ${mode === m.id 
                ? (mode === TimerMode.FOCUS ? 'bg-rose-100 text-rose-700 shadow-sm' : mode === TimerMode.SHORT_BREAK ? 'bg-teal-100 text-teal-700 shadow-sm' : 'bg-indigo-100 text-indigo-700 shadow-sm') 
                : 'text-gray-500 hover:bg-black/5'
              }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Timer Visualization */}
      <TimerCircle
        timeLeft={timeLeft}
        totalTime={DEFAULT_TIMES[mode]}
        mode={mode}
        isActive={isActive}
        onToggle={toggleTimer}
      />

      {/* Active Task Indicator (if running focus) */}
      {mode === TimerMode.FOCUS && activeTaskId && (
        <div className="mb-4 text-center animate-in fade-in slide-in-from-bottom-4">
            <span className="text-xs uppercase tracking-widest text-gray-400 font-semibold">Current Focus</span>
            <p className="text-lg text-gray-800 font-medium mt-1">
                {tasks.find(t => t.id === activeTaskId)?.title || 'Select a task below'}
            </p>
        </div>
      )}

      {/* Task List */}
      <TaskList
        tasks={tasks}
        activeTaskId={activeTaskId}
        mode={mode}
        onAddTask={addTask}
        onToggleTask={toggleTask}
        onDeleteTask={deleteTask}
        onSelectTask={setActiveTaskId}
      />

    </div>
  );
};

export default App;