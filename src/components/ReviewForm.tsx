import React, { useState, useRef } from 'react';
import { Camera, X, Check, Loader2 } from 'lucide-react';
import { db, auth, OperationType, handleFirestoreError, Review } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';

interface ReviewFormProps {
  itemId: string;
  onSuccess: () => void;
  onCancel: () => void;
}

export function ReviewForm({ itemId, onSuccess, onCancel }: ReviewFormProps) {
  const [photo, setPhoto] = useState<string | null>(null);
  const [comment, setComment] = useState('');
  const [rating, setRating] = useState(5);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhoto(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser || !photo || !comment) return;

    setLoading(true);
    try {
      const reviewData: Omit<Review, 'id'> = {
        itemId,
        userId: auth.currentUser.uid,
        userName: auth.currentUser.displayName || 'Anonymous User',
        userImage: auth.currentUser.photoURL || undefined,
        photoUrl: photo, // Storing as base64 for simplicity in this demo environment, though ideally would be Storage URL
        comment,
        rating,
        createdAt: serverTimestamp(),
      };

      await addDoc(collection(db, 'reviews'), reviewData);
      onSuccess();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'reviews');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="bg-pitch-black border border-white/10 p-10 w-full max-w-xl mx-auto rounded-[32px] relative overflow-hidden"
    >
      <div className="absolute -top-10 -right-10 w-32 h-32 bg-accent-magenta/10 blur-3xl pointer-events-none" />
      
      <div className="flex justify-between items-center mb-10">
        <h2 className="text-3xl italic">WRITE_REVIEW</h2>
        <button onClick={onCancel} className="text-white/30 hover:text-white transition-colors">
          <X size={24} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
          <input 
            type="file" 
            accept="image/*" 
            capture="environment" 
            className="hidden" 
            ref={fileInputRef}
            onChange={handlePhotoCapture}
          />
          
          {photo ? (
            <div className="aspect-square w-full relative border border-white/10 overflow-hidden rounded-2xl">
              <img src={photo} className="w-full h-full object-cover" alt="Review capture" />
              <div className="absolute inset-0 bg-pitch-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="bg-white text-pitch-black px-6 py-3 font-display text-sm italic uppercase font-black">Change Snap</span>
              </div>
            </div>
          ) : (
            <div className="aspect-square w-full bg-white/5 border-2 border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center gap-4 hover:border-accent-cyan/50 hover:bg-white/10 transition-all">
              <Camera size={48} className="text-white/10 group-hover:text-accent-cyan transition-colors" />
              <span className="text-[10px] font-bold text-white/30 uppercase tracking-[0.3em]">S-N-A-P It</span>
            </div>
          )}
        </div>

        <div className="space-y-3">
          <label className="text-[10px] uppercase tracking-[0.3em] font-black text-accent-cyan opacity-80 italic">Commentary</label>
          <textarea 
            required
            placeholder="상품에 대한 힙한 무드를 공유해주세요."
            className="w-full bg-white/5 border border-white/10 p-5 h-40 focus:border-accent-cyan outline-none transition-all rounded-xl text-sm leading-relaxed"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
        </div>

        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex gap-3">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                className={`w-10 h-10 flex items-center justify-center border font-display italic text-lg transition-all rounded-lg ${
                  rating >= star ? 'bg-accent-cyan text-pitch-black border-accent-cyan' : 'border-white/10 text-white/20'
                }`}
              >
                {star}
              </button>
            ))}
          </div>
          
          <button 
            type="submit" 
            disabled={loading || !photo || !comment}
            className="w-full md:w-auto bg-immersive-gradient text-pitch-black px-10 py-4 font-display italic uppercase font-black tracking-widest flex items-center justify-center gap-3 hover:scale-105 shadow-[0_0_30px_rgba(0,240,255,0.2)] transition-all disabled:opacity-30 disabled:grayscale disabled:scale-100"
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : <Check size={20} />}
            {loading ? 'Posting...' : 'Drop Review'}
          </button>
        </div>
      </form>
    </motion.div>
  );
}
