import { useState, useEffect, useRef } from 'react';
import { Search, X, MapPin } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import type { LocationData } from '../types';

interface LocationSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (location: LocationData) => void;
}

export function LocationSearchModal({ isOpen, onClose, onSelect }: LocationSearchModalProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<LocationData[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    } else {
      setQuery('');
      setResults([]);
    }
  }, [isOpen]);

  useEffect(() => {
    const searchTimer = setTimeout(async () => {
      if (!query.trim()) {
        setResults([]);
        return;
      }

      setLoading(true);
      try {
        const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=10&language=en&format=json`);
        const data = await res.json();
        
        if (data.results) {
          const uniqueLocations = new Map<string, LocationData>();
          data.results.forEach((item: any) => {
            const key = `${item.name}-${item.country}`;
            if (!uniqueLocations.has(key) && item.name && item.country) {
              uniqueLocations.set(key, {
                city: item.name,
                country: item.country,
                latitude: item.latitude,
                longitude: item.longitude
              });
            }
          });
          setResults(Array.from(uniqueLocations.values()));
        } else {
          setResults([]);
        }
      } catch (err) {
        console.error('Search error:', err);
      } finally {
        setLoading(false);
      }
    }, 500);

    return () => clearTimeout(searchTimer);
  }, [query]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-xl z-50 overflow-hidden border border-transparent dark:border-slate-800"
          >
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h2 className="font-semibold text-slate-800 dark:text-slate-100">Search Location</h2>
              <button
                onClick={onClose}
                className="p-2 text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 rounded-full hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-slate-500" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Type any city in the world..."
                  className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-800/50 border-none rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-slate-800 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-colors"
                />
              </div>

              <div className="mt-4 max-h-[300px] overflow-y-auto scrollbar-thin scrollbar-thumb-emerald-100 dark:scrollbar-thumb-slate-700">
                {loading && (
                  <div className="flex justify-center p-4">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-emerald-500"></div>
                  </div>
                )}
                
                {!loading && query && results.length === 0 && (
                  <div className="text-center p-4 text-slate-500 dark:text-slate-400">
                    No cities found. Try another search.
                  </div>
                )}

                {!loading && results.map((result, idx) => (
                  <button
                    key={`${result.city}-${result.country}-${idx}`}
                    onClick={() => {
                      onSelect(result);
                      onClose();
                    }}
                    className="w-full flex items-center space-x-3 p-3 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 rounded-xl transition-colors text-left"
                  >
                    <div className="bg-emerald-100 dark:bg-emerald-900/50 p-2 rounded-lg text-emerald-600 dark:text-emerald-400">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-medium text-slate-800 dark:text-slate-200">{result.city}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{result.country}</p>
                    </div>
                  </button>
                ))}
                
                {!query && (
                  <div className="text-center p-8 text-slate-400 dark:text-slate-500 text-sm">
                    Enter a city name above to find its prayer times.
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
