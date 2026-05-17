import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { db } from '../lib/db';
import { cn } from '../lib/utils';
import { Edit2, Check, X, Heart, MessageCircle } from 'lucide-react';
import { motion } from 'motion/react';
import PostCard from '../components/ui/PostCard';

interface ProfileProps {
  currentUserProfile: any;
}

export default function Profile({ currentUserProfile }: ProfileProps) {
  const { username } = useParams();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);

  // Edit states
  const [editDisplayName, setEditDisplayName] = useState('');
  const [editBio, setEditBio] = useState('');
  const [editPic, setEditPic] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      try {
        const userData = db.users.getByUsername(username || '');
        
        if (!userData) {
          setProfile(null);
          setLoading(false);
          return;
        }

        setProfile(userData);
        setEditDisplayName(userData.displayName);
        setEditBio(userData.bio || '');
        setEditPic(userData.profilePic || '');

        // Fetch posts
        const allPosts = db.posts.getAll();
        setPosts(allPosts.filter((p: any) => p.userId === userData.uid));

        // Check if following
        if (currentUserProfile && currentUserProfile.uid !== userData.uid) {
          setIsFollowing(db.follows.isFollowing(currentUserProfile.uid, userData.uid));
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [username, currentUserProfile?.uid]);

  const handleFollow = async () => {
    if (!currentUserProfile || !profile) return;
    const following = db.follows.toggle(currentUserProfile.uid, profile.uid);
    setIsFollowing(following);
    // Refresh profile to see counts
    setProfile(db.users.getById(profile.uid));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 500000) {
        alert('Image too large. Please pick an image under 500KB.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditPic(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProfile = async () => {
    if (!currentUserProfile || !profile) return;
    try {
      db.users.update(currentUserProfile.uid, {
        displayName: editDisplayName,
        bio: editBio,
        profilePic: editPic
      });
      setProfile(db.users.getById(profile.uid));
      setIsEditing(false);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <div className="w-12 h-12 border border-brand-gold/30 border-t-brand-gold animate-spin rounded-full"></div>
      <p className="font-black text-[10px] uppercase tracking-[0.4em] text-brand-gold">Retrieving Entity</p>
    </div>
  );
  if (!profile) return (
    <div className="flex flex-col items-center justify-center py-20 gap-4 border border-red-900/30 bg-red-900/5">
      <X size={48} className="text-red-900 opacity-20" />
      <h2 className="text-xl font-black uppercase tracking-tighter text-red-900">Entity Not Found</h2>
      <button onClick={() => navigate('/')} className="text-[10px] underline uppercase tracking-widest text-text-muted hover:text-white transition-colors">Return to Home</button>
    </div>
  );

  const isMyProfile = currentUserProfile?.uid === profile.uid;

  return (
    <div className="max-w-3xl mx-auto space-y-12 pb-20">
      {/* Profile Header */}
      <div className="bg-bg-sidebar border border-border-subtle p-8 md:p-12 relative overflow-hidden group/header shadow-2xl">
        <div className="absolute top-0 right-0 w-32 h-32 bg-brand-gold/5 blur-3xl rounded-full translate-x-16 -translate-y-16"></div>
        <div className="flex flex-col md:flex-row gap-8 md:gap-12 items-center md:items-start relative z-10">
          <div className="relative group overflow-hidden border border-border-subtle aspect-square w-32 md:w-48 bg-bg-main shadow-lg">
            <img 
              src={(isEditing ? editPic : profile.profilePic) || "https://api.dicebear.com/7.x/avataaars/svg?seed=placeholder"} 
              className="w-full h-full object-cover transition-all group-hover:scale-105 duration-700"
              alt={profile.displayName}
              referrerPolicy="no-referrer"
            />
            {isMyProfile && isEditing && (
              <div className="absolute inset-0 bg-black/80 flex items-center justify-center backdrop-blur-sm">
                <label className="cursor-pointer bg-white text-black px-4 py-2 text-[10px] font-black uppercase tracking-[0.2em] hover:bg-brand-gold transition-colors text-center whitespace-nowrap">
                  Upload Media
                  <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                </label>
              </div>
            )}
            {isMyProfile && !isEditing && (
              <button 
                onClick={() => setIsEditing(true)}
                className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white"
              >
                <Edit2 size={24} className="hover:text-brand-gold transition-colors" />
              </button>
            )}
          </div>

          <div className="flex-1 space-y-6 text-center md:text-left">
            <div className="space-y-4">
              {isEditing ? (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[8px] uppercase tracking-widest text-text-muted">Designation</label>
                    <input 
                      value={editDisplayName}
                      onChange={(e) => setEditDisplayName(e.target.value)}
                      className="text-xl h-14 font-black bg-bg-main border border-border-subtle px-6 rounded-xl w-full focus:border-brand-gold/30 focus:outline-none tracking-tight"
                      placeholder="Display Name"
                    />
                  </div>
                </div>
              ) : (
                <header className="space-y-1">
                   <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4">
                      <h1 className="text-3xl md:text-5xl font-black text-white uppercase tracking-tighter leading-none">{profile.displayName}</h1>
                      {isMyProfile && <span className="text-[8px] bg-brand-gold text-black px-2 py-0.5 rounded-full font-black uppercase tracking-widest self-center">Self</span>}
                   </div>
                   <p className="font-mono text-brand-gold/60 text-xs tracking-[0.2em] uppercase">@{profile.username}</p>
                </header>
              )}
            </div>

            {isEditing ? (
              <div className="space-y-1">
                <label className="text-[8px] uppercase tracking-widest text-text-muted">Status Message</label>
                <textarea 
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  className="w-full bg-bg-main border border-border-subtle p-6 rounded-xl h-32 text-sm focus:border-brand-gold/30 focus:outline-none resize-none tracking-tight leading-relaxed"
                  placeholder="Broadcast your mission..."
                />
              </div>
            ) : (
              <p className="text-text-secondary leading-relaxed max-w-lg font-medium text-sm md:text-base border-l border-brand-gold/20 pl-6 italic">
                {profile.bio || "Entity status is currently unlisted."}
              </p>
            )}

            <div className="flex items-center gap-16 justify-center md:justify-start pt-4">
              <div className="text-center md:text-left relative">
                <p className="text-2xl font-black text-white leading-none tracking-tighter">{profile.followersCount || 0}</p>
                <p className="text-[9px] uppercase tracking-[0.3em] font-black text-text-muted mt-2">Follows</p>
                <div className="absolute -left-4 top-1 w-px h-8 bg-zinc-800"></div>
              </div>
              <div className="text-center md:text-left relative">
                <p className="text-2xl font-black text-white leading-none tracking-tighter">{profile.followingCount || 0}</p>
                <p className="text-[9px] uppercase tracking-[0.3em] font-black text-text-muted mt-2">Watching</p>
                <div className="absolute -left-4 top-1 w-px h-8 bg-zinc-800"></div>
              </div>
            </div>

            <div className="pt-8 flex gap-4 justify-center md:justify-start">
              {isMyProfile ? (
                isEditing ? (
                  <>
                    <button 
                      onClick={handleSaveProfile}
                      className="bg-white text-black px-12 py-4 text-[10px] font-black uppercase tracking-[0.3em] hover:bg-brand-gold transition-all shadow-lg active:scale-95"
                    >
                      Update Identity
                    </button>
                    <button 
                      onClick={() => {
                        setIsEditing(false);
                        setEditDisplayName(profile.displayName);
                        setEditBio(profile.bio || '');
                        setEditPic(profile.profilePic || '');
                      }}
                      className="border border-border-subtle px-10 py-4 text-[10px] font-black uppercase tracking-[0.3em] flex items-center gap-2 hover:bg-white/5 transition-colors"
                    >
                      Abort
                    </button>
                  </>
                ) : (
                  <button 
                    onClick={() => setIsEditing(true)}
                    className="bg-zinc-900 border border-border-subtle text-white px-10 py-4 text-[10px] font-black uppercase tracking-[0.3em] hover:border-brand-gold transition-all active:scale-95 flex items-center gap-3 group/edit"
                  >
                    Modify Entry <Edit2 size={12} className="group-hover:rotate-12 transition-transform" />
                  </button>
                )
              ) : (
                <button 
                  onClick={handleFollow}
                  className={cn(
                    "px-14 py-4 text-[10px] font-black uppercase tracking-[0.4em] transition-all duration-500 shadow-xl",
                    isFollowing 
                      ? "border border-red-900/50 text-red-500 hover:bg-red-500 hover:text-white" 
                      : "bg-white text-black hover:bg-brand-gold"
                  )}
                >
                  {isFollowing ? 'Sever Link' : 'Establish Link'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* User Posts */}
      <div className="space-y-8">
        <div className="border-b border-border-subtle pb-2 flex items-center justify-between">
           <h3 className="text-[10px] font-bold uppercase tracking-[0.3em] text-text-muted">User Posts</h3>
           <span className="text-[10px] font-mono text-text-muted">{posts.length} POSTS</span>
        </div>
        {posts.length === 0 ? (
          <div className="text-center py-24 bg-bg-card border border-border-subtle uppercase text-[10px] tracking-[0.2em] font-bold text-text-muted">
            Void detected / no activity found
          </div>
        ) : (
          <div className="space-y-8">
            {posts.map(post => (
              <PostCard key={post.id} post={post} profile={currentUserProfile} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
