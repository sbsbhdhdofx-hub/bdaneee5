import React, { useState, useEffect, useRef } from 'react';
import { db } from '../lib/db';
import { cn } from '../lib/utils';
import { Send, Image as ImageIcon, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import PostCard from '../components/ui/PostCard';

interface HomeProps {
  profile: any;
}

export default function Home({ profile }: HomeProps) {
  const [posts, setPosts] = useState<any[]>([]);
  const [content, setContent] = useState('');
  const [imageFile, setImageFile] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setPosts(db.posts.getAll());
    const interval = setInterval(() => {
      setPosts(db.posts.getAll());
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageFile(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() && !imageFile) return;
    setLoading(true);
    try {
      db.posts.add({
        userId: profile.uid,
        username: profile.username,
        userDisplayName: profile.displayName,
        userProfilePic: profile.profilePic,
        content,
        imageUrl: imageFile,
        likesCount: 0,
        commentsCount: 0
      });
      setContent('');
      setImageFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      setPosts(db.posts.getAll());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-12 pb-20 max-w-2xl mx-auto">
      {/* Post Composer */}
      <section className="space-y-4">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-1 h-4 bg-brand-gold"></div>
          <h3 className="text-[10px] text-text-muted uppercase tracking-[0.3em] font-black">Transmission</h3>
        </div>
        
        <div className="bg-bg-card border border-border-subtle p-6 rounded-xl transition-all focus-within:border-brand-gold/30 group shadow-lg">
          <form onSubmit={handlePost} className="space-y-6">
            <textarea 
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="What's happening?"
              className="w-full min-h-[100px] bg-transparent resize-none focus:outline-none text-sm placeholder:text-text-muted tracking-tight font-medium"
            />
            
            <AnimatePresence>
              {imageFile && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="relative w-full aspect-video border border-border-subtle overflow-hidden bg-bg-main"
                >
                  <img src={imageFile} alt="Preview" className="w-full h-full object-contain" />
                  <button 
                    type="button"
                    onClick={() => setImageFile(null)}
                    className="absolute top-2 right-2 p-1 bg-black/50 text-white hover:bg-black transition-colors"
                  >
                    <X size={16} />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex items-center justify-between gap-4 border-t border-border-subtle pt-6">
              <div className="flex items-center gap-2">
                <input 
                  type="file" 
                  accept="image/*"
                  onChange={handleFileChange}
                  ref={fileInputRef}
                  className="hidden"
                />
                <button 
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="p-3 bg-bg-main border border-border-subtle hover:border-white transition-all text-text-muted hover:text-white"
                  title="Attach Media"
                >
                  <ImageIcon size={18} />
                </button>
              </div>
              <button 
                type="submit"
                disabled={loading || (!content.trim() && !imageFile)}
                className="bg-white text-black px-10 py-3 text-[11px] font-black uppercase tracking-widest hover:bg-brand-gold transition-all disabled:opacity-30 disabled:hover:bg-white flex items-center justify-center gap-2 group"
              >
                Broadcast <Send size={14} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Main Feed */}
      <section className="space-y-6">
        <div className="flex items-center justify-between border-b border-border-subtle pb-4">
           <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-brand-gold animate-pulse"></div>
              <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-text-muted">Reward Feed</h3>
           </div>
           <span className="text-[9px] font-mono text-text-muted opacity-50">{posts.length} FEED_ITEMS</span>
        </div>
        <div className="space-y-6">
          {posts.length > 0 ? posts.map(post => (
            <PostCard key={post.id} post={post} profile={profile} />
          )) : (
            <div className="text-center py-20 border border-dashed border-border-subtle opacity-30">
               <p className="text-[10px] font-mono uppercase tracking-widest">Awaiting Transmission...</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function RankCard({ item, rank, theme }: { item: any; rank: number; theme?: 'sad'; key?: React.Key }) {
  const isTop3 = rank <= 3;
  const crownColor = rank === 1 ? 'text-brand-gold' : rank === 2 ? 'text-brand-silver' : 'text-brand-bronze';

  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: rank * 0.1 }}
      className={cn(
        "relative flex items-center gap-6 p-6 md:px-8 bg-bg-card border border-border-subtle h-[100px] md:h-[120px] group transition-all duration-300",
        theme !== 'sad' && isTop3 && (rank === 1 ? "hover:border-brand-gold" : rank === 2 ? "hover:border-brand-silver" : "hover:border-brand-bronze"),
        theme === 'sad' && "opacity-80 transition-opacity"
      )}
    >
      {/* Crown */}
      {isTop3 && theme !== 'sad' && (
        <div className={cn("absolute -top-[12px] left-[32px] z-20", crownColor)}>
          <motion.div
            initial={{ rotate: -15, scale: 0 }}
            animate={{ rotate: 0, scale: 1 }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <path d="M5 16L3 5L8.5 10L12 4L15.5 10L21 5L19 16H5M19 19C19 19.6 18.6 20 18 20H6C5.4 20 5 19.6 5 19V18H19V19Z"/>
            </svg>
          </motion.div>
        </div>
      )}

      {/* Profile Image */}
      <div className="w-16 h-16 md:w-20 md:h-20 flex-shrink-0 border border-border-subtle overflow-hidden">
        <img 
          src={item.imageUrl || "https://picsum.photos/seed/rank/400"} 
          alt={item.title1}
          className="w-full h-full object-cover transition-all duration-500"
          referrerPolicy="no-referrer"
        />
      </div>

      {/* Text Content */}
      <div className="flex flex-col justify-center overflow-hidden">
        <h4 className="text-xl md:text-2xl font-serif text-white tracking-tight leading-none group-hover:translate-x-1 transition-transform">
          {item.title1}
        </h4>
        <p className={cn(
          "text-[10px] md:text-xs uppercase tracking-[0.15em] mt-1 font-medium",
          theme === 'sad' ? "text-text-muted" : "text-text-secondary"
        )}>
          {item.title2}
        </p>
      </div>

      {/* Rank Number */}
      <div className={cn(
        "ml-auto font-serif italic text-3xl md:text-5xl opacity-10 transition-opacity group-hover:opacity-30",
        theme !== 'sad' && isTop3 && crownColor
      )}>
        {rank < 10 ? `0${rank}` : rank}
      </div>
    </motion.div>
  );
}
