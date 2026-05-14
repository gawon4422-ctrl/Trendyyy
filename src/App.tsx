/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Flame, 
  Search, 
  ShoppingBag, 
  Plus, 
  User, 
  LogOut, 
  ChevronRight,
  TrendingUp,
  Instagram,
  ShoppingBasket
} from 'lucide-react';
import { auth, db, signInWithGoogle, OperationType, handleFirestoreError, Item } from './lib/firebase';
import { onAuthStateChanged, signOut, User as FirebaseUser } from 'firebase/auth';
import { collection, query, onSnapshot, getDocs, addDoc } from 'firebase/firestore';
import { ItemCard } from './components/ItemCard';
import { ReviewForm } from './components/ReviewForm';
import { ReviewList } from './components/ReviewList';

const CATEGORIES = ['All', 'Fashion', 'Tech', 'Living', 'Beauty'];

const INITIAL_ITEMS: Omit<Item, 'id'>[] = [
  {
    name: "발렌시아가 3XL 스니커즈 블랙",
    platform: "Musinsa",
    price: 1540000,
    imageUrl: "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&q=80&w=800",
    description: "20대 스트릿 패션의 완성. 블랙 메쉬와 Distressed 디테일.",
    buyUrl: "https://musinsa.com",
    category: "Fashion",
    trendScore: 98
  },
  {
    name: "애플 헤드폰 에어팟 맥스 실버",
    platform: "Coupang",
    price: 769000,
    imageUrl: "https://images.unsplash.com/photo-1613040809024-b4ef7ba99bc3?auto=format&fit=crop&q=80&w=800",
    description: "미니멀 무드의 끝판왕. Y2K 패션 아이템으로 급부상.",
    buyUrl: "https://coupang.com",
    category: "Tech",
    trendScore: 95
  },
  {
    name: "탬버린즈 에그 캔들 펌키니",
    platform: "Official Store",
    price: 480000,
    imageUrl: "https://images.unsplash.com/photo-1602928321679-560bb453f190?auto=format&fit=crop&q=80&w=800",
    description: "감각적인 일상을 위한 오브제. 선물하기 가장 핫한 아이템.",
    buyUrl: "https://tamburins.com",
    category: "Living",
    trendScore: 92
  },
  {
    name: "살로몬 XT-6 익스팬스 알루미늄",
    platform: "KREAM",
    price: 210000,
    imageUrl: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=800",
    description: "고프코어 룩의 필수 아이템. 데일리한 실버/화이트 컬러링.",
    buyUrl: "https://kream.co.kr",
    category: "Fashion",
    trendScore: 89
  }
];

