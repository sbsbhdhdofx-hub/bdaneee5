import React, { useState, useEffect } from 'react';
import { db } from '../lib/db';
import { useAuth } from '../context/AuthContext';
import { ArrowRight, Shield, Zap, AlertCircle, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Auth() {
  const { login } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Form states
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [profilePic, setProfilePic] = useState('https://api.dicebear.com/7.x/avataaars/svg?seed=neutral');
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setImagePreview(base64String);
        setProfilePic(base64String);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    const cleanUsername = username.toLowerCase().trim();

    try {
      if (isLogin) {
        const usernameDoc = db.usernames.get(cleanUsername);
        
        if (!usernameDoc) {
          throw new Error('IDENTITY NOT FOUND IN REGISTRY');
        }

        const userData = db.users.getById(usernameDoc.uid);

        if (!userData) {
          throw new Error('ENTITY DATA CORRUPTED');
        }
        
        if (userData.password && userData.password !== password) {
          throw new Error('RESOURCE ACCESS DENIED: INCORRECT KEY');
        }

        login({
          uid: userData.uid,
          username: userData.username,
          displayName: userData.displayName,
          profilePic: userData.profilePic,
          bio: userData.bio
        });
      } else {
        if (cleanUsername.length < 1) throw new Error('USERNAME REQUIRED');
        
        const existingUsername = db.usernames.get(cleanUsername);
        
        if (existingUsername) {
          setError('NAME ALREADY TAKEN. SWITCHING TO ACCESS PROTOCOL...');
          setTimeout(() => {
            setIsLogin(true);
            setError(null);
          }, 2000);
          setLoading(false);
          return;
        }

        const fakeUid = 'user_' + Math.random().toString(36).substr(2, 9);

        const newUser = {
          uid: fakeUid,
          username: cleanUsername,
          displayName: displayName || username,
          profilePic: profilePic,
          password: password,
          bio: '',
          followersCount: 0,
          followingCount: 0,
          createdAt: new Date().toISOString()
        };

        db.users.add(newUser);
        setSuccess('IDENTITY ESTABLISHED. WELCOME TO THE UNION.');

        setTimeout(() => {
          login({
            uid: fakeUid,
            username: newUser.username,
            displayName: newUser.displayName,
            profilePic: newUser.profilePic
          });
        }, 1500);
      }
    } catch (err: any) {
      setError(err.message || 'SYSTEM ERROR DETECTED');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg-main p-6 font-sans">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(212,175,55,0.03),transparent_70%)]"></div>
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-gold/5 blur-[120px] rounded-full"></div>
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-zinc-900/50 backdrop-blur-xl border border-white/10 p-10 relative shadow-2xl rounded-2xl"
      >
        <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-brand-gold/50 -translate-x-1 -translate-y-1"></div>
        <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-brand-gold/50 translate-x-1 translate-y-1"></div>

        <div className="mb-12 text-center space-y-4">
          <div className="w-16 h-16 bg-brand-gold mx-auto flex items-center justify-center shadow-[0_0_30px_rgba(212,175,55,0.2)] rounded-sm">
            <span className="text-black font-black text-4xl italic">R</span>
          </div>
          <div>
            <h1 className="text-3xl font-black text-white tracking-tighter uppercase leading-none">Reward Union</h1>
            <p className="text-[10px] uppercase tracking-[0.4em] text-brand-gold font-black mt-2">Access Portal</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-[9px] font-black text-text-muted uppercase tracking-widest flex items-center gap-2">
                <Zap size={10} className="text-brand-gold" /> Username
              </label>
              <div className="relative group">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-gold font-mono text-sm opacity-50">@</span>
                <input 
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="username"
                  className="w-full pl-10 pr-4 py-4 bg-black/40 border border-white/5 rounded-xl focus:border-brand-gold/40 focus:outline-none transition-all font-mono text-sm tracking-wider"
                />
              </div>
            </div>

            <AnimatePresence mode="wait">
              {!isLogin && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-4 overflow-hidden"
                >
                  <div className="space-y-2">
                    <label className="text-[9px] font-black text-text-muted uppercase tracking-widest">Display Name</label>
                    <input 
                      type="text"
                      required
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="display name"
                      className="w-full px-5 py-4 bg-black/40 border border-white/5 rounded-xl focus:border-brand-gold/40 focus:outline-none transition-all text-sm tracking-widest font-black"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black text-text-muted uppercase tracking-widest">Visual Identity</label>
                    <div className="flex items-center gap-6 bg-black/20 p-4 border border-white/5">
                      <div className="w-14 h-14 border border-brand-gold/30 overflow-hidden bg-zinc-900 shrink-0">
                        <img 
                          src={imagePreview || profilePic} 
                          alt="Preview" 
                          className="w-full h-full object-cover" 
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div className="flex-1">
                        <label className="cursor-pointer bg-zinc-800 text-white px-4 py-2 text-[9px] font-black uppercase tracking-widest hover:bg-brand-gold hover:text-black transition-all block text-center">
                          Upload Node Image
                          <input 
                            type="file"
                            accept="image/*"
                            onChange={handleImageChange}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="space-y-2">
              <label className="text-[9px] font-black text-text-muted uppercase tracking-widest flex items-center gap-2">
                <Shield size={10} className="text-brand-gold" /> Password
              </label>
              <input 
                type="password"
                value={password}
                required
                onChange={(e) => setPassword(e.target.value)}
                placeholder="password"
                className="w-full px-5 py-4 bg-black/40 border border-white/5 focus:border-brand-gold/40 focus:outline-none transition-all font-mono tracking-[0.5em]"
              />
            </div>
          </div>

          <div className="space-y-4">
            <AnimatePresence>
              {error && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-3 text-[10px] text-red-500 font-black uppercase tracking-widest border-l-2 border-red-500 pl-4 py-2 bg-red-500/5"
                >
                  <AlertCircle size={14} />
                  {error}
                </motion.div>
              )}
              {success && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-3 text-[10px] text-brand-gold font-black uppercase tracking-widest border-l-2 border-brand-gold pl-4 py-2 bg-brand-gold/5"
                >
                  <Zap size={14} />
                  {success}
                </motion.div>
              )}
            </AnimatePresence>

            <button 
              type="submit"
              disabled={loading}
              className="w-full py-5 bg-white text-black font-black uppercase tracking-[0.4em] text-xs flex items-center justify-center gap-4 hover:bg-brand-gold transition-all shadow-xl active:scale-95 disabled:opacity-50"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-black/30 border-t-black animate-spin rounded-full"></div>
              ) : (
                <>
                  {isLogin ? 'LOGIN' : 'REGISTER'}
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </div>
        </form>

        <div className="mt-12 flex flex-col items-center gap-6">
          <button 
            onClick={() => {
              setIsLogin(!isLogin);
              setError(null);
            }}
            className="text-[10px] font-black uppercase tracking-widest text-text-muted hover:text-brand-gold transition-colors text-center"
          >
            {isLogin ? "don't have account? REGISTER ONE" : "ALREADY HAVE ACCOUNT? LOGIN"}
          </button>
          
          <div className="h-px w-12 bg-white/5"></div>
          
          <button 
            onClick={() => {
              if (confirm('CRITICAL ACTION: Resetting system will erase all local registry data. Proceed?')) {
                db.system.reset();
              }
            }}
            className="flex items-center gap-2 text-[9px] text-text-muted/40 hover:text-red-500 transition-colors uppercase tracking-[0.4em] font-mono group"
          >
            <RefreshCw size={10} className="group-hover:rotate-180 transition-transform duration-700" />
            System_Wipe
          </button>
        </div>
      </motion.div>
    </div>
  );
}
