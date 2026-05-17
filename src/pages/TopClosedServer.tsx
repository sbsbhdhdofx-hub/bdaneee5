import React, { useState, useEffect } from 'react';
import { db } from '../lib/db';
import { Server, Zap } from 'lucide-react';
import { motion } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import SectionManager from '../components/ui/SectionManager';

export default function TopClosedServer() {
  const [items, setItems] = useState<any[]>([]);
  const { user } = useAuth();
  const isOwner = user?.username === 'zezo';

  useEffect(() => {
    const fetchItems = () => {
      const all = db.rankItems.get('closed_server');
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
            <div className="w-12 h-12 bg-white flex items-center justify-center">
              <Server size={24} className="text-black" />
            </div>
            <h1 className="text-4xl font-black text-white italic uppercase tracking-tighter">Closed Server</h1>
          </div>
          {isOwner && <SectionManager section="closed_server" items={items} />}
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {items.length > 0 ? items.map((item, index) => (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.05 }}
            key={item.id} 
            className="flex flex-col bg-bg-card border border-border-subtle p-8 group hover:border-white/50 transition-all relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-4 opacity-10 font-black italic text-6xl -mr-4 -mt-4 text-white">
              {index + 1}
            </div>
            
            <div className="relative z-10 space-y-6">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 bg-zinc-900 border border-border-subtle flex items-center justify-center group-hover:border-white transition-all">
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt="" className="w-full h-full object-cover transition-opacity" />
                  ) : (
                    <Zap size={16} className="text-text-muted group-hover:text-white" />
                  )}
                </div>
                <span className="font-mono text-[9px] uppercase tracking-widest text-text-muted">Sector {String.fromCharCode(65 + index)}{index + 1}</span>
              </div>

              <div>
                <h3 className="text-xl font-black text-white uppercase tracking-tight group-hover:text-brand-gold transition-colors">{item.title1}</h3>
                <p className="text-[10px] text-text-muted font-mono uppercase tracking-[0.3em] mt-1">{item.title2}</p>
              </div>

              <div className="pt-6 border-t border-white/5 flex justify-between items-center">
                <span className="text-[9px] text-text-muted font-mono uppercase">Status: Isolated</span>
                <button className="text-[9px] font-black uppercase text-white/40 hover:text-white transition-colors">Access Sector</button>
              </div>
            </div>
          </motion.div>
        )) : (
          <div className="col-span-2 text-center py-20 border border-dashed border-border-subtle bg-bg-card/30">
            <p className="text-text-muted font-mono text-[10px] uppercase tracking-widest">No servers registered</p>
          </div>
        )}
      </div>
    </div>
  );
}
