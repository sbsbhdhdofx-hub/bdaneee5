import { UserPlus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { db } from '../../lib/db';
import { useEffect, useState } from 'react';

export default function RightSidebar() {
  const [suggestedUsers, setSuggestedUsers] = useState<any[]>([]);

  useEffect(() => {
    // Show real users only
    const all = db.users.getAll().slice(-5);
    setSuggestedUsers(all);
  }, []);

  return (
    <aside className="w-[300px] border-l border-border-subtle bg-bg-sidebar p-6 hidden lg:flex flex-col fixed top-0 right-0 bottom-0 z-40 overflow-y-auto custom-scrollbar">
      <div className="space-y-10">
        {/* Suggested */}
        <div>
          <h3 className="text-[10px] text-text-muted uppercase tracking-[0.3em] font-black border-b border-border-subtle pb-2 mb-6">Who to Follow</h3>
          <div className="space-y-6">
            {suggestedUsers.length > 0 ? suggestedUsers.map((user) => (
              <div key={user.uid} className="flex items-center justify-between group">
                <Link to={`/profile/${user.username}`} className="flex items-center space-x-3 truncate">
                  <div className="w-8 h-8 bg-bg-card border border-border-subtle overflow-hidden shrink-0">
                    <img src={user.profilePic || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`} alt="" className="w-full h-full object-cover" />
                  </div>
                  <div className="truncate">
                    <p className="text-[10px] font-black text-white group-hover:text-brand-gold transition-colors truncate">{user.displayName}</p>
                    <p className="text-[9px] text-text-muted font-mono truncate">@{user.username}</p>
                  </div>
                </Link>
                <Link to={`/profile/${user.username}`} className="text-[9px] border border-border-subtle px-3 py-1 font-black uppercase tracking-tighter hover:bg-white hover:text-black hover:border-white transition-all shrink-0">
                  Join
                </Link>
              </div>
            )) : (
              <p className="text-[10px] text-text-muted italic font-mono uppercase">No recruits yet</p>
            )}
          </div>
        </div>

      </div>
    </aside>
  );
}
