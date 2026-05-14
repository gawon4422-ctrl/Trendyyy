import { motion } from 'motion/react';
import { ExternalLink, Flame } from 'lucide-react';
import { Item } from '../lib/firebase';

interface ItemCardProps {
  key?: string;
  item: Item;
  onClick: (item: Item) => void;
}

export function ItemCard({ item, onClick }: ItemCardProps) {
  return (
    <motion.div 
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      className="group relative bg-white/5 border border-white/10 rounded-2xl md:rounded-[32px] overflow-hidden cursor-pointer h-full flex flex-col hover:border-white/20 transition-all"
      onClick={() => onClick(item)}
    >
      <div className="aspect-[3/4] overflow-hidden relative">
        <img 
          src={item.imageUrl} 
          alt={item.name} 
          className="w-full h-full object-cover transition-all duration-700 group-hover:scale-110"
          referrerPolicy="no-referrer"
        />
        {item.trendScore && item.trendScore > 80 && (
          <div className="absolute top-4 left-4 bg-immersive-gradient text-pitch-black px-2 py-1 flex items-center gap-1 font-display italic text-[10px] uppercase tracking-tighter">
            <Flame size={12} fill="currentColor" />
            <span>Trending</span>
          </div>
        )}
        <div className="absolute bottom-0 left-0 w-full p-6 bg-gradient-to-t from-pitch-black/80 to-transparent">
          <span className="text-[9px] uppercase tracking-[0.3em] font-black italic text-accent-cyan">{item.platform}</span>
        </div>
      </div>
      
      <div className="p-6 flex flex-col flex-grow">
        <h3 className="text-2xl leading-[0.9] mb-4 group-hover:text-accent-cyan transition-colors line-clamp-2 italic font-black">{item.name}</h3>
        <div className="mt-auto pt-4 flex justify-between items-end border-t border-white/10">
          <span className="font-display text-2xl italic leading-none">₩ {item.price.toLocaleString()}</span>
          <a 
            href={item.buyUrl} 
            target="_blank" 
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center hover:bg-white hover:text-pitch-black transition-all"
          >
            <ExternalLink size={14} />
          </a>
        </div>
      </div>
    </motion.div>
  );
}
