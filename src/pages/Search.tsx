import { useState, useEffect } from 'react';
import { db } from '../lib/db';
import { Search as SearchIcon, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';

export default function Search() {
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (searchTerm.trim()) {
        handleSearch();
      } else {
        setResults([]);
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm]);

  const handleSearch = async () => {
    setLoading(true);
    try {
      const term = searchTerm.toLowerCase();
      const allUsers = db.users.getAll();
      const filtered = allUsers.filter((u: any) => 
        u.username.includes(term) || u.displayName.toLowerCase().includes(term)
      ).slice(0, 10);
      
      setResults(filtered);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-12 pb-20">
      <div className="space-y-6">
        <div className="flex items-center space-x-4 mb-4">
          <div className="w-10 h-10 border border-border-subtle flex items-center justify-center">
            <SearchIcon className="w-5 h-5 text-text-muted" />
          </div>
          <div className="flex-grow">
            <h1 className="text-[10px] text-brand-gold uppercase tracking-[0.4em] font-black">Registry Lookup</h1>
          </div>
        </div>

        <div className="bg-bg-card border border-border-subtle p-2 focus-within:border-brand-gold/30 transition-all group shadow-2xl">
          <div className="flex items-center px-4">
            <input 
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="SEARCH BY USERNAME OR DISPLAY NAME..."
              className="w-full bg-transparent py-4 text-sm focus:outline-none placeholder:text-text-muted tracking-widest uppercase"
            />
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {loading && <div className="text-center py-10 font-mono text-[10px] animate-pulse uppercase tracking-[0.3em] text-brand-gold">Scanning Union Registry...</div>}
        
        {!loading && results.length === 0 && searchTerm && (
          <div className="text-center py-20 bg-bg-sidebar border border-border-subtle text-[10px] uppercase tracking-[0.2em] text-text-muted italic">
            No citizens found under that designation
          </div>
        )}

        <AnimatePresence>
          {results.map((user, index) => (
            <motion.div
              key={user.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Link 
                to={`/profile/${user.username}`}
                className="flex items-center justify-between p-4 bg-bg-card border border-border-subtle hover:border-white transition-all group"
              >
                <div className="flex items-center space-x-4">
                  <img 
                    src={user.profilePic || "https://api.dicebear.com/7.x/avataaars/svg?seed=neutral"} 
                    alt={user.displayName}
                    className="w-12 h-12 border border-border-subtle group-hover:border-white transition-colors object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <h3 className="text-sm font-serif italic text-white group-hover:text-brand-gold transition-colors">{user.displayName}</h3>
                    <p className="text-[10px] text-text-muted font-mono tracking-tighter">@{user.username}</p>
                  </div>
                </div>
                <div className="flex items-center text-text-muted group-hover:text-brand-gold transition-colors">
                  <span className="text-[10px] uppercase tracking-[0.4em] font-black mr-4 opacity-0 group-hover:opacity-100 transition-all translate-x-2 group-hover:translate-x-0">Access Dossier</span>
                  <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            </motion.div>
          ))}
        </AnimatePresence>

        {!searchTerm && (
          <div className="text-center py-20 opacity-30">
            <SearchIcon className="w-12 h-12 mx-auto mb-4 text-text-muted" />
            <p className="text-[10px] uppercase tracking-[0.2em] text-text-muted">Initiate scan to begin</p>
          </div>
        )}
      </div>
    </div>
  );
}
