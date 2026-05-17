
// Mock Database System using LocalStorage
// This manages all data persistent to the local browser session.

const getCollection = (key: string) => {
  try {
    const data = localStorage.getItem(`union_v3_${key}`);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
};

const saveCollection = (key: string, data: any[]) => {
  localStorage.setItem(`union_v3_${key}`, JSON.stringify(data));
};

export const db = {
  users: {
    getAll: () => getCollection('users'),
    getById: (id: string) => getCollection('users').find((u: any) => u.uid === id),
    getByUsername: (username: string) => getCollection('users').find((u: any) => u.username === username.toLowerCase()),
    add: (user: any) => {
      const users = getCollection('users');
      users.push(user);
      saveCollection('users', users);
      
      const usernames = getCollection('usernames');
      usernames.push({ uid: user.uid, username: user.username });
      saveCollection('usernames', usernames);
    },
    update: (id: string, updates: any) => {
      const users = getCollection('users');
      const idx = users.findIndex((u: any) => u.uid === id);
      if (idx !== -1) {
        users[idx] = { ...users[idx], ...updates };
        saveCollection('users', users);
      }
    }
  },
  usernames: {
    get: (username: string) => getCollection('usernames').find((u: any) => u.username === username.toLowerCase())
  },
  posts: {
    getAll: () => getCollection('posts').sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    add: (post: any) => {
      const posts = getCollection('posts');
      const newPost = { 
        ...post, 
        id: 'post_' + Math.random().toString(36).substr(2, 9), 
        createdAt: new Date().toISOString(),
        likesCount: 0,
        commentsCount: 0
      };
      posts.push(newPost);
      saveCollection('posts', posts);
      return newPost;
    },
    delete: (id: string) => {
      const posts = getCollection('posts');
      saveCollection('posts', posts.filter((p: any) => p.id !== id));
      // Cleanup likes and comments
      const likes = getCollection('likes');
      saveCollection('likes', likes.filter((l: any) => l.postId !== id));
      const comments = getCollection('comments');
      saveCollection('comments', comments.filter((c: any) => c.postId !== id));
    },
    like: (postId: string, userId: string) => {
      const likes = getCollection('likes');
      const likeId = `${userId}_${postId}`;
      const exists = likes.find((l: any) => l.id === likeId);
      
      if (exists) {
        saveCollection('likes', likes.filter((l: any) => l.id !== likeId));
        const posts = getCollection('posts');
        const pIdx = posts.findIndex((p: any) => p.id === postId);
        if (pIdx !== -1) {
          posts[pIdx].likesCount = Math.max(0, (posts[pIdx].likesCount || 0) - 1);
          saveCollection('posts', posts);
        }
        return false;
      } else {
        likes.push({ id: likeId, userId, postId });
        saveCollection('likes', likes);
        const posts = getCollection('posts');
        const pIdx = posts.findIndex((p: any) => p.id === postId);
        if (pIdx !== -1) {
          posts[pIdx].likesCount = (posts[pIdx].likesCount || 0) + 1;
          saveCollection('posts', posts);
        }
        return true;
      }
    },
    isLiked: (postId: string, userId: string) => {
      const likes = getCollection('likes');
      return !!likes.find((l: any) => l.userId === userId && l.postId === postId);
    }
  },
  comments: {
    getByPostId: (postId: string) => getCollection('comments').filter((c: any) => c.postId === postId).sort((a: any, b: any) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()),
    add: (comment: any) => {
      const comments = getCollection('comments');
      const newComment = { ...comment, id: 'comment_' + Math.random().toString(36).substr(2, 9), createdAt: new Date().toISOString() };
      comments.push(newComment);
      saveCollection('comments', comments);
      
      const posts = getCollection('posts');
      const pIdx = posts.findIndex((p: any) => p.id === comment.postId);
      if (pIdx !== -1) {
        posts[pIdx].commentsCount = (posts[pIdx].commentsCount || 0) + 1;
        saveCollection('posts', posts);
      }
      return newComment;
    }
  },
  follows: {
    isFollowing: (followerId: string, followingId: string) => {
      const follows = getCollection('follows');
      return !!follows.find((f: any) => f.followerId === followerId && f.followingId === followingId);
    },
    toggle: (followerId: string, followingId: string) => {
      const follows = getCollection('follows');
      const followId = `${followerId}_${followingId}`;
      const exists = follows.find((f: any) => f.id === followId);
      
      if (exists) {
        saveCollection('follows', follows.filter((f: any) => f.id !== followId));
        db.users.update(followingId, { followersCount: Math.max(0, (db.users.getById(followingId)?.followersCount || 0) - 1) });
        db.users.update(followerId, { followingCount: Math.max(0, (db.users.getById(followerId)?.followingCount || 0) - 1) });
        return false;
      } else {
        follows.push({ id: followId, followerId, followingId });
        saveCollection('follows', follows);
        db.users.update(followingId, { followersCount: (db.users.getById(followingId)?.followersCount || 0) + 1 });
        db.users.update(followerId, { followingCount: (db.users.getById(followerId)?.followingCount || 0) + 1 });
        return true;
      }
    }
  },
  rankItems: {
    get: (section: string) => getCollection('rankItems').filter((item: any) => item.section === section).sort((a: any, b: any) => a.rank - b.rank),
    getAll: () => getCollection('rankItems').sort((a: any, b: any) => a.rank - b.rank),
    save: (items: any[]) => saveCollection('rankItems', items)
  },
  system: {
    reset: () => {
      Object.keys(localStorage).forEach(key => {
        if (key.startsWith('union_v3_')) {
          localStorage.removeItem(key);
        }
      });
      window.location.reload();
    }
  }
};
