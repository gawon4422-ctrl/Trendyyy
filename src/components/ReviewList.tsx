import { useState, useEffect } from 'react';
import { db, Review, OperationType, handleFirestoreError } from '../lib/firebase';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';
import { Star, User } from 'lucide-react';

interface ReviewListProps {
  itemId: string;
}

export function ReviewList({ itemId }: ReviewListProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, 'reviews'),
      where('itemId', '==', itemId),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const reviewData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Review[];
      setReviews(reviewData);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'reviews');
    });

    return () => unsubscribe();
  }, [itemId]);

  if (loading) {
    return (
      <div className="flex justify-center p-12">
        <div className="w-8 h-8 border-2 border-accent-cyan border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (reviews.length === 0) {
    return (
      <div className="py-20 text-center border-t border-white/10">
        <p className="text-white/20 font-display uppercase tracking-[0.3em] text-[10px] italic">No snaps shared yet.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 py-8 border-t border-white/10">
      <AnimatePresence>
        {reviews.map((review, idx) => (
          <motion.div
            key={review.id || idx}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="group relative aspect-square bg-white/5 border border-white/10 overflow-hidden rounded-xl"
          >
            <img 
              src={review.photoUrl} 
              alt="User review" 
              className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-125" 
            />
            <div className="absolute inset-0 bg-pitch-black/80 opacity-0 group-hover:opacity-100 transition-all duration-500 p-6 flex flex-col justify-between backdrop-blur-sm transform translate-y-4 group-hover:translate-y-0">
              <div className="flex justify-between items-start">
                <div className="flex gap-0.5">
                  {[...Array(review.rating)].map((_, i) => (
                    <Star key={i} size={10} fill="#00F0FF" color="#00F0FF" className="drop-shadow-[0_0_5px_#00F0FF]" />
                  ))}
                </div>
                <span className="text-[9px] font-bold opacity-30 uppercase tracking-widest italic">
                  {review.createdAt?.toDate().toLocaleDateString()}
                </span>
              </div>
              
              <p className="text-[11px] line-clamp-4 text-white/90 leading-relaxed italic font-medium">"{review.comment}"</p>
              
              <div className="flex items-center gap-2 mt-4 pt-4 border-t border-white/10">
                <div className="w-6 h-6 rounded-full bg-immersive-gradient p-[1px]">
                  <div className="w-full h-full rounded-full bg-pitch-black overflow-hidden flex">
                    {review.userImage ? (
                      <img src={review.userImage} className="w-full h-full object-cover" alt="" />
                    ) : (
                      <User size={10} className="m-auto opacity-50" />
                    )}
                  </div>
                </div>
                <span className="text-[9px] uppercase font-black truncate tracking-tighter italic">{review.userName}</span>
              </div>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
