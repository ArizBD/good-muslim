import { useState, useEffect, useCallback } from 'react';
import { RotateCcw, ChevronRight, ChevronLeft, Volume2, VolumeX } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const TASBIH_PHRASES = [
  { ar: 'سُبْحَانَ ٱللَّٰهِ', en: 'Subhanallah', target: 33 },
  { ar: 'ٱلْحَمْدُ لِلَّٰهِ', en: 'Alhamdulillah', target: 33 },
  { ar: 'ٱللَّٰهُ أَكْبَرُ', en: 'Allahu Akbar', target: 34 },
  { ar: 'لَا إِلَٰهَ إِلَّا ٱللَّٰهُ', en: 'La ilaha illallah', target: 100 }
];

export function Tasbih() {
  const [activePhraseIndex, setActivePhraseIndex] = useState(0);
  const [count, setCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const currentPhrase = TASBIH_PHRASES[activePhraseIndex];
  
  // Load total count and settings from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem('tasbih_total');
    if (saved) {
      setTotalCount(parseInt(saved, 10));
    }
    const savedSound = localStorage.getItem('tasbih_sound');
    if (savedSound !== null) {
      setSoundEnabled(savedSound === 'true');
    }
  }, []);

  const toggleSound = () => {
    const newVal = !soundEnabled;
    setSoundEnabled(newVal);
    localStorage.setItem('tasbih_sound', String(newVal));
  };

  const playClick = useCallback(() => {
    if (!soundEnabled) return;
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.05);
      
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.05);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + 0.05);
    } catch(e) {}
  }, [soundEnabled]);

  const handleIncrement = () => {
    if (navigator.vibrate) {
      // Small vibration for tactile feedback
      navigator.vibrate(50);
    }
    
    playClick();
    
    setCount((prev) => prev + 1);
    
    const newTotal = totalCount + 1;
    setTotalCount(newTotal);
    localStorage.setItem('tasbih_total', newTotal.toString());

    // Optional long vibration on completion of target
    if (count + 1 === currentPhrase.target && navigator.vibrate) {
      navigator.vibrate([100, 50, 100]);
    }
  };

  const handleReset = () => {
    setCount(0);
  };

  const nextPhrase = () => {
    handleReset();
    setActivePhraseIndex((prev) => (prev + 1) % TASBIH_PHRASES.length);
  };

  const prevPhrase = () => {
    handleReset();
    setActivePhraseIndex((prev) => (prev - 1 + TASBIH_PHRASES.length) % TASBIH_PHRASES.length);
  };

  // Progress calculation
  const progress = Math.min((count / currentPhrase.target) * 100, 100);
  const isComplete = count >= currentPhrase.target;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-emerald-50 dark:border-slate-800 relative overflow-hidden z-0 transition-colors">
      <div className="absolute inset-0 z-[-1] pointer-events-none opacity-40 dark:opacity-60 bg-[radial-gradient(circle_at_center,#D4AF37_2px,transparent_2px)] bg-[length:24px_24px]" />
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-900 px-2 py-0.5 rounded-lg relative z-10">Digital Tasbih</h2>
        <div className="flex items-center space-x-3">
          <button
            onClick={toggleSound}
            className="text-slate-400 dark:text-slate-500 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors p-2 bg-white dark:bg-slate-900 rounded-full shadow-sm border border-slate-100 dark:border-slate-800 relative z-10"
            aria-label="Toggle sound"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
          <div className="text-xs font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950 px-3 py-1 rounded-full border border-emerald-100 dark:border-emerald-900/50 relative z-10">
            Total Dhikr: {totalCount.toLocaleString()}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between bg-white dark:bg-slate-800 rounded-2xl p-4 mb-8 border border-slate-100 dark:border-slate-700 shadow-sm relative z-10">
        <button 
          onClick={prevPhrase}
          className="p-2 text-slate-400 dark:text-slate-500 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors rounded-full hover:bg-emerald-50 dark:hover:bg-slate-700"
          aria-label="Previous phrase"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        
        <div className="text-center px-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePhraseIndex}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <div className="text-2xl font-bold text-emerald-900 dark:text-emerald-400 mb-1" dir="rtl">
                {currentPhrase.ar}
              </div>
              <div className="text-sm font-medium text-slate-500 dark:text-slate-400">
                {currentPhrase.en}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <button 
          onClick={nextPhrase}
          className="p-2 text-slate-400 dark:text-slate-500 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors rounded-full hover:bg-emerald-50 dark:hover:bg-slate-700"
          aria-label="Next phrase"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      <div className="flex flex-col items-center justify-center space-y-8">
        <div className="relative bg-white dark:bg-slate-900 rounded-full p-2 shadow-sm">
          {/* Circular Progress Indicator */}
          <svg className="w-64 h-64 transform -rotate-90">
            <circle
              cx="128"
              cy="128"
              r="120"
              fill="none"
              stroke="currentColor"
              className="text-slate-100 dark:text-slate-800 transition-colors"
              strokeWidth="12"
            />
            <circle
              cx="128"
              cy="128"
              r="120"
              fill="none"
              stroke={isComplete ? "#10b981" : "#34d399"}
              strokeWidth="12"
              strokeDasharray={2 * Math.PI * 120}
              strokeDashoffset={2 * Math.PI * 120 * (1 - progress / 100)}
              className="transition-all duration-300 ease-out"
              strokeLinecap="round"
            />
          </svg>
          
          <button
            onClick={handleIncrement}
            className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 
                     w-52 h-52 bg-white dark:bg-slate-900 rounded-full shadow-lg border-4 border-emerald-50 dark:border-slate-800
                     flex flex-col items-center justify-center
                     active:scale-95 transition-all duration-150 group"
          >
            <span className={`text-6xl font-bold transition-colors ${isComplete ? 'text-emerald-500 dark:text-emerald-400' : 'text-slate-800 dark:text-slate-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400'}`}>
              {count}
            </span>
            <span className="text-sm font-medium text-slate-400 dark:text-slate-500 mt-2">
              / {currentPhrase.target}
            </span>
          </button>
        </div>

        <div className="flex justify-center w-full">
          <button
            onClick={handleReset}
            disabled={count === 0}
            className="flex items-center space-x-2 px-4 py-2 rounded-full text-sm font-medium
                     text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 bg-white dark:bg-slate-800 shadow-sm border border-slate-100 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all
                     disabled:opacity-50 disabled:cursor-not-allowed relative z-10"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset Count</span>
          </button>
        </div>
      </div>
    </div>
  );
}
