import { useState, useEffect, useMemo, useRef } from 'react';
import { 
  BookOpen, 
  Search, 
  ArrowLeft, 
  ChevronLeft, 
  ChevronRight, 
  Shuffle, 
  Heart, 
  Award,
  Play,
  Pause,
  Book,
  Sparkles,
  Volume2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import rawStories from '../data/kidsStories.json';

interface Story {
  id: string;
  category: string;
  title: string;
  description: string;
  content: string;
  lesson: string;
  badge: string;
  bgColor: string;
  borderColor: string;
  textColor: string;
}

const stories: Story[] = rawStories as Story[];

const CATEGORIES = [
  { id: 'all', name: '🌟 All 100 Stories', count: stories.length },
  { id: 'Prophets', name: '🕌 Prophets of Islam', count: stories.filter(s => s.category === 'Prophets').length },
  { id: 'Sahabah', name: '⚔️ Sahabah & Heroes', count: stories.filter(s => s.category === 'Sahabah').length },
  { id: 'Quranic Tales', name: '🌿 Quranic Tales', count: stories.filter(s => s.category === 'Quranic Tales').length },
  { id: 'Manners & Akhlaq', name: '🤲 Manners & Adab', count: stories.filter(s => s.category === 'Manners & Akhlaq').length },
  { id: 'Islamic Wonders', name: '✨ Islamic Wonders', count: stories.filter(s => s.category === 'Islamic Wonders').length },
];

export function KidsIslamicStories() {
  const [activeStory, setActiveStory] = useState<Story | null>(null);
  const [isReading, setIsReading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [favorites, setFavorites] = useState<string[]>([]);
  const [onlyFavorites, setOnlyFavorites] = useState<boolean>(false);
  const [fontSize, setFontSize] = useState<'normal' | 'large'>('normal');

  const speechSynthRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Auto-play when changing story, stop when unmounting
  useEffect(() => {
    if (activeStory) {
      window.speechSynthesis.cancel(); // clear previous
      const textToRead = `${activeStory.title}. ${activeStory.content}. Moral of the story: ${activeStory.lesson}.`;
      const utterance = new SpeechSynthesisUtterance(textToRead);
      utterance.onend = () => setIsReading(false);
      utterance.onerror = () => setIsReading(false);
      
      speechSynthRef.current = utterance;
      window.speechSynthesis.speak(utterance);
      setIsReading(true);
    }

    return () => {
      window.speechSynthesis.cancel();
      setIsReading(false);
    };
  }, [activeStory]);

  const toggleReading = () => {
    if (!activeStory) return;

    if (isReading) {
      window.speechSynthesis.cancel();
      setIsReading(false);
    } else {
      window.speechSynthesis.cancel(); // clear previous
      const textToRead = `${activeStory.title}. ${activeStory.content}. Moral of the story: ${activeStory.lesson}.`;
      const utterance = new SpeechSynthesisUtterance(textToRead);
      utterance.onend = () => setIsReading(false);
      utterance.onerror = () => setIsReading(false);
      
      speechSynthRef.current = utterance;
      window.speechSynthesis.speak(utterance);
      setIsReading(true);
    }
  };

  // Load favorites from local storage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('islamic_kids_favorites');
      if (saved) {
        setFavorites(JSON.parse(saved));
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  // Handle favorite toggle
  const toggleFavorite = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setFavorites(prev => {
      const next = prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id];
      localStorage.setItem('islamic_kids_favorites', JSON.stringify(next));
      return next;
    });
  };

  // Filtered stories
  const filteredStories = useMemo(() => {
    return stories.filter(story => {
      const matchesCategory = selectedCategory === 'all' || story.category === selectedCategory;
      const matchesSearch = 
        story.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        story.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        story.lesson.toLowerCase().includes(searchQuery.toLowerCase()) ||
        story.content.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesFav = !onlyFavorites || favorites.includes(story.id);
      return matchesCategory && matchesSearch && matchesFav;
    });
  }, [selectedCategory, searchQuery, onlyFavorites, favorites]);

  // Navigate to next / previous story
  const currentIndex = activeStory ? stories.findIndex(s => s.id === activeStory.id) : -1;
  const goToNextStory = () => {
    if (currentIndex >= 0 && currentIndex < stories.length - 1) {
      setActiveStory(stories[currentIndex + 1]);
    } else if (currentIndex === stories.length - 1) {
      setActiveStory(stories[0]);
    }
  };
  const goToPrevStory = () => {
    if (currentIndex > 0) {
      setActiveStory(stories[currentIndex - 1]);
    } else if (currentIndex === 0) {
      setActiveStory(stories[stories.length - 1]);
    }
  };

  const pickRandomStory = () => {
    const randomIndex = Math.floor(Math.random() * stories.length);
    setActiveStory(stories[randomIndex]);
  };

  return (
    <div id="kids-islamic-stories-container" className="bg-white dark:bg-slate-900 rounded-[2rem] p-6 shadow-sm border-[2px] border-emerald-100 dark:border-slate-800 relative overflow-hidden z-0 transition-colors">
      <div className="absolute inset-0 z-[-1] pointer-events-none opacity-25 dark:opacity-10 bg-[radial-gradient(circle_at_center,#10b981_2px,transparent_2px)] bg-[length:24px_24px]" />
      
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 relative z-10">
        <div className="flex items-center space-x-3.5">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-950/60 border-2 border-amber-200 dark:border-amber-800 flex items-center justify-center text-amber-600 dark:text-amber-400 shadow-sm">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">
                100 Islamic Audio Stories for Kids
              </h2>
              <span className="bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-xs font-bold px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-500" />
                Read & Listen
              </span>
            </div>
            <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400">
              Prophets, Sahabah heroes, Quranic parables, Duas & Sunnah manners
            </p>
          </div>
        </div>

        {/* Quick action buttons */}
        <div className="flex items-center gap-2">
          <button
            id="random-story-btn"
            onClick={pickRandomStory}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 hover:bg-amber-100 dark:hover:bg-amber-900/50 transition-colors shadow-sm"
            title="Play a random Islamic audio story"
          >
            <Shuffle className="w-4 h-4 text-amber-500" />
            <span>Surprise Me!</span>
          </button>
          
          <button
            id="toggle-favorites-filter-btn"
            onClick={() => setOnlyFavorites(prev => !prev)}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-colors shadow-sm ${
              onlyFavorites 
                ? 'bg-rose-500 text-white border-rose-600' 
                : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800/60 hover:bg-rose-100'
            }`}
          >
            <Heart className={`w-4 h-4 ${onlyFavorites ? 'fill-white text-white' : 'text-rose-500 fill-rose-500'}`} />
            <span>Favorites ({favorites.length})</span>
          </button>
        </div>
      </div>

      {/* Story Video / Reader View */}
      <AnimatePresence mode="wait">
        {activeStory ? (
          <motion.div 
            key="reader-view"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.2 }}
            className="relative z-10 space-y-4"
          >
            {/* Top Navigation Bar */}
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
              <button
                id="back-to-library-btn"
                onClick={() => setActiveStory(null)}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl text-xs sm:text-sm font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors shadow-sm border border-slate-200 dark:border-slate-700"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Story Library</span>
              </button>
            </div>

            {/* CLASSIC STORYBOOK MODE (Audio & Read) */}
            <div className={`rounded-3xl p-6 sm:p-8 border-2 ${activeStory.borderColor} ${activeStory.bgColor} shadow-lg transition-all relative overflow-hidden`}>
              <div className="flex items-center justify-between gap-3 mb-6 pb-4 border-b border-black/5 dark:border-white/10">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setFontSize(prev => prev === 'normal' ? 'large' : 'normal')}
                    className="px-2.5 py-1.5 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 hover:bg-slate-50 shadow-sm"
                  >
                    {fontSize === 'normal' ? 'Text: A+' : 'Text: A-'}
                  </button>
                  <button
                    onClick={toggleReading}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold shadow-sm flex items-center gap-1.5 transition-all ${
                      isReading
                        ? 'bg-rose-500 hover:bg-rose-600 text-white shadow-rose-500/20'
                        : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-500/20'
                    }`}
                  >
                    {isReading ? (
                      <>
                        <Pause className="w-3.5 h-3.5 fill-white" />
                        <span>Stop Reading</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>Read Aloud</span>
                      </>
                    )}
                  </button>
                </div>

                <button
                  onClick={() => toggleFavorite(activeStory.id)}
                  className="p-2 bg-white dark:bg-slate-800 text-rose-500 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors shadow-sm"
                  title={favorites.includes(activeStory.id) ? "Remove from Favorites" : "Add to Favorites"}
                >
                  <Heart className={`w-5 h-5 ${favorites.includes(activeStory.id) ? 'fill-rose-500' : ''}`} />
                </button>
              </div>

              <div className="max-w-3xl mx-auto space-y-6 text-center sm:text-left">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <span className="px-3 py-1 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-full text-xs font-bold text-slate-700 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700 shadow-sm">
                    {activeStory.badge}
                  </span>
                  <span className="px-3 py-1 bg-emerald-100/80 dark:bg-emerald-950/80 rounded-full text-xs font-bold text-emerald-700 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800">
                    Category: {activeStory.category}
                  </span>
                </div>

                <h3 className={`text-3xl sm:text-4xl font-black ${activeStory.textColor} tracking-tight`}>
                  {activeStory.title}
                </h3>

                <div className={`font-medium text-slate-800 dark:text-slate-200 leading-relaxed space-y-4 ${
                  fontSize === 'large' ? 'text-xl sm:text-2xl' : 'text-lg sm:text-xl'
                }`}>
                  {activeStory.content.split('\n').map((paragraph, idx) => (
                    paragraph.trim() ? <p key={idx}>{paragraph}</p> : null
                  ))}
                </div>

                {/* Moral / Akhlaq Lesson Box */}
                <div className="bg-white/90 dark:bg-slate-800/90 backdrop-blur-md rounded-2xl p-4 sm:p-5 border border-slate-200/80 dark:border-slate-700 shadow-sm flex items-start gap-3.5 text-left">
                  <div className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                    <Award className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-black uppercase tracking-wider text-amber-700 dark:text-amber-400 mb-0.5">
                      Islamic Moral & Lesson for Kids
                    </h4>
                    <p className="text-base sm:text-lg font-semibold text-slate-700 dark:text-slate-300">
                      {activeStory.lesson}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between mt-8 pt-6 border-t border-black/5 dark:border-white/10">
                <button
                  onClick={goToPrevStory}
                  className="flex items-center gap-1.5 px-4 py-2.5 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl text-xs sm:text-sm font-bold hover:bg-slate-50 transition-colors shadow-sm border border-slate-200 dark:border-slate-700"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>

                <span className="text-xs font-bold text-slate-400 dark:text-slate-500">
                  Story {currentIndex + 1} of {stories.length}
                </span>

                <button
                  onClick={goToNextStory}
                  className="flex items-center gap-1.5 px-4 py-2.5 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl text-xs sm:text-sm font-bold hover:bg-slate-50 transition-colors shadow-sm border border-slate-200 dark:border-slate-700"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        ) : (
          <div key="library-view" className="relative z-10 space-y-4">
            {/* Search Bar & Category Pills */}
            <div className="flex flex-col md:flex-row gap-3">
              {/* Search input */}
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="story-search-input"
                  type="text"
                  placeholder="Search 100 audio stories by prophet, character, lesson, or title..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs sm:text-sm text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 transition-all shadow-inner"
                />
                {searchQuery && (
                  <button 
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 hover:text-slate-600"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            {/* Category selection scroll bar */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 custom-scrollbar">
              {CATEGORIES.map(cat => {
                const isSelected = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-bold transition-all shadow-sm flex items-center gap-1.5 ${
                      isSelected
                        ? 'bg-emerald-600 text-white shadow-emerald-500/20'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200/60 dark:border-slate-700'
                    }`}
                  >
                    <span>{cat.name}</span>
                    <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                      isSelected ? 'bg-emerald-700 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400'
                    }`}>
                      {cat.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Grid of story videos */}
            {filteredStories.length === 0 ? (
              <div className="text-center py-12 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700">
                <BookOpen className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                <p className="text-sm font-bold text-slate-600 dark:text-slate-400">No audio stories found</p>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Try searching for a different prophet or keyword</p>
              </div>
            ) : (
              <div className="h-[600px] overflow-y-auto pr-1 custom-scrollbar">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-4">
                  {filteredStories.map((story) => {
                    const isFav = favorites.includes(story.id);
                    return (
                      <motion.div 
                        key={story.id}
                        onClick={() => {
                          setActiveStory(story);
                        }}
                        whileHover={{ y: -3 }}
                        className={`group cursor-pointer ${story.bgColor} rounded-3xl p-5 border ${story.borderColor} shadow-sm hover:shadow-md transition-all flex flex-col justify-between relative overflow-hidden`}
                      >
                        {/* Audio Play badge overlay indicator */}
                        <div className="absolute top-4 right-4 flex items-center space-x-1.5">
                          <button
                            onClick={(e) => toggleFavorite(story.id, e)}
                            className="p-1 text-slate-400 hover:text-rose-500 transition-colors z-20"
                            title={isFav ? "Favorited" : "Save as Favorite"}
                          >
                            <Heart className={`w-5 h-5 ${isFav ? 'fill-rose-500 text-rose-500' : ''}`} />
                          </button>
                        </div>

                        <div>
                          <div className="flex items-center space-x-2 mb-4">
                            <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-white/70 dark:bg-slate-800/70 border border-slate-200/50 dark:border-slate-700 text-slate-600 dark:text-slate-300">
                              {story.badge}
                            </span>
                            <span className="text-[11px] font-bold px-2 py-1 rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                              <Volume2 className="w-3 h-3" />
                              Audio
                            </span>
                          </div>

                          {/* Story Thumbnail card with Play Icon */}
                          <div className="w-full h-32 rounded-2xl bg-gradient-to-tr from-slate-900 via-slate-800 to-slate-900 border border-slate-700/50 flex flex-col items-center justify-center relative overflow-hidden mb-4 group-hover:border-emerald-500/50 transition-colors shadow-inner">
                            <div className="w-12 h-12 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:bg-emerald-400 transition-all">
                              <Volume2 className="w-6 h-6 fill-white ml-0.5" />
                            </div>
                            <span className="text-[11px] font-bold text-slate-300 mt-2">
                              Read & Listen
                            </span>
                          </div>

                          <h3 className={`font-bold text-base sm:text-lg ${story.textColor} line-clamp-1 mb-1.5 group-hover:underline`}>
                            {story.title}
                          </h3>

                          <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed mb-4">
                            {story.description}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-black/5 dark:border-white/5 flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
                          <span className="truncate max-w-[170px]">💡 {story.lesson}</span>
                          <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1.5 group-hover:translate-x-0.5 transition-transform">
                            <Volume2 className="w-4 h-4 fill-emerald-600 dark:fill-emerald-400" />
                            Read
                          </span>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
