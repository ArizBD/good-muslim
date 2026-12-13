/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { PrayerTimes } from './components/PrayerTimes';
import { Tasbih } from './components/Tasbih';
import { LocationSearchModal } from './components/LocationSearchModal';
import { IslamicCalendar } from './components/IslamicCalendar';
import { QuranReader } from './components/QuranReader';
import { DailyDuas } from './components/DailyDuas';
import { IslamicChat } from './components/IslamicChat';
import { KidsIslamicStories } from './components/KidsIslamicStories';
import { Moon, Sun } from 'lucide-react';
import type { LocationData } from './types';

export default function App() {
  const [location, setLocation] = useState<LocationData>({ city: 'Mecca', country: 'Saudi Arabia' });
  const [loadingLocation, setLoadingLocation] = useState(true);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    // Check local storage or system preference on mount
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
      setIsDarkMode(true);
      document.documentElement.classList.add('dark');
    } else {
      setIsDarkMode(false);
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const toggleDarkMode = () => {
    const newTheme = !isDarkMode ? 'dark' : 'light';
    setIsDarkMode(!isDarkMode);
    localStorage.setItem('theme', newTheme);
    
    if (newTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  useEffect(() => {
    async function detectLocation() {
      try {
        const res = await fetch('https://ipapi.co/json/');
        if (!res.ok) throw new Error('Failed to fetch location');
        const data = await res.json();
        
        if (data.city && data.country_name) {
          setLocation({
            city: data.city,
            country: data.country_name,
            latitude: data.latitude,
            longitude: data.longitude
          });
        }
      } catch (err) {
        console.warn('Could not detect location, falling back to default', err);
      } finally {
        setLoadingLocation(false);
      }
    }

    detectLocation();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-sans selection:bg-emerald-200 selection:text-emerald-900 transition-colors duration-300 relative z-0">
      {/* Golden Stripes Background */}
      <div 
        className="fixed inset-0 z-[-1] pointer-events-none opacity-[0.12] dark:opacity-[0.2]"
        style={{
          backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 20px, #BF953F 20px, #FCF6BA 25px, #B38728 30px, #FBF5B7 35px, #AA771C 40px)'
        }}
      />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Header */}
        <header className="flex items-center justify-between mb-10">
          <div className="flex items-center space-x-3">
            <div className="bg-emerald-600 p-2.5 rounded-xl shadow-sm shadow-emerald-200 dark:shadow-none">
              <Moon className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100 tracking-tight">GOOD MUSLIM!</h1>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Islamic Companion</p>
            </div>
          </div>

          <button
            onClick={toggleDarkMode}
            className="p-2.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors"
            aria-label="Toggle Dark Mode"
          >
            {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
        </header>

        {/* Main Content Grid */}
        <main className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Prayer Times & Calendar (spans 2 columns on lg) */}
          <div className="lg:col-span-2 space-y-8">
            <section>
              {loadingLocation ? (
                <div className="bg-white rounded-3xl p-6 shadow-sm border border-emerald-50 min-h-[400px] flex flex-col items-center justify-center animate-pulse">
                  <div className="w-10 h-10 bg-emerald-100 rounded-full mb-4"></div>
                  <div className="h-4 bg-slate-200 rounded w-48 mb-2"></div>
                  <div className="h-3 bg-slate-100 rounded w-32"></div>
                </div>
              ) : (
                <PrayerTimes 
                  location={location} 
                  onOpenLocationModal={() => setIsLocationModalOpen(true)} 
                />
              )}
            </section>
            
            <section>
              {!loadingLocation && <IslamicCalendar location={location} />}
            </section>

            <section>
              <KidsIslamicStories />
            </section>
          </div>

          {/* Right Column: Utilities (Tasbih) */}
          <div className="space-y-8">
            <section>
              <Tasbih />
            </section>

            <section>
              <DailyDuas />
            </section>
            
            <section>
              <IslamicChat />
            </section>
          </div>
          
        </main>
        
        {/* Full Width Quran Section */}
        <section className="mt-8">
          <QuranReader />
        </section>
      </div>

      <LocationSearchModal
        isOpen={isLocationModalOpen}
        onClose={() => setIsLocationModalOpen(false)}
        onSelect={(newLocation) => {
          setLocation(newLocation);
          setIsLocationModalOpen(false);
        }}
      />
    </div>
  );
}
