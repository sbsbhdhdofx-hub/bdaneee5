import React, { useState } from 'react';
import { db } from '../../lib/db';
import { Settings, Plus, X, ArrowUp, ArrowDown, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SectionManagerProps {
  section: 'reward' | 'closed_server';
  items: any[];
}

export default function SectionManager({ section, items }: SectionManagerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [title1, setTitle1] = useState('');
  const [title2, setTitle2] = useState('');
  const [imageFile, setImageFile] = useState<string | null>(null);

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

  const addItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title1) return;
    try {
      const allItems = db.rankItems.getAll();
      const newItem = {
        id: 'rank_' + Math.random().toString(36).substr(2, 9),
        section,
        title1,
        title2,
        imageUrl: imageFile,
        rank: items.length + 1,
        createdAt: new Date().toISOString()
      };
      db.rankItems.save([...allItems, newItem]);
      setTitle1('');
      setTitle2('');
      setImageFile(null);
    } catch (err) {
      console.error(err);
    }
  };

  const deleteItem = async (id: string, currentRank: number) => {
    try {
      const allItems = db.rankItems.getAll();
      db.rankItems.save(allItems.filter((item: any) => item.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const moveItem = async (id: string, currentRank: number, direction: 'up' | 'down') => {
    const targetRank = direction === 'up' ? currentRank - 1 : currentRank + 1;
    if (targetRank < 1 || targetRank > items.length) return;

    const targetItem = items.find(i => i.rank === targetRank);
    const self = items.find(i => i.id === id);

    if (targetItem && self) {
      try {
        const allItems = db.rankItems.getAll();
        const updatedItems = allItems.map((item: any) => {
          if (item.id === self.id) return { ...item, rank: targetRank };
          if (item.id === targetItem.id) return { ...item, rank: currentRank };
          return item;
        });
        db.rankItems.save(updatedItems);
      } catch (err) {
        console.error(err);
      }
    }
  };

  return (
    <div>
      <button 
        onClick={() => setIsOpen(true)}
        className="p-1 text-text-muted hover:text-white transition-colors"
      >
        <Settings size={14} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-bg-sidebar border border-border-subtle w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col shadow-2xl"
            >
              <div className="px-6 py-4 border-b border-border-subtle flex items-center justify-between bg-bg-card">
                <h3 className="text-[10px] font-bold uppercase tracking-[0.3em] text-text-muted">Archives Control / {section}</h3>
                <button onClick={() => setIsOpen(false)} className="text-text-muted hover:text-white transition-colors">
                  <X size={18}/>
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-8 space-y-12 custom-scrollbar">
                {/* Add Form */}
                <form onSubmit={addItem} className="space-y-6">
                  <div className="flex items-center space-x-3 mb-2">
                    <Plus size={14} className="text-brand-gold" />
                    <h4 className="text-[10px] font-bold uppercase tracking-widest text-white">Append Entry</h4>
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <p className="text-[8px] uppercase tracking-widest text-text-muted">Primary Designation</p>
                      <input 
                        placeholder="The Void" 
                        value={title1}
                        onChange={(e) => setTitle1(e.target.value)}
                        className="w-full bg-bg-main border border-border-subtle p-3 rounded-lg focus:border-white focus:outline-none text-xs tracking-widest"
                      />
                    </div>
                    <div className="space-y-1">
                      <p className="text-[8px] uppercase tracking-widest text-text-muted">Secondary Descriptor</p>
                      <input 
                        placeholder="Fallen Kingdom" 
                        value={title2}
                        onChange={(e) => setTitle2(e.target.value)}
                        className="w-full bg-bg-main border border-border-subtle p-3 rounded-lg focus:border-white focus:outline-none text-xs tracking-widest"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[8px] uppercase tracking-widest text-text-muted">Asset Resource</p>
                    <div className="flex items-center gap-4">
                      {imageFile && (
                        <div className="w-12 h-12 bg-bg-main border border-border-subtle overflow-hidden">
                          <img src={imageFile} className="w-full h-full object-cover" alt="Preview" />
                        </div>
                      )}
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={handleFileChange}
                        className="flex-1 bg-bg-main border border-border-subtle p-2 text-[10px] focus:border-white focus:outline-none file:bg-zinc-800 file:border-none file:text-white file:px-3 file:py-1 file:mr-4 file:text-[9px] file:uppercase file:font-black tracking-tighter"
                      />
                    </div>
                  </div>
                  <button type="submit" className="w-full bg-white text-black py-4 text-[10px] font-black uppercase tracking-[0.3em] hover:bg-neutral-200 transition-all active:scale-[0.98]">
                    Establish Persistence
                  </button>
                </form>

                {/* List Management */}
                <div className="space-y-6">
                   <div className="flex items-center space-x-3 mb-2">
                    <div className="w-3.5 h-3.5 border border-white opacity-20"></div>
                    <h4 className="text-[10px] font-bold uppercase tracking-widest text-white">Manifest Registry</h4>
                   </div>
                   <div className="space-y-2">
                     {items.length === 0 ? (
                       <div className="py-12 border border-dashed border-border-subtle text-center text-text-muted text-[10px] uppercase tracking-[0.2em]">Record is blank</div>
                     ) : (
                       items.map((item) => (
                         <div key={item.id} className="flex items-center justify-between bg-bg-card border border-border-subtle p-3 group hover:border-brand-gold/30 transition-colors">
                           <div className="flex items-center gap-4">
                             <span className="font-mono text-[10px] text-text-muted w-6">#{item.rank}</span>
                             {item.imageUrl ? (
                               <img src={item.imageUrl} className="w-8 h-8 object-cover border border-border-subtle grayscale group-hover:grayscale-0 transition-all" alt="" />
                             ) : (
                               <div className="w-8 h-8 bg-bg-main border border-border-subtle flex items-center justify-center text-[8px] text-text-muted uppercase">N/A</div>
                             )}
                             <div className="overflow-hidden">
                               <p className="text-[10px] font-bold text-white uppercase truncate tracking-widest">{item.title1}</p>
                             </div>
                           </div>
                           <div className="flex items-center gap-2">
                             <button onClick={() => moveItem(item.id, item.rank, 'up')} className="p-1.5 bg-bg-main text-text-muted hover:text-white border border-border-subtle"><ArrowUp size={12}/></button>
                             <button onClick={() => moveItem(item.id, item.rank, 'down')} className="p-1.5 bg-bg-main text-text-muted hover:text-white border border-border-subtle"><ArrowDown size={12}/></button>
                             <button onClick={() => deleteItem(item.id, item.rank)} className="p-1.5 bg-bg-main text-red-900 hover:text-red-500 border border-border-subtle ml-2"><Trash2 size={12}/></button>
                           </div>
                         </div>
                       ))
                     )}
                   </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
