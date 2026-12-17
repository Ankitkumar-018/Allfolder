import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { challengeAPI, challengePostAPI } from '../services/api';
import useAuth from '../hooks/useAuth';

/* ─── constants ───────────────────────────────────────── */
const CAT_COLORS = {
  health: '#10b981', fitness: '#f59e0b', learning: '#3b82f6',
  productivity: '#8b5cf6', mindfulness: '#ec4899', social: '#06b6d4', other: '#818cf8',
};
const MOODS = [
  { value: 'amazing', emoji: '🚀', label: 'Amazing' },
  { value: 'good',    emoji: '😊', label: 'Good'    },
  { value: 'okay',    emoji: '😐', label: 'Okay'    },
  { value: 'tough',   emoji: '😤', label: 'Tough'   },
  { value: 'failed',  emoji: '😞', label: 'Failed'  },
];
const MEDALS = ['🥇', '🥈', '🥉'];
const DEFAULT_FORM = { title: '', description: '', category: 'fitness', startDate: '', endDate: '', maxParticipants: 50 };

const timeAgo = (d) => {
  const diff = Math.floor((Date.now() - new Date(d)) / 1000);
  if (diff < 60)    return 'just now';
  if (diff < 3600)  return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
};

/* ─── PostCard ──────────────────────────────────────────── */
const PostCard = ({ post, challengeId, currentUserId, onLike, onComment, onDelete }) => {
  const [showComments, setShowComments] = useState(false);
  const [commentText,  setCommentText]  = useState('');
  const [comments,     setComments]     = useState(post.comments || []);
  const [likeCount,    setLikeCount]    = useState(post.likes?.length || 0);
  const [liked,        setLiked]        = useState(post.likes?.some(l => l.userId === currentUserId));
  const [submitting,   setSubmitting]   = useState(false);

  const mood    = MOODS.find(m => m.value === post.mood) || MOODS[1];
  const isOwner = (post.userId?._id || post.userId) === currentUserId;

  const handleLike = async () => {
    const res = await onLike(challengeId, post._id);
    if (res) { setLiked(res.liked); setLikeCount(res.likeCount); }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setSubmitting(true);
    const c = await onComment(challengeId, post._id, commentText.trim());
    if (c) { setComments(prev => [...prev, c]); setCommentText(''); }
    setSubmitting(false);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} style={ps.card}>
      {/* header */}
      <div style={ps.header}>
        <div style={ps.avatar}>{post.userId?.name?.[0]?.toUpperCase() || '?'}</div>
        <div style={ps.meta}>
          <span style={ps.name}>{post.userId?.name || 'User'}</span>
          <span style={ps.time}>Day {post.dayNumber} · {timeAgo(post.createdAt)}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={ps.moodBadge}>{mood.emoji} {mood.label}</span>
          {isOwner && (
            <motion.button whileTap={{ scale: 0.88 }} onClick={() => onDelete(challengeId, post._id)} style={ps.delBtn}>🗑️</motion.button>
          )}
        </div>
      </div>

      {/* caption */}
      {post.caption && <p style={ps.caption}>{post.caption}</p>}

      {/* image */}
      {post.imageUrl && (
        <motion.div whileHover={{ scale: 1.005 }} style={ps.imgWrapper}>
          <img
            src={`http://localhost:5000${post.imageUrl}`}
            alt="Progress"
            style={ps.img}
            onError={e => { e.target.style.display = 'none'; }}
          />
        </motion.div>
      )}

      {/* actions */}
      <div style={ps.actions}>
        <motion.button whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.9 }}
          onClick={handleLike}
          style={{ ...ps.actionBtn, color: liked ? '#f43f5e' : '#64748b' }}>
          {liked ? '❤️' : '🤍'} {likeCount}
        </motion.button>
        <motion.button whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.9 }}
          onClick={() => setShowComments(!showComments)}
          style={{ ...ps.actionBtn, color: showComments ? '#818cf8' : '#64748b' }}>
          💬 {comments.length}
        </motion.button>
      </div>

      {/* comments */}
      <AnimatePresence>
        {showComments && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} style={{ overflow: 'hidden' }}>
            <div style={ps.commentsBox}>
              {!comments.length && <p style={ps.noComments}>No comments yet — cheer them on! 🎉</p>}
              {comments.map((c, i) => (
                <div key={i} style={ps.comment}>
                  <div style={ps.cAvatar}>{c.userId?.name?.[0]?.toUpperCase() || '?'}</div>
                  <div>
                    <span style={ps.cName}>{c.userId?.name} </span>
                    <span style={ps.cText}>{c.text}</span>
                    <div style={ps.cTime}>{timeAgo(c.createdAt)}</div>
                  </div>
                </div>
              ))}
              <form onSubmit={handleComment} style={ps.cForm}>
                <input value={commentText} onChange={e => setCommentText(e.target.value)}
                  placeholder="Add a comment..." style={ps.cInput} disabled={submitting} />
                <motion.button type="submit" whileTap={{ scale: 0.94 }}
                  disabled={!commentText.trim() || submitting} style={ps.cSubmit}>
                  {submitting ? '…' : '→'}
                </motion.button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

