import { useState, useEffect, useRef } from 'react';
import { MapPin, Clock, Moon, Sunrise, Sun, Sunset, AlertCircle, Volume2, VolumeX, ChevronDown } from 'lucide-react';
import { motion } from 'motion/react';
import type { AladhanResponse, LocationData } from '../types';

interface PrayerTimesProps {
  location: LocationData;
  onOpenLocationModal?: () => void;
}

export function PrayerTimes({ location, onOpenLocationModal }: PrayerTimesProps) {
  const [data, setData] = useState<AladhanResponse['data'] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [isAudioEnabled, setIsAudioEnabled] = useState(false);
  const [isAdhanPlaying, setIsAdhanPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    audioRef.current = new Audio('https://download.quranicaudio.com/adhan/makkah.mp3');
    audioRef.current.addEventListener('ended', () => setIsAdhanPlaying(false));
    return () => {
      audioRef.current?.removeEventListener('ended', () => setIsAdhanPlaying(false));
    };
  }, []);

  const toggleAudio = () => {
    if (!isAudioEnabled) {
      setIsAudioEnabled(true);
      // Play and pause immediately to unlock audio playback in the browser
      audioRef.current?.play().then(() => {
        audioRef.current?.pause();
        if (audioRef.current) audioRef.current.currentTime = 0;
      }).catch(console.error);
    } else {
      setIsAudioEnabled(false);
      audioRef.current?.pause();
      if (audioRef.current) audioRef.current.currentTime = 0;
      setIsAdhanPlaying(false);
    }
  };

  useEffect(() => {
    async function fetchTimes() {
      if (!location.city || !location.country) return;
      
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(
          `https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(location.city)}&country=${encodeURIComponent(location.country)}&method=2`
        );
        if (!res.ok) throw new Error('Failed to fetch prayer times');
        const json: AladhanResponse = await res.json();
        setData(json.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error occurred');
      } finally {
        setLoading(false);
      }
    }

    fetchTimes();
  }, [location]);

  // Check for prayer times every second
  useEffect(() => {
    if (!data) return;
    
    const interval = setInterval(() => {
      const now = new Date();
      const currentHours = now.getHours();
      const currentMinutes = now.getMinutes();
      const currentSeconds = now.getSeconds();
      const currentTimeStr = `${currentHours.toString().padStart(2, '0')}:${currentMinutes.toString().padStart(2, '0')}`;
      
      const { timings } = data;
      // Sunrise is not typically when Adhan is called
      const prayers = [
        { name: 'Fajr', time: timings.Fajr },
        { name: 'Dhuhr', time: timings.Dhuhr },
        { name: 'Asr', time: timings.Asr },
        { name: 'Maghrib', time: timings.Maghrib },
        { name: 'Isha', time: timings.Isha }
      ];
      
      const isPrayerTime = prayers.some(p => p.time === currentTimeStr);
      
      if (isPrayerTime && currentSeconds === 0 && isAudioEnabled) {
        if (audioRef.current) {
          audioRef.current.currentTime = 0;
          audioRef.current.play().then(() => setIsAdhanPlaying(true)).catch(console.error);
        }
      }
    }, 1000);
    
    return () => clearInterval(interval);
  }, [data, isAudioEnabled]);

  const formatTime = (time24: string) => {
    const [hoursStr, minutes] = time24.split(':');
    let hours = parseInt(hoursStr, 10);
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12;
    return `${hours}:${minutes} ${ampm}`;
  };

  const getNextPrayer = (timings: any) => {
    const now = new Date();
    const currentHours = now.getHours();
    const currentMinutes = now.getMinutes();
    const currentTimeStr = `${currentHours.toString().padStart(2, '0')}:${currentMinutes.toString().padStart(2, '0')}`;
    
    const prayers = [
      { name: 'Fajr', time: timings.Fajr },
      { name: 'Sunrise', time: timings.Sunrise },
      { name: 'Dhuhr', time: timings.Dhuhr },
      { name: 'Asr', time: timings.Asr },
      { name: 'Maghrib', time: timings.Maghrib },
      { name: 'Isha', time: timings.Isha }
    ];

    for (const prayer of prayers) {
      if (currentTimeStr < prayer.time) {
        return prayer;
      }
    }
    return { name: 'Fajr', time: timings.Fajr, nextDay: true };
  };

  if (loading) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-emerald-50 dark:border-slate-800 min-h-[400px] flex items-center justify-center transition-colors">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-red-50 dark:border-red-900/30 min-h-[400px] flex flex-col items-center justify-center text-center transition-colors">
        <AlertCircle className="w-12 h-12 text-red-400 mb-4" />
        <h3 className="text-lg font-medium text-slate-800 dark:text-slate-200 mb-2">Unable to load times</h3>
        <p className="text-slate-500 dark:text-slate-400 text-sm max-w-[250px]">{error || 'Could not fetch prayer times for this location.'}</p>
        <button 
          onClick={onOpenLocationModal}
          className="mt-4 px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg text-sm font-medium transition-colors"
        >
          Try another location
        </button>
      </div>
    );
  }

  const { timings, date } = data;
  const nextPrayer = getNextPrayer(timings);

  const PRAYER_CARDS = [
    { name: 'Fajr', time: timings.Fajr, icon: <Moon className="w-5 h-5 text-indigo-400" /> },
    { name: 'Sunrise', time: timings.Sunrise, icon: <Sunrise className="w-5 h-5 text-orange-400" /> },
    { name: 'Dhuhr', time: timings.Dhuhr, icon: <Sun className="w-5 h-5 text-amber-500" /> },
    { name: 'Asr', time: timings.Asr, icon: <Sun className="w-5 h-5 text-amber-600" /> },
    { name: 'Maghrib', time: timings.Maghrib, icon: <Sunset className="w-5 h-5 text-orange-500" /> },
    { name: 'Isha', time: timings.Isha, icon: <Moon className="w-5 h-5 text-indigo-600" /> },
  ];

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-emerald-50 dark:border-slate-800 relative overflow-hidden z-0 transition-colors">
      <div className="absolute inset-0 z-[-1] pointer-events-none opacity-40 dark:opacity-60 bg-[radial-gradient(circle_at_center,#D4AF37_2px,transparent_2px)] bg-[length:24px_24px]" />
      {isAdhanPlaying && (
        <div className="absolute inset-0 bg-emerald-500/10 animate-pulse pointer-events-none" />
      )}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 space-y-4 sm:space-y-0">
        <div className="bg-white dark:bg-slate-900 p-2 rounded-xl relative z-10 shadow-sm">
          <button 
            onClick={onOpenLocationModal}
            className="flex items-center space-x-2 text-emerald-600 dark:text-emerald-400 mb-1 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 px-2 py-1 -ml-2 rounded-lg transition-colors group"
          >
            <MapPin className="w-4 h-4" />
            <span className="text-sm font-medium tracking-wide uppercase">
              {location.city}, {location.country}
            </span>
            <ChevronDown className="w-4 h-4 opacity-50 group-hover:opacity-100 transition-opacity" />
          </button>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
            {date.hijri.day} {date.hijri.month.en} {date.hijri.year}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {date.readable}
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={toggleAudio}
            className={`p-3 rounded-xl transition-colors ${
              isAudioEnabled 
                ? 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-200 dark:hover:bg-emerald-800/50' 
                : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
            title={isAudioEnabled ? "Disable Adhan Audio" : "Enable Adhan Audio"}
          >
            {isAudioEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
          </button>
          
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 flex items-center space-x-4 border border-slate-100 dark:border-slate-700 shadow-sm relative z-10">
            <div className="bg-emerald-100 dark:bg-emerald-900/50 p-2 rounded-full relative">
              {isAdhanPlaying && (
                <span className="absolute inset-0 rounded-full bg-emerald-400 dark:bg-emerald-500 animate-ping opacity-75"></span>
              )}
              <Clock className="w-5 h-5 text-emerald-700 dark:text-emerald-400 relative z-10" />
            </div>
            <div>
              <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400/80 uppercase tracking-wider mb-0.5">Next Prayer</p>
              <p className="text-lg font-bold text-emerald-950 dark:text-emerald-100">
                {nextPrayer.name} <span className="font-medium text-emerald-700 dark:text-emerald-400 text-sm ml-1">{formatTime(nextPrayer.time)}</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {PRAYER_CARDS.map((prayer, index) => {
          const isNext = nextPrayer.name === prayer.name && !('nextDay' in nextPrayer && nextPrayer.nextDay);
          return (
            <motion.div
              key={prayer.name}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`p-4 rounded-2xl flex flex-col justify-between transition-colors relative z-10 ${
                isNext 
                  ? 'bg-emerald-500 dark:bg-emerald-600 text-white shadow-md shadow-emerald-200 dark:shadow-none' 
                  : 'bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-100 dark:border-slate-700 shadow-sm'
              }`}
            >
              <div className="flex justify-between items-start mb-4">
                <span className={`font-medium ${isNext ? 'text-emerald-50' : 'text-slate-500 dark:text-slate-400'}`}>
                  {prayer.name}
                </span>
                <div className={isNext ? 'text-white' : ''}>
                  {prayer.icon}
                </div>
              </div>
              <div className={`text-xl font-bold ${isNext ? 'text-white' : 'text-slate-800 dark:text-slate-100'}`}>
                {formatTime(prayer.time)}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
