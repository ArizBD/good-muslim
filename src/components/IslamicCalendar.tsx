import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Info } from 'lucide-react';
import type { LocationData } from '../types';

interface IslamicCalendarProps {
  location: LocationData;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function IslamicCalendar({ location }: IslamicCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [calendarData, setCalendarData] = useState<any[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // State for the expanded day details
  const [selectedDay, setSelectedDay] = useState<any | null>(null);

  useEffect(() => {
    async function fetchCalendar() {
      if (!location.city || !location.country) return;
      
      const month = currentDate.getMonth() + 1;
      const year = currentDate.getFullYear();
      
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(
          `https://api.aladhan.com/v1/calendarByCity?city=${encodeURIComponent(location.city)}&country=${encodeURIComponent(location.country)}&method=2&month=${month}&year=${year}`
        );
        if (!res.ok) throw new Error('Failed to fetch calendar');
        const json = await res.json();
        setCalendarData(json.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error occurred');
      } finally {
        setLoading(false);
      }
    }

    fetchCalendar();
  }, [currentDate, location]);

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    setSelectedDay(null);
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    setSelectedDay(null);
  };
  
  const goToToday = () => {
    setCurrentDate(new Date());
    setSelectedDay(null);
  };

  // Build grid
  const getGrid = () => {
    if (!calendarData || calendarData.length === 0) return [];
    
    // Find the starting day of the week for the 1st
    // gregorian date: DD-MM-YYYY
    const firstDayStr = calendarData[0].date.gregorian.date;
    const [d, m, y] = firstDayStr.split('-');
    const firstDayDate = new Date(parseInt(y, 10), parseInt(m, 10) - 1, parseInt(d, 10));
    
    const startDayIndex = firstDayDate.getDay(); // 0 for Sunday
    
    const cells = [];
    // Pad start
    for (let i = 0; i < startDayIndex; i++) {
      cells.push(null);
    }
    
    // Fill days
    calendarData.forEach(day => cells.push(day));
    
    // Pad end (so total is multiple of 7)
    while (cells.length % 7 !== 0) {
      cells.push(null);
    }
    
    return cells;
  };

  const grid = getGrid();

  // Find unique Hijri months in this Gregorian month to display in header
  const getHijriMonthsStr = () => {
    if (!calendarData) return '';
    const hijriMonths = new Set<string>();
    const hijriYears = new Set<string>();
    calendarData.forEach(day => {
      hijriMonths.add(day.date.hijri.month.en);
      hijriYears.add(day.date.hijri.year);
    });
    return `${Array.from(hijriMonths).join(' / ')} ${Array.from(hijriYears).join(' / ')}`;
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-emerald-50 dark:border-slate-800 relative overflow-hidden z-0 transition-colors">
      <div className="absolute inset-0 z-[-1] pointer-events-none opacity-40 dark:opacity-60 bg-[radial-gradient(circle_at_center,#D4AF37_2px,transparent_2px)] bg-[length:24px_24px]" />
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 space-y-4 sm:space-y-0 relative z-10">
        <div className="flex items-center space-x-3 bg-white dark:bg-slate-900 p-2 rounded-xl shadow-sm">
          <div className="bg-emerald-50 dark:bg-emerald-950/50 p-2.5 rounded-xl text-emerald-600 dark:text-emerald-400">
            <CalendarIcon className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">
              {MONTHS[currentDate.getMonth()]} {currentDate.getFullYear()}
            </h2>
            <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400/80">
              {getHijriMonthsStr()}
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2 bg-white dark:bg-slate-900 p-1.5 rounded-xl shadow-sm">
          <button
            onClick={goToToday}
            className="px-3 py-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 rounded-lg transition-colors"
          >
            Today
          </button>
          <div className="h-4 w-px bg-slate-200 dark:bg-slate-700 mx-1"></div>
          <button 
            onClick={prevMonth}
            className="p-1.5 text-slate-400 dark:text-slate-500 hover:text-emerald-600 dark:hover:text-emerald-400 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-950/30 transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button 
            onClick={nextMonth}
            className="p-1.5 text-slate-400 dark:text-slate-500 hover:text-emerald-600 dark:hover:text-emerald-400 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-950/30 transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
      
      {loading ? (
        <div className="min-h-[300px] flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
        </div>
      ) : error ? (
        <div className="min-h-[300px] flex items-center justify-center text-slate-500 dark:text-slate-400 text-sm">
          {error}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-7 gap-1 sm:gap-2 mb-4">
            {WEEKDAYS.map(day => (
              <div key={day} className="text-center text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase py-2 bg-white dark:bg-slate-900 rounded-lg shadow-sm">
                {day}
              </div>
            ))}
            
            {grid.map((cell, idx) => {
              if (!cell) {
                return <div key={`empty-${idx}`} className="h-14 sm:h-20 rounded-xl bg-slate-50/50 dark:bg-slate-800/30"></div>;
              }
              
              const isToday = new Date().toDateString() === new Date(
                parseInt(cell.date.gregorian.year),
                parseInt(cell.date.gregorian.month.number) - 1,
                parseInt(cell.date.gregorian.day)
              ).toDateString();
              
              const hasHolidays = cell.date.hijri.holidays.length > 0;
              const isSelected = selectedDay === cell;
              
              return (
                <button
                  key={cell.date.gregorian.date}
                  onClick={() => setSelectedDay(isSelected ? null : cell)}
                  className={`
                    h-14 sm:h-20 flex flex-col items-center justify-center rounded-xl relative transition-all shadow-sm
                    ${isToday ? 'bg-emerald-500 dark:bg-emerald-600 text-white shadow-md shadow-emerald-200 dark:shadow-none' : 'bg-white dark:bg-slate-800 border hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200'}
                    ${isSelected && !isToday ? 'border-emerald-500 dark:border-emerald-400 ring-2 ring-emerald-100 dark:ring-emerald-900/50' : isToday ? 'border-transparent' : 'border-slate-100 dark:border-slate-700'}
                    ${hasHolidays && !isToday ? 'bg-amber-50 dark:bg-amber-900/40' : ''}
                  `}
                >
                  <span className={`text-sm sm:text-base font-bold ${isToday ? 'text-white' : 'text-slate-800 dark:text-slate-200'}`}>
                    {cell.date.gregorian.day}
                  </span>
                  <span className={`text-[10px] sm:text-xs font-medium ${isToday ? 'text-emerald-100' : 'text-slate-400 dark:text-slate-500'}`}>
                    {cell.date.hijri.day} {cell.date.hijri.month.en.substring(0,3)}
                  </span>
                  
                  {hasHolidays && (
                    <div className="absolute top-1 sm:top-1.5 right-1 sm:right-1.5">
                      <div className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full ${isToday ? 'bg-white' : 'bg-amber-500 dark:bg-amber-400'}`}></div>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
          
          {/* Selected Day Details */}
          {selectedDay && (
            <div className="mt-4 p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 flex flex-col sm:flex-row items-start sm:items-center space-y-3 sm:space-y-0 sm:space-x-4 animate-in fade-in slide-in-from-bottom-2 shadow-sm relative z-10">
              <div className="bg-emerald-50 dark:bg-emerald-900/30 p-3 rounded-xl shadow-sm border border-emerald-100 dark:border-emerald-800/50">
                <div className="text-center min-w-[3rem]">
                  <div className="text-xs font-medium text-emerald-600 dark:text-emerald-400 uppercase mb-1">{selectedDay.date.gregorian.weekday.en.substring(0,3)}</div>
                  <div className="text-2xl font-bold text-slate-800 dark:text-slate-100 leading-none mb-1">{selectedDay.date.gregorian.day}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{selectedDay.date.gregorian.month.en.substring(0,3)}</div>
                </div>
              </div>
              
              <div className="flex-1">
                <h4 className="text-lg font-bold text-emerald-950 dark:text-emerald-50 mb-1">
                  {selectedDay.date.hijri.day} {selectedDay.date.hijri.month.en} {selectedDay.date.hijri.year}
                </h4>
                <p className="text-sm text-emerald-700/80 dark:text-emerald-400/80 mb-2 font-medium" dir="rtl">
                  {selectedDay.date.hijri.day} {selectedDay.date.hijri.month.ar} {selectedDay.date.hijri.year}
                </p>
                
                {selectedDay.date.hijri.holidays.length > 0 ? (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {selectedDay.date.hijri.holidays.map((holiday: string, i: number) => (
                      <span key={i} className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-200">
                        {holiday}
                      </span>
                    ))}
                  </div>
                ) : (
                  <div className="flex items-center text-xs text-slate-500 dark:text-slate-400">
                    <Info className="w-3.5 h-3.5 mr-1" />
                    No major events on this day
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