/* ─── PostModal ─────────────────────────────────────────── */
const PostModal = ({ challenge, onClose, onPosted }) => {
  const [caption,    setCaption]    = useState('');
  const [mood,       setMood]       = useState('good');
  const [image,      setImage]      = useState(null);
  const [preview,    setPreview]    = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error,      setError]      = useState('');
  const fileRef = useRef();

  const onFile = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) { setError('Image must be under 5MB'); return; }
    setImage(f);
    setPreview(URL.createObjectURL(f));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true); setError('');
    try {
      const fd = new FormData();
      fd.append('caption', caption);
      fd.append('mood', mood);
      if (image) fd.append('image', image);
      const res = await challengePostAPI.createPost(challenge._id, fd);
      onPosted(res.data.data.post);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to post');
    } finally { setSubmitting(false); }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={ms.overlay} onClick={onClose}>
      <motion.div
        initial={{ scale: 0.85, y: 30 }} animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.85, y: 30 }} transition={{ type: 'spring', damping: 22 }}
        style={ms.modal} onClick={e => e.stopPropagation()}
      >
        <div style={ms.mHeader}>
          <div>
            <h3 style={ms.mTitle}>📸 Share Progress</h3>
            <p style={ms.mSub}>{challenge.title}</p>
          </div>
          <motion.button whileTap={{ scale: 0.9 }} onClick={onClose} style={ms.closeBtn}>✕</motion.button>
        </div>

        {error && <div style={ms.errBox}>⚠️ {error}</div>}

        <form onSubmit={handleSubmit} style={ms.form}>
          {/* mood */}
          <div>
            <label style={ms.label}>How did it go today? *</label>
            <div style={ms.moodRow}>
              {MOODS.map(m => (
                <motion.button key={m.value} type="button" whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.92 }}
                  onClick={() => setMood(m.value)}
                  style={{ ...ms.moodBtn, background: mood === m.value ? 'rgba(99,102,241,0.25)' : 'rgba(255,255,255,0.05)', border: mood === m.value ? '2px solid #6366f1' : '2px solid transparent' }}>
                  <span style={{ fontSize: '24px' }}>{m.emoji}</span>
                  <span style={{ fontSize: '10px', color: mood === m.value ? '#a5b4fc' : '#64748b', fontWeight: 600 }}>{m.label}</span>
                </motion.button>
              ))}
            </div>
          </div>

          {/* caption */}
          <div>
            <label style={ms.label}>What did you do today?</label>
            <textarea value={caption} onChange={e => setCaption(e.target.value)}
              placeholder="Share your progress, tips, or how you felt... Your words will motivate others! 💪"
              rows={3} style={ms.textarea} maxLength={500} />
            <div style={ms.charCount}>{caption.length}/500</div>
          </div>

          {/* image */}
          <div>
            <label style={ms.label}>Progress Photo (optional)</label>
            <input type="file" accept="image/*" ref={fileRef} onChange={onFile} style={{ display: 'none' }} />
            {preview ? (
              <div style={{ position: 'relative', borderRadius: '14px', overflow: 'hidden' }}>
                <img src={preview} alt="preview" style={{ width: '100%', maxHeight: '280px', objectFit: 'cover', display: 'block' }} />
                <motion.button type="button" whileHover={{ scale: 1.04 }}
                  onClick={() => { setImage(null); setPreview(null); fileRef.current.value = ''; }}
                  style={ms.removeImg}>
                  ✕ Remove
                </motion.button>
              </div>
            ) : (
              <motion.div whileHover={{ borderColor: '#6366f1', background: 'rgba(99,102,241,0.07)' }}
                onClick={() => fileRef.current.click()} style={ms.uploadZone}>
                <div style={{ fontSize: '40px' }}>📷</div>
                <p style={{ color: '#64748b', fontSize: '14px', margin: '8px 0 4px' }}>Click to upload a photo</p>
                <p style={{ color: '#475569', fontSize: '11px' }}>JPG, PNG, GIF, WEBP · Max 5MB</p>
              </motion.div>
            )}
          </div>

          <motion.button type="submit" disabled={submitting}
            whileHover={{ scale: 1.02, boxShadow: '0 8px 30px rgba(99,102,241,0.5)' }} whileTap={{ scale: 0.97 }}
            style={ms.submitBtn}>
            {submitting ? '⏳ Sharing...' : '🚀 Share with Community'}
          </motion.button>
        </form>
      </motion.div>
    </motion.div>
  );
};

