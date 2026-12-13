import { useState } from 'react';
import { Search, BookHeart } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Dua {
  id: string;
  category: string;
  title: string;
  arabic: string;
  transliteration: string;
  translation: string;
  reference?: string;
}

const DUAS: Dua[] = [
  {
    id: '1',
    category: 'Morning & Evening',
    title: 'Morning Supplication',
    arabic: 'اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ وَإِلَيْكَ النُّشُورُ',
    transliteration: 'Allahumma bika asbahna, wa bika amsayna, wa bika nahya, wa bika namutu wa ilaykan-nushoor.',
    translation: 'O Allah, by You we enter the morning and by You we enter the evening, by You we live and by You we die, and to You is the Final Return.',
    reference: 'Abu Dawud'
  },
  {
    id: '2',
    category: 'Sleep',
    title: 'Before Sleeping',
    arabic: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا',
    transliteration: 'Bismika Allahumma amutu wa ahya.',
    translation: 'In Your name O Allah, I live and die.',
    reference: 'Al-Bukhari'
  },
  {
    id: '3',
    category: 'Food',
    title: 'Before Eating',
    arabic: 'بِسْمِ اللَّهِ',
    transliteration: 'Bismillah.',
    translation: 'In the name of Allah.',
    reference: 'Abu Dawud'
  },
  {
    id: '4',
    category: 'Food',
    title: 'After Eating',
    arabic: 'الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنَا وَسَقَانَا وَجَعَلَنَا مُسْلِمِينَ',
    transliteration: 'Alhamdulillahil-ladhi at\'amana wa saqana wa ja\'alana muslimeen.',
    translation: 'Praise is to Allah Who has fed us, given us drink, and made us Muslims.',
    reference: 'Abu Dawud'
  },
  {
    id: '5',
    category: 'Travel',
    title: 'Upon Boarding a Vehicle',
    arabic: 'سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ وَإِنَّا إِلَى رَبِّنَا لَمُنْقَلِبُونَ',
    transliteration: 'Subhanal-ladhi sakhkhara lana hadha wa ma kunna lahu muqrineen. Wa inna ila Rabbina lamunqaliboon.',
    translation: 'Glory is to Him Who has provided this for us though we could never have had it by our efforts. Surely, unto our Lord we are returning.',
    reference: 'Al-Quran 43:13-14'
  },
  {
    id: '6',
    category: 'Prayer',
    title: 'After Wudu (Ablution)',
    arabic: 'أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ',
    transliteration: 'Ashhadu an la ilaha illal-lahu wahdahu la shareeka lah, wa ashhadu anna Muhammadan \'abduhu wa rasooluh.',
    translation: 'I bear witness that none has the right to be worshipped but Allah alone, Who has no partner; and I bear witness that Muhammad is His slave and His Messenger.',
    reference: 'Muslim'
  },
  {
    id: '7',
    category: 'General',
    title: 'For Forgiveness',
    arabic: 'أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ',
    transliteration: 'Astaghfirullah wa atubu ilayh.',
    translation: 'I seek the forgiveness of Allah and repent to Him.',
    reference: 'Al-Bukhari'
  },
  {
    id: '8',
    category: 'General',
    title: 'For Protection from Harm',
    arabic: 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
    transliteration: 'Bismillahil-ladhi la yadurru ma\'as-mihi shai\'un fil-ardi wa la fis-sama\'i wa Huwas-Sami\'ul-\'Aleem.',
    translation: 'In the Name of Allah, Who with His Name nothing can cause harm in the earth nor in the heavens, and He is the All-Hearing, the All-Knowing.',
    reference: 'Abu Dawud'
  }
];

const CATEGORIES = ['All', ...Array.from(new Set(DUAS.map(dua => dua.category)))];

export function DailyDuas() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const filteredDuas = DUAS.filter(dua => {
    const matchesSearch = 
      dua.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      dua.translation.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || dua.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-emerald-50 dark:border-slate-800 relative overflow-hidden z-0 transition-colors">
      <div className="absolute inset-0 z-[-1] pointer-events-none opacity-40 dark:opacity-60 bg-[radial-gradient(circle_at_center,#D4AF37_2px,transparent_2px)] bg-[length:24px_24px]" />
      <div className="flex items-center space-x-3 mb-6 relative z-10">
        <div className="bg-emerald-50 dark:bg-emerald-950/50 p-2.5 rounded-xl text-emerald-600 dark:text-emerald-400 shadow-sm border border-emerald-100 dark:border-slate-800">
          <BookHeart className="w-5 h-5" />
        </div>
        <div className="bg-white dark:bg-slate-900 px-3 py-1.5 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800">
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Daily Duas</h2>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Essential supplications</p>
        </div>
      </div>

      <div className="space-y-4 mb-6 relative z-10">
        <div className="relative shadow-sm rounded-xl">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500" />
          <input
            type="text"
            placeholder="Search duas..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-slate-800 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500 text-sm transition-colors"
          />
        </div>

        <div className="flex overflow-x-auto pb-2 space-x-2 scrollbar-thin scrollbar-thumb-emerald-100 dark:scrollbar-thumb-slate-700">
          {CATEGORIES.map(category => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`whitespace-nowrap px-4 py-2 rounded-xl text-sm font-medium transition-colors border shadow-sm ${
                selectedCategory === category
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-slate-700 hover:text-emerald-700 dark:hover:text-emerald-400'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4 max-h-[500px] overflow-y-auto scrollbar-thin scrollbar-thumb-emerald-100 dark:scrollbar-thumb-slate-700 pr-2 relative z-10">
        <AnimatePresence mode="popLayout">
          {filteredDuas.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center p-8 text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700"
            >
              No Duas found matching your criteria.
            </motion.div>
          ) : (
            filteredDuas.map((dua) => (
              <motion.div
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                key={dua.id}
                className="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 hover:border-emerald-200 dark:hover:border-emerald-700 shadow-sm hover:shadow-md transition-all group"
              >
                <div className="flex justify-between items-start mb-4">
                  <h3 className="font-semibold text-slate-800 dark:text-slate-100 text-lg group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
                    {dua.title}
                  </h3>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-full">
                    {dua.category}
                  </span>
                </div>
                
                <div className="mb-4">
                  <p className="text-2xl sm:text-3xl leading-relaxed text-slate-900 dark:text-emerald-400 text-right font-arabic mb-3" dir="rtl">
                    {dua.arabic}
                  </p>
                  <p className="text-sm text-slate-500 dark:text-slate-400 italic mb-2">
                    {dua.transliteration}
                  </p>
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    "{dua.translation}"
                  </p>
                </div>
                
                {dua.reference && (
                  <div className="mt-4 pt-4 border-t border-slate-50 dark:border-slate-700/50 flex justify-end">
                    <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
                      Ref: {dua.reference}
                    </span>
                  </div>
                )}
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
