import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Home, Search, LogOut, Award, Server, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../lib/utils';

interface NavbarProps {
  profile: any;
}

export default function Navbar({ profile }: NavbarProps) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  const navItems = [
    { icon: Home, label: 'Dashboard', path: '/' },
    { icon: Search, label: 'Search', path: '/search' },
    { icon: Award, label: 'Top Reward', path: '/top-reward' },
    { icon: Server, label: 'Closed Server', path: '/top-closed-server' },
    { icon: User, label: 'Profile', path: `/profile/${profile?.username}` },
  ];

  return (
    <nav className="w-full md:w-[240px] md:fixed md:top-0 md:bottom-0 bg-bg-sidebar border-b md:border-b-0 md:border-r border-border-subtle flex flex-col p-6 z-50">
      <div className="mb-10 flex items-center gap-3">
        <div className="w-10 h-10 bg-brand-gold flex items-center justify-center rounded-sm">
          <span className="text-black font-black text-xl italic leading-none">R</span>
        </div>
        <div>
          <h1 className="text-lg font-black text-white tracking-widest uppercase leading-none">Reward</h1>
          <p className="text-[10px] uppercase tracking-[0.2em] text-brand-gold font-bold mt-1">Union</p>
        </div>
      </div>
      
      <div className="space-y-1 flex-col md:flex flex-grow">
        {navItems.map((item) => (
          <Link 
            key={item.label}
            to={item.path} 
            className={cn(
              "flex items-center space-x-4 p-3 transition-all group border border-transparent",
              location.pathname === item.path 
                ? "bg-white/5 border-white/10 text-brand-gold" 
                : "text-text-secondary hover:text-white hover:bg-white/5"
            )}
          >
            <item.icon size={18} className={cn(
              "transition-transform group-hover:scale-110",
              location.pathname === item.path ? "text-brand-gold" : "text-text-muted group-hover:text-white"
            )} />
            <span className="text-[11px] uppercase tracking-widest font-black">{item.label}</span>
          </Link>
        ))}
      </div>

      <div className="mt-auto hidden md:block pt-6">
        <div className="bg-bg-card p-4 border border-border-subtle">
          <div className="flex items-center space-x-3 mb-6">
            <img 
              src={profile?.profilePic || "https://api.dicebear.com/7.x/avataaars/svg?seed=neutral"} 
              alt="Profile" 
              className="w-8 h-8 border border-border-subtle object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="overflow-hidden">
              <p className="text-[10px] font-black text-white uppercase truncate">{profile?.displayName || 'User'}</p>
              <p className="text-[9px] text-text-muted font-mono truncate">@{profile?.username}</p>
            </div>
          </div>
          <div className="space-y-2">
            <button 
              onClick={handleLogout}
              className="w-full py-2 bg-zinc-900 border border-border-subtle text-text-muted text-[9px] uppercase font-black tracking-widest hover:text-white hover:border-white transition-all flex items-center justify-center gap-2 group"
            >
              <LogOut size={12} className="group-hover:translate-x-1 transition-transform" />
              Disconnect
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
