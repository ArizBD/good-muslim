import { useState, useEffect, useRef } from 'react';
import { BookOpen, Search, ArrowLeft, Loader2, Info, Play, Pause, Volume2, Settings2, Bookmark, BookmarkCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Surah {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: string;
}

interface CombinedAyah {
  number: number;
  numberInSurah: number;
  arabicText: string;
  translationText: string;
  audioUrl: string;
}

interface CombinedSurah {
  number: number;
  name: string;
  englishName: string;
  revelationType: string;
  numberOfAyahs: number;
  ayahs: CombinedAyah[];
}

interface SavedBookmark {
  surahNumber: number;
  ayahNumberInSurah: number;
  surahName: string;
  surahEnglishName: string;
}

const TRANSLATIONS = [
  { id: 'en.sahih', name: 'Sahih International' },
  { id: 'en.yusufali', name: 'Yusuf Ali' },
  { id: 'en.pickthall', name: 'Marmaduke Pickthall' },
  { id: 'en.asad', name: 'Muhammad Asad' }
];

const RECITERS = [
  { id: 'ar.alafasy', name: 'Mishary Rashid Alafasy' },
  { id: 'ar.abdulbasitmurattal', name: 'Abdul Basit (Murattal)' },
  { id: 'ar.husary', name: 'Mahmoud Khalil Al-Husary' },
  { id: 'ar.mahermuaiqly', name: 'Maher Al Muaiqly' }
];

export function QuranReader() {
  const [surahs, setSurahs] = useState<Surah[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [selectedSurah, setSelectedSurah] = useState<number | null>(null);
  const [translationId, setTranslationId] = useState('en.sahih');
  const [reciterId, setReciterId] = useState('ar.alafasy');
  
  const [surahContent, setSurahContent] = useState<CombinedSurah | null>(null);
  const [loadingSurah, setLoadingSurah] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [showSettings, setShowSettings] = useState(false);
  
  const [bookmarks, setBookmarks] = useState<SavedBookmark[]>([]);
  const [jumpToAyah, setJumpToAyah] = useState<number | null>(null);

  // Audio state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playingAyahIndex, setPlayingAyahIndex] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const ayahRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('quran_bookmarks');
    if (saved) {
      try {
        setBookmarks(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse bookmarks', e);
      }
    }
  }, []);

  const toggleBookmark = (ayahNumberInSurah: number) => {
    if (!surahContent) return;
    
    setBookmarks(prev => {
      const exists = prev.find(b => b.surahNumber === surahContent.number && b.ayahNumberInSurah === ayahNumberInSurah);
      let newBookmarks;
      if (exists) {
        newBookmarks = prev.filter(b => !(b.surahNumber === surahContent.number && b.ayahNumberInSurah === ayahNumberInSurah));
      } else {
        newBookmarks = [...prev, {
          surahNumber: surahContent.number,
          ayahNumberInSurah,
          surahName: surahContent.name,
          surahEnglishName: surahContent.englishName
        }];
      }
      localStorage.setItem('quran_bookmarks', JSON.stringify(newBookmarks));
      return newBookmarks;
    });
  };

  const handleBookmarkClick = (bookmark: SavedBookmark) => {
    setSelectedSurah(bookmark.surahNumber);
    setJumpToAyah(bookmark.ayahNumberInSurah);
  };

  useEffect(() => {
    async function fetchSurahs() {
      try {
        const res = await fetch('https://api.alquran.cloud/v1/surah');
        if (!res.ok) throw new Error('Failed to fetch surahs');
        const data = await res.json();
        setSurahs(data.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    }
    fetchSurahs();
  }, []);

  useEffect(() => {
    async function fetchSurahContent() {
      if (!selectedSurah) {
        setSurahContent(null);
        stopAudio();
        return;
      }
      
      setLoadingSurah(true);
      setError(null);
      stopAudio();
      
      try {
        const res = await fetch(`https://api.alquran.cloud/v1/surah/${selectedSurah}/editions/quran-uthmani,${translationId},${reciterId}`);
        if (!res.ok) throw new Error('Failed to fetch surah content');
        const data = await res.json();
        
        const arabicEd = data.data[0];
        const transEd = data.data[1];
        const audioEd = data.data[2];
        
        const combinedAyahs: CombinedAyah[] = arabicEd.ayahs.map((ayah: any, idx: number) => {
          let arabicText = ayah.text;
          // Clean up Bismillah from beginning of verse (except for Al-Fatihah)
          if (ayah.numberInSurah === 1 && selectedSurah !== 1 && selectedSurah !== 9) {
            arabicText = arabicText.replace('بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ', '');
            arabicText = arabicText.replace('بِسۡمِ ٱللَّهِ ٱلرَّحۡمَـٰنِ ٱلرَّحِیمِ', '');
            arabicText = arabicText.replace('بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', '');
            arabicText = arabicText.replace(/^بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ\s*/, '');
            arabicText = arabicText.trim();
          }
          
          return {
            number: ayah.number,
            numberInSurah: ayah.numberInSurah,
            arabicText: arabicText,
            translationText: transEd.ayahs[idx].text,
            audioUrl: audioEd.ayahs[idx].audio
          };
        });
        
        setSurahContent({
          number: arabicEd.number,
          name: arabicEd.name,
          englishName: arabicEd.englishName,
          revelationType: arabicEd.revelationType,
          numberOfAyahs: arabicEd.numberOfAyahs,
          ayahs: combinedAyahs
        });
        
        // Reset refs array
        ayahRefs.current = new Array(combinedAyahs.length).fill(null);
        
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoadingSurah(false);
      }
    }
    fetchSurahContent();
  }, [selectedSurah, translationId, reciterId]);

  useEffect(() => {
    if (surahContent && jumpToAyah !== null) {
      // Find the index of the ayah to jump to
      const index = surahContent.ayahs.findIndex(a => a.numberInSurah === jumpToAyah);
      if (index !== -1) {
        setTimeout(() => {
          ayahRefs.current[index]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          setJumpToAyah(null);
        }, 300);
      }
    }
  }, [surahContent, jumpToAyah]);

  // Audio handlers
  const playAyah = (index: number) => {
    if (!surahContent) return;
    
    if (playingAyahIndex === index && isPlaying) {
      audioRef.current?.pause();
      setIsPlaying(false);
      return;
    }
    
    if (playingAyahIndex === index && !isPlaying) {
      audioRef.current?.play().then(() => setIsPlaying(true)).catch(console.error);
      return;
    }
    
    if (audioRef.current) {
      audioRef.current.pause();
    }
    
    const audio = new Audio(surahContent.ayahs[index].audioUrl);
    audioRef.current = audio;
    setPlayingAyahIndex(index);
    
    audio.onended = () => {
      // Auto play next ayah
      if (index + 1 < surahContent.ayahs.length) {
        playAyah(index + 1);
        // Scroll to next ayah
        setTimeout(() => {
          ayahRefs.current[index + 1]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 100);
      } else {
        setIsPlaying(false);
        setPlayingAyahIndex(null);
      }
    };
    
    audio.play().then(() => setIsPlaying(true)).catch(console.error);
  };
  
  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsPlaying(false);
    setPlayingAyahIndex(null);
  };
  
  // Clean up audio on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  const filteredSurahs = surahs.filter(surah => 
    surah.englishName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    surah.englishNameTranslation.toLowerCase().includes(searchQuery.toLowerCase()) ||
    surah.name.includes(searchQuery)
  );

  if (loading && surahs.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 shadow-sm border border-emerald-50 dark:border-slate-800 min-h-[500px] flex items-center justify-center transition-colors">
        <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl overflow-hidden shadow-sm border border-emerald-50 dark:border-slate-800 relative z-0 min-h-[700px] max-h-[85vh] flex flex-col transition-colors">
      <div className="absolute inset-0 z-[-1] pointer-events-none opacity-40 dark:opacity-60 bg-[radial-gradient(circle_at_center,#D4AF37_2px,transparent_2px)] bg-[length:24px_24px]" />
      <AnimatePresence mode="wait">
        {!selectedSurah ? (
          <motion.div 
            key="index"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="flex-1 flex flex-col h-full absolute inset-0 bg-transparent"
          >
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md sticky top-0 z-10">
              <div className="flex items-center space-x-3 mb-6 relative z-10">
                <div className="bg-emerald-50 dark:bg-emerald-950/50 p-2.5 rounded-xl text-emerald-600 dark:text-emerald-400 shadow-sm border border-emerald-100 dark:border-slate-800">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div className="bg-white dark:bg-slate-900 px-3 py-1.5 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800">
                  <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Holy Quran</h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Read all 114 Surahs</p>
                </div>
              </div>
              
              <div className="relative shadow-sm rounded-xl z-10">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500" />
                <input
                  type="text"
                  placeholder="Search Surah by name or translation..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-slate-800 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500 text-sm transition-colors"
                />
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-2 scrollbar-thin scrollbar-thumb-emerald-100 dark:scrollbar-thumb-slate-700">
              {bookmarks.length > 0 && !searchQuery && (
                <div className="mb-8">
                  <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3 px-2">Bookmarks</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {bookmarks.map((bookmark) => (
                      <button
                        key={`${bookmark.surahNumber}-${bookmark.ayahNumberInSurah}`}
                        onClick={() => handleBookmarkClick(bookmark)}
                        className="flex items-center space-x-3 p-3 bg-white dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-2xl transition-colors text-left group shadow-sm relative z-10"
                      >
                        <div className="bg-white dark:bg-emerald-900 p-2 rounded-xl text-emerald-600 dark:text-emerald-400 shadow-sm group-hover:scale-105 transition-transform">
                          <Bookmark className="w-4 h-4 fill-emerald-600 dark:fill-emerald-400" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-emerald-900 dark:text-emerald-400 text-sm">{bookmark.surahEnglishName}</h4>
                          <p className="text-xs text-emerald-700 dark:text-emerald-500">Surah {bookmark.surahNumber}, Ayah {bookmark.ayahNumberInSurah}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {filteredSurahs.length === 0 ? (
                <div className="text-center p-8 text-slate-500 dark:text-slate-400">No Surahs found matching "{searchQuery}"</div>
              ) : (
                <>
                  {!searchQuery && bookmarks.length > 0 && (
                    <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3 px-2">All Surahs</h3>
                  )}
                  {filteredSurahs.map((surah) => (
                    <button
                      key={surah.number}
                      onClick={() => setSelectedSurah(surah.number)}
                      className="w-full flex items-center justify-between p-4 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 hover:border-emerald-200 dark:hover:border-emerald-700 shadow-sm hover:shadow transition-colors rounded-2xl group text-left relative z-10"
                    >
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-800 group-hover:bg-white dark:group-hover:bg-slate-700 flex items-center justify-center text-sm font-bold text-slate-400 dark:text-slate-500 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                          {surah.number}
                        </div>
                        <div>
                          <h3 className="font-semibold text-slate-800 dark:text-slate-200 group-hover:text-emerald-900 dark:group-hover:text-emerald-400">{surah.englishName}</h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400">{surah.englishNameTranslation} • {surah.numberOfAyahs} Ayahs</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-lg text-emerald-900 dark:text-emerald-500 font-arabic" dir="rtl">{surah.name}</div>
                        <div className="text-xs text-slate-400 dark:text-slate-500 uppercase tracking-wider">{surah.revelationType}</div>
                      </div>
                    </button>
                  ))}
                </>
              )}
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="content"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="flex-1 flex flex-col h-full absolute inset-0 bg-transparent"
          >
            <div className="p-4 sm:p-6 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md sticky top-0 z-20 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <button 
                  onClick={() => setSelectedSurah(null)}
                  className="flex items-center space-x-2 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 px-3 py-2 rounded-lg transition-colors text-sm font-medium"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span className="hidden sm:inline">Back</span>
                </button>
                
                {surahContent && (
                  <div className="text-center flex-1 mx-4">
                    <h2 className="font-bold text-slate-800 dark:text-slate-100">{surahContent.englishName}</h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Surah {surahContent.number} • {surahContent.numberOfAyahs} Ayahs</p>
                  </div>
                )}
                
                <button
                  onClick={() => setShowSettings(!showSettings)}
                  className={`p-2 rounded-lg transition-colors ${showSettings ? 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-400' : 'bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                >
                  <Settings2 className="w-5 h-5" />
                </button>
              </div>
              
              <AnimatePresence>
                {showSettings && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Translation</label>
                        <select 
                          value={translationId}
                          onChange={(e) => setTranslationId(e.target.value)}
                          className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-sm rounded-xl px-3 py-2 focus:ring-2 focus:ring-emerald-500 outline-none transition-colors"
                        >
                          {TRANSLATIONS.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Reciter</label>
                        <select 
                          value={reciterId}
                          onChange={(e) => setReciterId(e.target.value)}
                          className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-sm rounded-xl px-3 py-2 focus:ring-2 focus:ring-emerald-500 outline-none transition-colors"
                        >
                          {RECITERS.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                        </select>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-emerald-200 dark:scrollbar-thumb-slate-700 bg-transparent transition-colors">
              {loadingSurah ? (
                <div className="flex flex-col items-center justify-center h-64 text-emerald-600 dark:text-emerald-400">
                  <Loader2 className="w-8 h-8 animate-spin mb-4" />
                  <p className="text-sm font-medium">Loading Surah...</p>
                </div>
              ) : error ? (
                <div className="text-center text-red-500 dark:text-red-400 p-8 flex flex-col items-center">
                  <Info className="w-8 h-8 mb-2" />
                  {error}
                </div>
              ) : surahContent ? (
                <div className="max-w-3xl mx-auto p-4 sm:p-8">
                  <div className="text-center mb-12">
                    <h1 className="text-5xl sm:text-6xl font-bold text-emerald-950 dark:text-emerald-50 mb-6 leading-tight font-arabic" dir="rtl">
                      {surahContent.name}
                    </h1>
                    <div className="inline-flex items-center justify-center space-x-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-300 px-5 py-2 rounded-full text-xs font-semibold uppercase tracking-wider shadow-sm">
                      <span>{surahContent.revelationType}</span>
                      <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-600"></span>
                      <span>{surahContent.numberOfAyahs} Ayahs</span>
                    </div>
                    
                    <div className="mt-8">
                      <button
                        onClick={() => playAyah(playingAyahIndex ?? 0)}
                        className="inline-flex items-center justify-center space-x-2 bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600 text-white px-6 py-3 rounded-xl font-medium transition-colors shadow-md shadow-emerald-200 dark:shadow-none"
                      >
                        {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-1" />}
                        <span>{isPlaying ? 'Pause Recitation' : 'Play Surah'}</span>
                      </button>
                    </div>
                  </div>
                  
                  {surahContent.number !== 1 && surahContent.number !== 9 && (
                    <div className="text-center mb-16 py-8 border-y border-emerald-50 dark:border-slate-800">
                      <p className="text-3xl sm:text-4xl text-slate-800 dark:text-slate-200 font-arabic" dir="rtl">
                        بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
                      </p>
                    </div>
                  )}

                  <div className="space-y-12 pb-24">
                    {surahContent.ayahs.map((ayah, index) => {
                      const isAyahPlaying = playingAyahIndex === index;
                      
                      return (
                        <div 
                          key={ayah.number} 
                          ref={(el) => { ayahRefs.current[index] = el; }}
                          className={`relative p-6 rounded-3xl transition-all duration-300 border ${
                            isAyahPlaying 
                              ? 'bg-emerald-50/80 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900/50 shadow-md shadow-emerald-100/50 dark:shadow-none backdrop-blur-sm' 
                              : 'bg-white/60 dark:bg-slate-900/60 backdrop-blur-sm border-transparent hover:border-slate-100/50 dark:hover:border-slate-800/50 hover:bg-slate-50/60 dark:hover:bg-slate-800/40'
                          }`}
                        >
                          {/* Ayah Actions header */}
                          <div className="flex items-center justify-between mb-8">
                            <div className="flex items-center space-x-2">
                              <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-400 text-sm font-bold shadow-sm">
                                {ayah.numberInSurah}
                              </span>
                            </div>
                            
                            <div className="flex items-center space-x-2">
                              <button
                                onClick={() => toggleBookmark(ayah.numberInSurah)}
                                className={`p-2.5 rounded-full transition-colors shadow-sm border ${
                                  bookmarks.some(b => b.surahNumber === surahContent.number && b.ayahNumberInSurah === ayah.numberInSurah)
                                    ? 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/50 hover:bg-emerald-200 dark:hover:bg-emerald-800'
                                    : 'bg-white dark:bg-slate-800 text-slate-400 dark:text-slate-500 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-slate-700 border-slate-100 dark:border-slate-700'
                                }`}
                                title="Bookmark Ayah"
                              >
                                {bookmarks.some(b => b.surahNumber === surahContent.number && b.ayahNumberInSurah === ayah.numberInSurah) 
                                  ? <BookmarkCheck className="w-4 h-4" /> 
                                  : <Bookmark className="w-4 h-4" />
                                }
                              </button>
                              <button
                                onClick={() => playAyah(index)}
                                className={`p-2.5 rounded-full transition-colors shadow-sm ${
                                  isAyahPlaying
                                    ? 'bg-emerald-600 dark:bg-emerald-500 text-white hover:bg-emerald-700 dark:hover:bg-emerald-600 border border-emerald-600 dark:border-emerald-500'
                                    : 'bg-white dark:bg-slate-800 text-slate-400 dark:text-slate-500 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-slate-700 border border-slate-100 dark:border-slate-700'
                                }`}
                                title="Play Ayah"
                              >
                                {isAyahPlaying && isPlaying ? <Pause className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                              </button>
                            </div>
                          </div>

                          {/* Arabic Text */}
                          <div className="mb-6">
                            <p 
                              className="text-3xl sm:text-4xl leading-[2.5] text-slate-900 dark:text-emerald-400 text-right font-arabic"
                              dir="rtl"
                            >
                              {ayah.arabicText}
                            </p>
                          </div>
                          
                          {/* Divider */}
                          <div className="w-full h-px bg-gradient-to-r from-transparent via-slate-200 dark:via-slate-700 to-transparent my-6 opacity-50"></div>
                          
                          {/* Translation Text */}
                          <div className="prose prose-slate dark:prose-invert max-w-none">
                            <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-lg font-medium">
                              {ayah.translationText}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : null}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
