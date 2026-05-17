import React, { useState, useEffect } from 'react';
import { db } from '../lib/db';
import { Award, Trophy } from 'lucide-react';
import { motion } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import SectionManager from '../components/ui/SectionManager';
import { cn } from '../lib/utils';

export default function TopReward() {
  const [items, setItems] = useState<any[]>([]);
  const { user } = useAuth();
  const isOwner = user?.username === 'zezo';

  useEffect(() => {
    const fetchItems = () => {
      const all = db.rankItems.get('reward');
      setItems(all);
    };
    fetchItems();
    const interval = setInterval(fetchItems, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 space-y-12 pb-20">
      <header className="space-y-4 border-b border-border-subtle pb-8">
        <div className="flex items-baseline justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-brand-gold flex items-center justify-center rounded-lg">
              <Award size={24} className="text-black" />
            </div>
            <h1 className="text-4xl font-black text-white italic uppercase tracking-tighter">Top Reward</h1>
          </div>
          {isOwner && <SectionManager section="reward" items={items} />}
        </div>
      </header>

      <div className="grid grid-cols-1 gap-4">
        {items.length > 0 ? items.map((item, index) => (
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            key={item.id} 
            className="flex items-center bg-bg-card border border-border-subtle p-6 group hover:border-brand-gold/50 transition-all hover:bg-zinc-900/50"
          >
            <div className="mr-8 flex flex-col items-center">
              <span className="text-[10px] text-text-muted font-mono uppercase mb-1">Rank</span>
              <span className={cn(
                "text-2xl font-black italic",
                index === 0 ? "text-brand-gold" : index === 1 ? "text-zinc-400" : index === 2 ? "text-amber-700" : "text-white"
              )}>
                {index + 1 < 10 ? `0${index + 1}` : index + 1}
              </span>
            </div>

            {item.imageUrl && (
              <div className="w-16 h-16 mr-8 bg-bg-main border border-border-subtle overflow-hidden shrink-0 transition-all duration-700">
                <img src={item.imageUrl} alt="" className="w-full h-full object-cover" />
              </div>
            )}

            <div className="flex-1 min-w-0">
              <h3 className="text-xl font-black text-white uppercase tracking-tight group-hover:text-brand-gold transition-colors truncate">{item.title1}</h3>
              <p className="text-[10px] text-text-muted font-mono uppercase tracking-[0.2em]">{item.title2}</p>
            </div>

            {index === 0 && (
              <div className="ml-4">
                <Trophy size={20} className="text-brand-gold animate-pulse" />
              </div>
            )}
          </motion.div>
        )) : (
          <div className="text-center py-20 border border-dashed border-border-subtle bg-bg-card/30">
            <p className="text-text-muted font-mono text-[10px] uppercase tracking-widest">No rankings established</p>
          </div>
        )}
      </div>
    </div>
  );
}
