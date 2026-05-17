import React, { useState, useEffect } from 'react';
import { db } from '../../lib/db';
import { Heart, MessageCircle, Share2, Send, Trash2 } from 'lucide-react';
import { formatDistanceToNow, parseISO } from 'date-fns';
import { cn } from '../../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { Link } from 'react-router-dom';

interface PostCardProps {
  post: any;
  profile: any;
  key?: React.Key;
}

export default function PostCard({ post, profile }: PostCardProps) {
  const [isLiked, setIsLiked] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<any[]>([]);
  const [commentContent, setCommentContent] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setIsLiked(db.posts.isLiked(post.id, profile.uid));
    setComments(db.comments.getByPostId(post.id));

    // Polling for updates
    const interval = setInterval(() => {
      setIsLiked(db.posts.isLiked(post.id, profile.uid));
      setComments(db.comments.getByPostId(post.id));
    }, 2000);

    return () => clearInterval(interval);
  }, [post.id, profile?.uid]);

  const handleLike = async () => {
    if (!profile) return;
    const liked = db.posts.like(post.id, profile.uid);
    setIsLiked(liked);
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentContent.trim()) return;
    setLoading(true);
    try {
      db.comments.add({
        postId: post.id,
        userId: profile?.uid,
        username: profile.username,
        userDisplayName: profile.displayName,
        userProfilePic: profile.profilePic,
        content: commentContent
      });
      setComments(db.comments.getByPostId(post.id));
      setCommentContent('');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (confirm('Delete this post?')) {
      db.posts.delete(post.id);
    }
  };

  const getTime = (date: any) => {
    try {
      if (!date) return '...';
      return formatDistanceToNow(parseISO(date));
    } catch (e) {
      return '...';
    }
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-bg-card border border-border-subtle group hover:border-white transition-colors duration-300"
    >
      <div className="p-6 flex gap-6">
        <Link to={`/profile/${post.username}`} className="shrink-0">
            <img 
              src={post.userProfilePic || "https://api.dicebear.com/7.x/avataaars/svg?seed=neutral"} 
            className="w-10 h-10 md:w-12 md:h-12 border border-border-subtle group-hover:border-white transition-colors object-cover" 
            alt={post.userDisplayName}
            referrerPolicy="no-referrer"
          />
        </Link>
        <div className="flex-1 space-y-3 min-w-0">
          <div className="flex items-center justify-between">
            <Link to={`/profile/${post.username}`} className="flex items-center space-x-2 group/author">
              <span className="font-bold text-sm text-white group-hover/author:text-brand-gold transition-colors truncate max-w-[120px] md:max-w-none">
                {post.userDisplayName}
              </span>
              <span className="text-[10px] text-text-muted font-mono tracking-tighter">@{post.username}</span>
            </Link>
            <div className="flex items-center gap-3">
              <span className="text-[9px] text-text-muted font-mono uppercase tracking-widest">
                {getTime(post.createdAt)}
              </span>
              {post.userId === profile?.uid && (
                <button onClick={handleDelete} className="text-text-muted hover:text-red-500 transition-colors">
                  <Trash2 size={12} />
                </button>
              )}
            </div>
          </div>

          <p className="text-sm md:text-base text-text-primary leading-relaxed whitespace-pre-wrap">{post.content}</p>

          {post.imageUrl && (
            <div className="mt-4 border border-border-subtle overflow-hidden relative group/img">
              <img 
                src={post.imageUrl} 
                className="w-full max-h-[500px] object-cover transition-all duration-700" 
                alt="Post Attachment"
                referrerPolicy="no-referrer"
              />
            </div>
          )}

          <div className="flex items-center gap-8 pt-4 border-t border-border-subtle/30 mt-4">
            <button 
              onClick={handleLike}
              className={cn(
                "flex items-center gap-2 transition-all duration-300 group/stat",
                isLiked ? "text-brand-gold" : "text-text-muted hover:text-brand-gold"
              )}
            >
              <Heart className={cn("w-4 h-4 transition-transform group-hover/stat:scale-110", isLiked && "fill-current")} />
              <span className="text-[10px] font-mono font-bold tracking-widest">{post.likesCount || 0}</span>
            </button>
            <button 
              onClick={() => setShowComments(!showComments)}
              className="flex items-center gap-2 text-text-muted hover:text-white transition-all duration-300 group/stat"
            >
              <MessageCircle className="w-4 h-4 transition-transform group-hover/stat:scale-110" />
              <span className="text-[10px] font-mono font-bold tracking-widest">{post.commentsCount || 0}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Comments Section */}
      <AnimatePresence>
        {showComments && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-bg-sidebar border-t border-border-subtle overflow-hidden"
          >
            <div className="p-6 space-y-6">
              <div className="space-y-4">
                {comments.map((comment) => (
                  <div key={comment.id} className="flex gap-4">
                    <img 
                      src={comment.userProfilePic || "https://api.dicebear.com/7.x/avataaars/svg?seed=comment"} 
                      className="w-8 h-8 border border-border-subtle object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <div className="flex-1 bg-bg-card p-3 border border-border-subtle">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] font-bold text-white uppercase tracking-widest leading-none">@{comment.username}</span>
                        <span className="text-[8px] text-text-muted font-mono uppercase">
                          {getTime(comment.createdAt)}
                        </span>
                      </div>
                      <p className="text-xs text-text-secondary leading-normal">{comment.content}</p>
                    </div>
                  </div>
                ))}
              </div>

              <form onSubmit={handleComment} className="flex gap-2">
                <input 
                  value={commentContent}
                  onChange={(e) => setCommentContent(e.target.value)}
                  placeholder="ADD A COMMENT..."
                  className="flex-1 bg-bg-main border border-border-subtle px-4 py-2 text-[10px] tracking-widest focus:border-white focus:outline-none transition-colors"
                />
                <button 
                  type="submit"
                  disabled={loading || !commentContent.trim()}
                  className="bg-white text-black px-4 py-2 text-xs font-bold uppercase disabled:opacity-30 flex items-center justify-center"
                >
                  <Send size={12} />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