export default function App() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (u) => setUser(u));
    
    // Initial data fetch
    const q = query(collection(db, 'items'));
    const unsubItems = onSnapshot(q, async (snapshot) => {
      if (snapshot.empty) {
        // Seed if empty (Development helper)
        setLoading(true);
        for (const itemData of INITIAL_ITEMS) {
          try {
            await addDoc(collection(db, 'items'), itemData);
          } catch (e) {
            console.error("Seed error", e);
          }
        }
      } else {
        const fetchedItems = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Item[];
        setItems(fetchedItems);
        setLoading(false);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'items');
    });

    return () => {
      unsubAuth();
      unsubItems();
    };
  }, []);

  const filteredItems = selectedCategory === 'All' 
    ? items 
    : items.filter(item => item.category === selectedCategory);

  return (
    <div className="min-h-screen flex flex-col font-sans">
      {/* Top Banner / Marquee */}
      <div className="bg-immersive-gradient text-pitch-black py-2 overflow-hidden border-b border-pitch-black relative">
        <div className="animate-marquee whitespace-nowrap">
          {[...Array(10)].map((_, i) => (
            <span key={i} className="mx-8 font-display text-xs tracking-[0.4em] uppercase font-black italic">
              Now Trending / Limited Drop / Hip Culture / 20S Pick / Trendy App
            </span>
          ))}
        </div>
      </div>

      {/* Navigation */}
      <nav className="sticky top-0 z-40 bg-pitch-black/80 backdrop-blur-xl border-b border-white/10 px-8 py-6 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="text-3xl leading-none font-display text-white tracking-tighter italic selection:text-accent-magenta">TRENDY_HUNT</div>
        </div>

        <div className="hidden lg:flex gap-12 text-xs font-bold uppercase tracking-widest opacity-60 items-center">
          {CATEGORIES.map(cat => (
            <button 
              key={cat} 
              onClick={() => setSelectedCategory(cat)}
              className={`${selectedCategory === cat ? 'text-accent-cyan opacity-100' : 'text-white'} hover:text-accent-cyan hover:opacity-100 transition-all cursor-pointer`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-6">
          <button className="text-white/40 hover:text-white transition-colors"><Search size={20} /></button>
          {user ? (
            <div className="flex items-center gap-4 group">
              <div className="w-10 h-10 rounded-full bg-immersive-gradient p-[1.5px]">
                <div className="w-full h-full rounded-full bg-pitch-black overflow-hidden border border-pitch-black">
                  <img src={user.photoURL || ''} alt="User" className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all" />
                </div>
              </div>
              <button onClick={() => signOut(auth)} className="text-[10px] uppercase font-bold tracking-widest opacity-40 hover:opacity-100 transition-opacity">
                Logout
              </button>
            </div>
          ) : (
            <button 
              onClick={signInWithGoogle}
              className="bg-white text-pitch-black px-6 py-2 font-display text-xs uppercase font-black tracking-widest hover:scale-105 transition-all cursor-pointer"
            >
              Log In
            </button>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <header className="px-8 pt-16 pb-12 max-w-7xl mx-auto w-full relative overflow-hidden">
        <div className="absolute -top-20 -left-20 w-80 h-80 bg-accent-magenta/10 blur-[120px] pointer-events-none" />
        <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-accent-cyan/10 blur-[120px] pointer-events-none" />
        
        <div className="flex flex-col md:flex-row justify-between items-end gap-12 relative z-10">
          <div className="max-w-2xl">
            <span className="inline-block px-3 py-1 bg-white text-black text-[10px] font-black uppercase mb-6 tracking-widest">Selected Trend</span>
            <h2 className="text-7xl md:text-9xl leading-[0.8] mb-8 font-black italic tracking-tighter">
              BEYOND THE <br />
              <span className="text-accent-cyan text-glow-cyan">ORDINARY</span>
            </h2>
            <p className="text-sm opacity-40 uppercase font-bold tracking-[0.2em]">Curated platforms / Verified reviews / Global drops</p>
          </div>
          <div className="flex gap-10">
            <div className="text-right">
              <span className="block text-[10px] uppercase tracking-widest opacity-30 mb-2 font-bold">Total Supply</span>
              <span className="font-display text-5xl italic leading-none">{items.length}</span>
            </div>
            <div className="h-16 w-px bg-white/10" />
            <div className="text-right">
              <span className="block text-[10px] uppercase tracking-widest opacity-30 mb-2 font-bold">Frequency</span>
              <span className="font-display text-5xl italic leading-none text-accent-magenta">24H</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Grid */}
      <main className="flex-grow px-6 py-12 max-w-7xl mx-auto w-full">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="aspect-[3/4] bg-dirty-white/5 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <AnimatePresence>
              {filteredItems.map((item, idx) => (
                <ItemCard key={item.id || `item-${idx}`} item={item} onClick={(it) => setSelectedItem(it)} />
              ))}
            </AnimatePresence>
          </div>
        )}
      </main>

      {/* Item Detail Modal */}
      <AnimatePresence>
        {selectedItem && (
          <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => { setSelectedItem(null); setShowReviewForm(false); }}
              className="absolute inset-0 bg-pitch-black/95 backdrop-blur-xl"
            />
            
            <motion.div 
              layoutId={selectedItem.id}
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              className="relative w-full max-w-6xl bg-pitch-black md:border border-white/20 h-[100vh] md:h-[80vh] md:rounded-[40px] overflow-hidden flex flex-col md:flex-row"
            >
              <div className="w-full md:w-1/2 h-1/2 md:h-full relative overflow-hidden">
                <img src={selectedItem.imageUrl} className="w-full h-full object-cover" alt="" referrerPolicy="no-referrer" />
                <div className="absolute inset-0 bg-gradient-to-r from-pitch-black via-transparent to-transparent md:block hidden" />
              </div>
              
              <div className="flex-1 p-8 md:p-16 flex flex-col overflow-y-auto custom-scrollbar">
                <div className="flex justify-between items-start mb-12">
                  <div className="max-w-sm">
                    <span className="inline-block px-3 py-1 bg-white text-black text-[10px] font-black uppercase mb-4 tracking-widest">
                      {selectedItem.platform} // {selectedItem.category}
                    </span>
                    <h2 className="text-5xl md:text-7xl font-black italic tracking-tighter leading-[0.8] mb-6 break-words uppercase">
                      {selectedItem.name}
                    </h2>
                    <p className="text-sm opacity-60 leading-relaxed max-w-md">
                      {selectedItem.description}
                    </p>
                  </div>
                  <button onClick={() => setSelectedItem(null)} className="p-4 rounded-full bg-white/5 border border-white/10 hover:bg-white/20 transition-all">
                    <LogOut size={24} className="rotate-90" />
                  </button>
                </div>

                <div className="flex items-center justify-between mb-16">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold opacity-30 uppercase tracking-[0.2em] mb-1">Market Price</span>
                    <span className="text-5xl font-display italic">₩ {selectedItem.price.toLocaleString()}</span>
                  </div>
                  <a 
                    href={selectedItem.buyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-32 h-32 rounded-full bg-white text-black font-black uppercase text-xs flex flex-col items-center justify-center shadow-[0_0_40px_rgba(255,255,255,0.2)] hover:scale-110 hover:shadow-[0_0_60px_rgba(255,255,255,0.3)] transition-all cursor-pointer group"
                  >
                    <span>Get</span>
                    <span className="text-[8px] opacity-40 group-hover:opacity-100 transition-opacity">Now</span>
                  </a>
                </div>

                {/* Reviews Section */}
                <div className="mt-auto pt-12 border-t border-white/10">
                  <div className="flex justify-between items-center mb-10">
                    <div className="flex items-center gap-3">
                      <h3 className="text-2xl italic">COMMUNITY_SNAPS</h3>
                      <span className="px-2 py-1 bg-white/5 rounded text-[10px] font-bold opacity-40">REAL_TIME</span>
                    </div>
                    <button 
                      onClick={() => {
                        if (!user) {
                          signInWithGoogle();
                        } else {
                          setShowReviewForm(true);
                        }
                      }}
                      className="w-12 h-12 rounded-xl border-2 border-dashed border-white/20 flex items-center justify-center hover:border-accent-cyan hover:text-accent-cyan transition-all"
                    >
                      <Plus size={20} />
                    </button>
                  </div>
                  
                  <ReviewList itemId={selectedItem.id!} />
                </div>
              </div>

              {/* Nested Review Form Modal */}
              <AnimatePresence>
                {showReviewForm && (
                  <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-pitch-black/80 backdrop-blur-sm">
                    <ReviewForm 
                      itemId={selectedItem.id!} 
                      onSuccess={() => setShowReviewForm(false)} 
                      onCancel={() => setShowReviewForm(false)} 
                    />
                  </div>
                )}
              </AnimatePresence>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="border-t border-white/5 py-32 px-8 max-w-7xl mx-auto w-full">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-24">
          <div className="space-y-8">
            <h1 className="text-5xl font-display text-white tracking-tighter italic">TRENDY.</h1>
            <p className="text-dirty-white/30 text-xs max-w-xs uppercase font-bold tracking-[0.3em] leading-loose">
              Defining the next generation of lifestyle curation. 0.01% quality control.
            </p>
          </div>
          <div className="flex flex-col gap-6 text-[10px] uppercase font-black tracking-[0.3em] text-white/40">
            <a href="#" className="hover:text-accent-cyan transition-colors">Manifesto</a>
            <a href="#" className="hover:text-accent-cyan transition-colors">Digital Privacy</a>
            <a href="#" className="hover:text-accent-cyan transition-colors">Archival Access</a>
          </div>
          <div className="flex flex-col items-end justify-between">
            <div className="flex gap-8">
              <Instagram className="text-white/20 hover:text-accent-magenta cursor-pointer transition-colors" size={24} />
              <ShoppingBasket className="text-white/20 hover:text-accent-cyan cursor-pointer transition-colors" size={24} />
            </div>
            <span className="text-[10px] font-bold opacity-10 uppercase tracking-widest">EST. 2026 // SEOUL GLOBAL</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