/* ─── main ChallengePage ────────────────────────────────── */
const ChallengePage = () => {
  const { user } = useAuth();
  const [challenges,   setChallenges]   = useState([]);
  const [filter,       setFilter]       = useState('active');
  const [loading,      setLoading]      = useState(true);
  const [showForm,     setShowForm]     = useState(false);
  const [form,         setForm]         = useState(DEFAULT_FORM);
  const [toast,        setToast]        = useState(null);
  const [activeFeedId, setActiveFeedId] = useState(null);
  const [activeTab,    setActiveTab]    = useState('feed');
  const [posts,        setPosts]        = useState([]);
  const [leaderboard,  setLeaderboard]  = useState([]);
  const [feedLoading,  setFeedLoading]  = useState(false);
  const [postModal,    setPostModal]    = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchChallenges = async () => {
    try { setLoading(true); const r = await challengeAPI.getAll(filter); setChallenges(r.data.data.challenges); }
    catch { showToast('Failed to load', 'error'); }
    finally { setLoading(false); }
  };
  useEffect(() => { fetchChallenges(); }, [filter]);

  const openPanel = async (ch, tab) => {
    if (activeFeedId === ch._id && activeTab === tab) { setActiveFeedId(null); return; }
    setActiveFeedId(ch._id); setActiveTab(tab); setFeedLoading(true);
    try {
      if (tab === 'feed') { const r = await challengePostAPI.getPosts(ch._id); setPosts(r.data.data.posts); }
      else                { const r = await challengeAPI.getLeaderboard(ch._id); setLeaderboard(r.data.data.leaderboard); }
    } catch { showToast('Failed to load', 'error'); }
    finally { setFeedLoading(false); }
  };

  const handleJoin = async (id) => {
    try { await challengeAPI.join(id); showToast('Joined! 💪'); fetchChallenges(); }
    catch (err) { showToast(err.response?.data?.message || 'Could not join', 'error'); }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try { await challengeAPI.create(form); showToast('Challenge created! 🏆'); setShowForm(false); setForm(DEFAULT_FORM); fetchChallenges(); }
    catch (err) { showToast(err.response?.data?.message || 'Failed', 'error'); }
  };

  const handleLike = async (cid, pid) => {
    try { const r = await challengePostAPI.likePost(cid, pid); return r.data.data; } catch { return null; }
  };
  const handleComment = async (cid, pid, text) => {
    try { const r = await challengePostAPI.addComment(cid, pid, text); return r.data.data.comment; }
    catch { showToast('Failed to comment', 'error'); return null; }
  };
  const handleDeletePost = async (cid, pid) => {
    if (!window.confirm('Delete this post?')) return;
    try { await challengePostAPI.deletePost(cid, pid); setPosts(p => p.filter(x => x._id !== pid)); showToast('Post deleted'); }
    catch { showToast('Failed to delete', 'error'); }
  };
  const handlePostCreated = (p) => {
    setPosts(prev => [p, ...prev]);
    showToast('Progress shared! You inspired someone today 💪');
  };

  const isParticipant = ch => ch.participants?.some(p => (p.userId?._id || p.userId) === user?._id);

  return (
    <div style={s.page}>
      <div style={s.g1}/><div style={s.g2}/>

      {/* toast */}
      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: -60 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -40 }}
            style={{ ...s.toast, background: toast.type === 'error' ? 'rgba(239,68,68,0.92)' : 'rgba(16,185,129,0.92)' }}>
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>

      {/* post modal */}
      <AnimatePresence>
        {postModal && <PostModal challenge={postModal} onClose={() => setPostModal(null)} onPosted={handlePostCreated} />}
      </AnimatePresence>

      <div style={s.wrap}>
        {/* hero */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} style={s.hero}>
          <div style={{ flex: 1 }}>
            <div style={s.heroBadge}>🏆 Challenges Arena</div>
            <h1 style={s.heroTitle}>Compete,<br/><span style={s.gradText}>Conquer,</span><br/>Inspire! 🔥</h1>
            <p style={s.heroDesc}>Join challenges, post daily progress photos, cheer each other on.</p>
            <div style={s.heroPills}>
              {['📸 Daily Photo Posts','❤️ Like & Comment','🏅 Leaderboard'].map(p => (
                <span key={p} style={s.pill}>{p}</span>
              ))}
            </div>
          </div>
          <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 4, repeat: Infinity }} style={s.heroImg}>
            <img src="https://images.unsplash.com/photo-1552674605-db6ffd4facb5?w=400&auto=format&fit=crop&q=80" alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={e => { e.target.style.display = 'none'; }} />
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg,rgba(245,158,11,0.35),rgba(236,72,153,0.35))' }} />
            <div style={s.heroImgBadge}>
              <span style={{ fontSize: '20px' }}>🏆</span>
              <div><div style={{ fontSize: '18px', fontWeight: 800, lineHeight: 1 }}>{challenges.length}</div><div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.55)' }}>Active</div></div>
            </div>
          </motion.div>
        </motion.div>

        {/* top bar */}
        <div style={s.topBar}>
          <div style={{ display: 'flex', gap: '8px' }}>
            {[['active','🟢 Active'],['ended','🔴 Ended']].map(([v,l]) => (
              <motion.button key={v} whileTap={{ scale: 0.96 }} onClick={() => setFilter(v)}
                style={{ ...s.fBtn, ...(filter===v ? s.fBtnActive : {}) }}>{l}</motion.button>
            ))}
          </div>
          <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={() => setShowForm(!showForm)} style={s.createBtn}>
            {showForm ? '✕ Cancel' : '+ Create Challenge'}
          </motion.button>
        </div>

        {/* create form */}
        <AnimatePresence>
          {showForm && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} style={{ overflow: 'hidden', marginBottom: '20px' }}>
              <div style={s.formCard}>
                <h3 style={s.formTitle}>🏆 Create New Challenge</h3>
                <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div style={s.fg2}>
                    <div style={s.field}><label style={s.label}>Title *</label><input value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="e.g. 30-Day Morning Run" required style={s.input}/></div>
                    <div style={s.field}><label style={s.label}>Category</label>
                      <select value={form.category} onChange={e=>setForm({...form,category:e.target.value})} style={s.input}>
                        {Object.keys(CAT_COLORS).map(c=><option key={c} value={c} style={{background:'#1a1a2e'}}>{c}</option>)}
                      </select>
                    </div>
                  </div>
                  <div style={s.field}><label style={s.label}>Description</label><input value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="What's the challenge about?" style={s.input}/></div>
                  <div style={s.fg2}>
                    <div style={s.field}><label style={s.label}>Start Date *</label><input type="date" value={form.startDate} onChange={e=>setForm({...form,startDate:e.target.value})} required style={s.input}/></div>
                    <div style={s.field}><label style={s.label}>End Date *</label><input type="date" value={form.endDate} onChange={e=>setForm({...form,endDate:e.target.value})} required style={s.input}/></div>
                  </div>
                  <motion.button type="submit" whileHover={{ scale: 1.02 }} style={s.submitBtn}>🚀 Launch Challenge</motion.button>
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* list */}
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}>
            <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity }} style={s.spinner}/>
          </div>
        ) : !challenges.length ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={s.empty}>
            <motion.div animate={{ rotate:[0,10,-10,0] }} transition={{ duration:2, repeat:Infinity }} style={{ fontSize:'64px' }}>🏆</motion.div>
            <h3 style={s.emptyTitle}>No challenges yet!</h3>
            <p style={{ color:'#64748b', marginBottom:'20px' }}>Create the first challenge!</p>
            <motion.button whileHover={{ scale: 1.04 }} onClick={() => setShowForm(true)} style={s.submitBtn}>+ Create</motion.button>
          </motion.div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {challenges.map((ch, i) => {
              const color     = CAT_COLORS[ch.category] || '#818cf8';
              const joined    = isParticipant(ch);
              const totalDays = Math.ceil((new Date(ch.endDate)-new Date(ch.startDate))/86400000);
              const daysLeft  = Math.max(0, Math.ceil((new Date(ch.endDate)-new Date())/86400000));
              const pct       = Math.min(100, Math.round(((totalDays-daysLeft)/totalDays)*100));
              const feedOpen  = activeFeedId === ch._id;

              return (
                <motion.div key={ch._id} initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay: i*0.06 }} style={{ ...s.card, borderTop:`3px solid ${color}` }}>
                  {/* top */}
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'10px' }}>
                    <span style={{ ...s.catTag, background:`${color}20`, color }}>{ch.category}</span>
                    <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
                      {joined && <span style={s.joinedBadge}>✅ Joined</span>}
                      {/* avatars */}
                      {ch.participants?.length > 0 && (
                        <div style={{ display:'flex', alignItems:'center' }}>
                          {ch.participants.slice(0,4).map((p,pi) => (
                            <div key={pi} style={{ ...s.pAvatar, marginLeft: pi>0?'-8px':0, zIndex:10-pi }}>
                              {(p.userId?.name||'?')[0]?.toUpperCase()}
                            </div>
                          ))}
                          {ch.participants.length>4 && <div style={{ ...s.pAvatar, background:'rgba(255,255,255,0.1)', color:'#94a3b8', fontSize:'9px' }}>+{ch.participants.length-4}</div>}
                        </div>
                      )}
                    </div>
                  </div>

                  <h3 style={s.cardTitle}>{ch.title}</h3>
                  {ch.description && <p style={s.cardDesc}>{ch.description}</p>}

                  {/* progress */}
                  <div style={{ display:'flex', alignItems:'center', gap:'10px', marginBottom:'12px' }}>
                    <div style={{ flex:1, height:'6px', background:'rgba(255,255,255,0.08)', borderRadius:'3px', overflow:'hidden' }}>
                      <motion.div initial={{ width:0 }} animate={{ width:`${pct}%` }} transition={{ delay:0.3+i*0.06, duration:0.8 }} style={{ height:'100%', background:color, borderRadius:'3px', minWidth:'4px' }}/>
                    </div>
                    <span style={{ color, fontSize:'11px', fontWeight:700 }}>{pct}%</span>
                  </div>

                  {/* chips */}
                  <div style={{ display:'flex', flexWrap:'wrap', gap:'8px', marginBottom:'14px' }}>
                    {[`👥 ${ch.participants?.length||0}`,`📅 ${totalDays}d`, daysLeft>0?`⏳ ${daysLeft}d left`:'Ended',`👤 ${ch.creator?.name||'Unknown'}`].map((c,ci) => (
                      <span key={ci} style={{ ...s.chip, ...(ci===2&&daysLeft>0?{color:'#fbbf24'}:{}) }}>{c}</span>
                    ))}
                  </div>

                  {/* actions */}
                  <div style={{ display:'flex', gap:'8px', flexWrap:'wrap' }}>
                    {!joined && daysLeft>0 ? (
                      <motion.button whileHover={{ scale:1.03 }} whileTap={{ scale:0.97 }} onClick={() => handleJoin(ch._id)}
                        style={{ ...s.joinBtn, background:`linear-gradient(135deg,${color},${color}bb)` }}>Join 💪</motion.button>
                    ) : joined ? (
                      <motion.button whileHover={{ scale:1.03 }} whileTap={{ scale:0.97 }} onClick={() => setPostModal(ch)} style={s.shareBtn}>
                        📸 Share Today's Progress
                      </motion.button>
                    ) : <span style={s.endedLbl}>Challenge ended</span>}

                    <motion.button whileHover={{ scale:1.03 }} onClick={() => openPanel(ch,'feed')}
                      style={{ ...s.tabBtn, ...(feedOpen&&activeTab==='feed'?s.tabActive:{}) }}>
                      📸 Feed
                    </motion.button>
                    <motion.button whileHover={{ scale:1.03 }} onClick={() => openPanel(ch,'leaderboard')}
                      style={{ ...s.tabBtn, ...(feedOpen&&activeTab==='leaderboard'?s.tabActive:{}) }}>
                      🏅 Ranks
                    </motion.button>
                  </div>

                  {/* expandable panel */}
                  <AnimatePresence>
                    {feedOpen && (
                      <motion.div initial={{ opacity:0, height:0 }} animate={{ opacity:1, height:'auto' }} exit={{ opacity:0, height:0 }} style={{ overflow:'hidden' }}>
                        <div style={s.panel}>
                          {feedLoading ? (
                            <div style={{ display:'flex', justifyContent:'center', padding:'24px' }}>
                              <motion.div animate={{ rotate:360 }} transition={{ duration:1, repeat:Infinity }} style={s.spinSm}/>
                            </div>
                          ) : activeTab==='feed' ? (
                            <div>
                              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'14px' }}>
                                <h4 style={s.panelTitle}>📸 Progress Feed</h4>
                                {joined && (
                                  <motion.button whileHover={{ scale:1.04 }} onClick={() => setPostModal(ch)} style={s.addPostBtn}>
                                    + Add Post
                                  </motion.button>
                                )}
                              </div>
                              {!posts.length ? (
                                <div style={{ textAlign:'center', padding:'28px 0' }}>
                                  <motion.div animate={{ y:[0,-6,0] }} transition={{ duration:2, repeat:Infinity }} style={{ fontSize:'40px' }}>📸</motion.div>
                                  <p style={{ color:'#64748b', marginTop:'10px', fontSize:'14px' }}>
                                    {joined ? 'Be the first to share your progress!' : 'Join the challenge to share your progress!'}
                                  </p>
                                </div>
                              ) : (
                                <div style={{ display:'flex', flexDirection:'column', gap:'12px' }}>
                                  {posts.map(post => (
                                    <PostCard key={post._id} post={post} challengeId={ch._id}
                                      currentUserId={user?._id} onLike={handleLike}
                                      onComment={handleComment} onDelete={handleDeletePost} />
                                  ))}
                                </div>
                              )}
                            </div>
                          ) : (
                            <div>
                              <h4 style={s.panelTitle}>🏆 Leaderboard</h4>
                              {!leaderboard.length ? (
                                <p style={{ color:'#64748b', textAlign:'center', padding:'20px', fontSize:'13px' }}>No data yet 🌟</p>
                              ) : leaderboard.map((e, idx) => (
                                <motion.div key={idx} initial={{ opacity:0, x:-10 }} animate={{ opacity:1, x:0 }} transition={{ delay:idx*0.05 }}
                                  style={{ ...s.lbRow, background: idx===0?'rgba(245,158,11,0.1)':'transparent' }}>
                                  <span style={{ fontSize:'18px', width:'28px', textAlign:'center' }}>{idx<3?MEDALS[idx]:`#${idx+1}`}</span>
                                  <div style={s.lbAvatar}>{e.user?.name?.[0]?.toUpperCase()||'?'}</div>
                                  <span style={{ flex:1, fontSize:'13px', fontWeight:700, color:'#e2e8f0' }}>{e.user?.name||'User'}</span>
                                  <div style={{ display:'flex', gap:'8px' }}>
                                    <span style={s.lbScore}>✅ {e.completionCount}</span>
                                    <span style={s.lbScore}>🔥 {e.currentStreak}</span>
                                  </div>
                                </motion.div>
                              ))}
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

/* ─── styles ─────────────────────────────────────────────── */
const s = {
  page:    { minHeight:'100vh', background:'#0f0f1a', paddingBottom:'60px', position:'relative', overflow:'hidden' },
  g1:      { position:'fixed', top:'-5%', right:'-10%', width:'500px', height:'500px', background:'radial-gradient(circle,rgba(245,158,11,0.07) 0%,transparent 70%)', borderRadius:'50%', filter:'blur(70px)', pointerEvents:'none' },
  g2:      { position:'fixed', bottom:'-10%', left:'-10%', width:'400px', height:'400px', background:'radial-gradient(circle,rgba(236,72,153,0.06) 0%,transparent 70%)', borderRadius:'50%', filter:'blur(60px)', pointerEvents:'none' },
  toast:   { position:'fixed', top:'80px', left:'50%', transform:'translateX(-50%)', backdropFilter:'blur(20px)', color:'#fff', padding:'12px 28px', borderRadius:'12px', fontSize:'14px', fontWeight:700, zIndex:9999, boxShadow:'0 8px 30px rgba(0,0,0,0.3)', whiteSpace:'nowrap' },
  wrap:    { maxWidth:'860px', margin:'0 auto', padding:'24px 20px', position:'relative', zIndex:1 },
  hero:    { display:'flex', justifyContent:'space-between', alignItems:'center', background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:'24px', padding:'28px 32px', marginBottom:'24px', overflow:'hidden', gap:'20px' },
  heroBadge: { display:'inline-block', background:'rgba(245,158,11,0.15)', border:'1px solid rgba(245,158,11,0.3)', color:'#fbbf24', padding:'4px 12px', borderRadius:'20px', fontSize:'12px', fontWeight:700, marginBottom:'12px' },
  heroTitle: { fontSize:'30px', fontWeight:900, color:'#f1f5f9', fontFamily:'Poppins,sans-serif', lineHeight:1.2 },
  gradText:  { background:'linear-gradient(135deg,#f59e0b,#ec4899)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' },
  heroDesc:  { color:'#64748b', fontSize:'13px', lineHeight:1.7, marginTop:'10px' },
  heroPills: { display:'flex', gap:'8px', flexWrap:'wrap', marginTop:'14px' },
  pill:      { background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.1)', color:'#94a3b8', padding:'4px 12px', borderRadius:'20px', fontSize:'11px', fontWeight:600 },
  heroImg:   { width:'200px', height:'160px', borderRadius:'16px', overflow:'hidden', position:'relative', flexShrink:0 },
  heroImgBadge: { position:'absolute', bottom:'10px', left:'10px', display:'flex', alignItems:'center', gap:'8px', background:'rgba(0,0,0,0.7)', backdropFilter:'blur(8px)', padding:'8px 12px', borderRadius:'10px', color:'#fff' },
  topBar:  { display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'18px' },
  fBtn:    { padding:'8px 18px', borderRadius:'10px', border:'1px solid rgba(255,255,255,0.1)', background:'rgba(255,255,255,0.04)', color:'#64748b', cursor:'pointer', fontSize:'13px', fontWeight:600 },
  fBtnActive: { border:'1px solid rgba(99,102,241,0.4)', background:'rgba(99,102,241,0.15)', color:'#818cf8' },
  createBtn: { background:'linear-gradient(135deg,#a855f7,#ec4899)', border:'none', color:'#fff', padding:'10px 20px', borderRadius:'12px', cursor:'pointer', fontWeight:700, fontSize:'14px', boxShadow:'0 4px 20px rgba(168,85,247,0.3)' },
  formCard:  { background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.1)', backdropFilter:'blur(20px)', borderRadius:'20px', padding:'24px' },
  formTitle: { fontSize:'18px', fontWeight:800, color:'#f1f5f9', marginBottom:'18px', fontFamily:'Poppins,sans-serif' },
  fg2:       { display:'grid', gridTemplateColumns:'1fr 1fr', gap:'14px' },
  field:     { display:'flex', flexDirection:'column', gap:'6px' },
  label:     { fontSize:'11px', fontWeight:700, color:'#64748b', textTransform:'uppercase', letterSpacing:'0.8px' },
  input:     { padding:'10px 14px', background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:'10px', color:'#f1f5f9', fontSize:'14px', boxSizing:'border-box', width:'100%' },
  submitBtn: { padding:'12px', background:'linear-gradient(135deg,#a855f7,#ec4899)', border:'none', borderRadius:'12px', color:'#fff', fontSize:'14px', fontWeight:700, cursor:'pointer', fontFamily:'Poppins,sans-serif' },
  spinner:   { width:'36px', height:'36px', border:'3px solid rgba(99,102,241,0.3)', borderTopColor:'#6366f1', borderRadius:'50%' },
  spinSm:    { width:'22px', height:'22px', border:'2px solid rgba(99,102,241,0.3)', borderTopColor:'#6366f1', borderRadius:'50%' },
  empty:     { background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:'24px', padding:'60px 40px', textAlign:'center' },
  emptyTitle:{ fontSize:'22px', fontWeight:800, color:'#f1f5f9', margin:'16px 0 8px', fontFamily:'Poppins,sans-serif' },
  card:      { background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.08)', backdropFilter:'blur(10px)', borderRadius:'20px', padding:'20px' },
  catTag:    { padding:'3px 10px', borderRadius:'8px', fontSize:'11px', fontWeight:700, textTransform:'uppercase' },
  joinedBadge: { background:'rgba(16,185,129,0.15)', border:'1px solid rgba(16,185,129,0.3)', color:'#34d399', padding:'3px 10px', borderRadius:'8px', fontSize:'11px', fontWeight:700 },
  pAvatar:   { width:'24px', height:'24px', borderRadius:'6px', background:'linear-gradient(135deg,#6366f1,#a855f7)', border:'1px solid rgba(15,15,26,0.8)', display:'flex', alignItems:'center', justifyContent:'center', color:'#fff', fontSize:'10px', fontWeight:800 },
  cardTitle: { fontSize:'17px', fontWeight:800, color:'#f1f5f9', marginBottom:'6px', fontFamily:'Poppins,sans-serif' },
  cardDesc:  { color:'#64748b', fontSize:'13px', marginBottom:'14px', lineHeight:1.5 },
  chip:      { background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.1)', color:'#94a3b8', padding:'3px 10px', borderRadius:'8px', fontSize:'11px', fontWeight:600 },
  joinBtn:   { flex:1, minWidth:'90px', padding:'9px', border:'none', borderRadius:'10px', color:'#fff', fontSize:'13px', fontWeight:700, cursor:'pointer' },
  shareBtn:  { flex:1, padding:'9px', border:'none', background:'linear-gradient(135deg,#6366f1,#a855f7)', borderRadius:'10px', color:'#fff', fontSize:'13px', fontWeight:700, cursor:'pointer', boxShadow:'0 4px 15px rgba(99,102,241,0.3)' },
  endedLbl:  { flex:1, textAlign:'center', color:'#64748b', fontSize:'12px', padding:'9px', background:'rgba(255,255,255,0.03)', borderRadius:'10px' },
  tabBtn:    { padding:'8px 14px', background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:'10px', color:'#64748b', fontSize:'12px', fontWeight:600, cursor:'pointer' },
  tabActive: { background:'rgba(99,102,241,0.2)', border:'1px solid rgba(99,102,241,0.4)', color:'#818cf8' },
  panel:     { marginTop:'16px', padding:'16px', background:'rgba(0,0,0,0.2)', borderRadius:'14px', border:'1px solid rgba(255,255,255,0.06)' },
  panelTitle:{ fontSize:'15px', fontWeight:800, color:'#f1f5f9', fontFamily:'Poppins,sans-serif', margin:0 },
  addPostBtn:{ background:'linear-gradient(135deg,#6366f1,#a855f7)', border:'none', color:'#fff', padding:'6px 14px', borderRadius:'8px', cursor:'pointer', fontSize:'12px', fontWeight:700 },
  lbRow:     { display:'flex', alignItems:'center', gap:'10px', padding:'8px 10px', borderRadius:'10px', marginBottom:'4px' },
  lbAvatar:  { width:'28px', height:'28px', borderRadius:'8px', background:'linear-gradient(135deg,#6366f1,#a855f7)', display:'flex', alignItems:'center', justifyContent:'center', color:'#fff', fontSize:'12px', fontWeight:800, flexShrink:0 },
  lbScore:   { background:'rgba(255,255,255,0.06)', padding:'3px 8px', borderRadius:'6px', fontSize:'11px', color:'#94a3b8', fontWeight:600 },
};

const ps = {
  card:       { background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:'16px', padding:'16px', overflow:'hidden' },
  header:     { display:'flex', alignItems:'center', gap:'10px', marginBottom:'10px' },
  avatar:     { width:'36px', height:'36px', borderRadius:'10px', background:'linear-gradient(135deg,#6366f1,#ec4899)', display:'flex', alignItems:'center', justifyContent:'center', color:'#fff', fontSize:'15px', fontWeight:800, flexShrink:0 },
  meta:       { flex:1 },
  name:       { fontSize:'14px', fontWeight:700, color:'#e2e8f0', display:'block' },
  time:       { fontSize:'11px', color:'#64748b' },
  moodBadge:  { background:'rgba(255,255,255,0.08)', border:'1px solid rgba(255,255,255,0.1)', color:'#94a3b8', padding:'3px 10px', borderRadius:'8px', fontSize:'11px', fontWeight:600 },
  delBtn:     { background:'none', border:'none', cursor:'pointer', fontSize:'15px', padding:'2px', opacity:0.6 },
  caption:    { color:'#cbd5e1', fontSize:'14px', lineHeight:1.6, marginBottom:'12px' },
  imgWrapper: { borderRadius:'12px', overflow:'hidden', marginBottom:'12px' },
  img:        { width:'100%', maxHeight:'380px', objectFit:'cover', display:'block' },
  actions:    { display:'flex', gap:'16px', borderTop:'1px solid rgba(255,255,255,0.06)', paddingTop:'10px', marginTop:'4px' },
  actionBtn:  { background:'none', border:'none', cursor:'pointer', fontSize:'14px', fontWeight:700, display:'flex', alignItems:'center', gap:'5px', padding:'4px 8px', borderRadius:'8px' },
  commentsBox:{ marginTop:'12px', padding:'12px', background:'rgba(0,0,0,0.2)', borderRadius:'12px' },
  noComments: { color:'#475569', fontSize:'12px', textAlign:'center', padding:'8px 0' },
  comment:    { display:'flex', gap:'8px', marginBottom:'10px' },
  cAvatar:    { width:'24px', height:'24px', borderRadius:'6px', background:'linear-gradient(135deg,#6366f1,#a855f7)', display:'flex', alignItems:'center', justifyContent:'center', color:'#fff', fontSize:'10px', fontWeight:800, flexShrink:0, marginTop:'2px' },
  cName:      { fontSize:'12px', fontWeight:700, color:'#a5b4fc' },
  cText:      { fontSize:'13px', color:'#cbd5e1' },
  cTime:      { fontSize:'10px', color:'#475569', marginTop:'2px' },
  cForm:      { display:'flex', gap:'8px', marginTop:'10px' },
  cInput:     { flex:1, padding:'8px 12px', background:'rgba(255,255,255,0.07)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:'8px', color:'#f1f5f9', fontSize:'13px' },
  cSubmit:    { padding:'8px 14px', background:'linear-gradient(135deg,#6366f1,#a855f7)', border:'none', borderRadius:'8px', color:'#fff', fontWeight:700, cursor:'pointer', fontSize:'14px' },
};

const ms = {
  overlay:   { position:'fixed', inset:0, background:'rgba(0,0,0,0.75)', backdropFilter:'blur(10px)', zIndex:9000, display:'flex', alignItems:'center', justifyContent:'center', padding:'20px' },
  modal:     { background:'#1a1a2e', border:'1px solid rgba(255,255,255,0.12)', borderRadius:'24px', padding:'28px', width:'100%', maxWidth:'520px', maxHeight:'90vh', overflowY:'auto', boxShadow:'0 30px 80px rgba(0,0,0,0.6)' },
  mHeader:   { display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'22px' },
  mTitle:    { fontSize:'20px', fontWeight:800, color:'#f1f5f9', fontFamily:'Poppins,sans-serif' },
  mSub:      { color:'#64748b', fontSize:'12px', marginTop:'3px' },
  closeBtn:  { background:'rgba(255,255,255,0.08)', border:'none', color:'#94a3b8', width:'32px', height:'32px', borderRadius:'8px', cursor:'pointer', fontSize:'16px', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 },
  errBox:    { background:'rgba(239,68,68,0.15)', border:'1px solid rgba(239,68,68,0.3)', color:'#fca5a5', padding:'10px 14px', borderRadius:'10px', marginBottom:'16px', fontSize:'13px' },
  form:      { display:'flex', flexDirection:'column', gap:'18px' },
  label:     { display:'block', fontSize:'11px', fontWeight:700, color:'#64748b', textTransform:'uppercase', letterSpacing:'0.8px', marginBottom:'8px' },
  moodRow:   { display:'flex', gap:'8px' },
  moodBtn:   { flex:1, padding:'10px 4px', borderRadius:'10px', cursor:'pointer', display:'flex', flexDirection:'column', alignItems:'center', gap:'4px', transition:'all 0.15s' },
  textarea:  { width:'100%', padding:'12px 14px', background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:'10px', color:'#f1f5f9', fontSize:'14px', resize:'vertical', lineHeight:1.6, boxSizing:'border-box' },
  charCount: { textAlign:'right', fontSize:'11px', color:'#475569', marginTop:'4px' },
  uploadZone:{ border:'2px dashed rgba(255,255,255,0.15)', borderRadius:'14px', padding:'32px', textAlign:'center', cursor:'pointer', transition:'all 0.2s' },
  removeImg: { position:'absolute', top:'10px', right:'10px', background:'rgba(0,0,0,0.7)', border:'1px solid rgba(255,255,255,0.2)', color:'#fff', padding:'5px 12px', borderRadius:'8px', cursor:'pointer', fontSize:'12px', fontWeight:600 },
  submitBtn: { padding:'13px', background:'linear-gradient(135deg,#6366f1,#a855f7)', border:'none', borderRadius:'12px', color:'#fff', fontSize:'15px', fontWeight:700, cursor:'pointer', boxShadow:'0 4px 20px rgba(99,102,241,0.4)', fontFamily:'Poppins,sans-serif' },
};

export default ChallengePage;
