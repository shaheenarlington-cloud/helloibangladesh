import { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import {
  INITIAL_ACTIVITIES,
  INITIAL_MEMBERS,
  INITIAL_MODERATION_LOGS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PENDING_REGISTRATIONS,
  INITIAL_POSTS,
} from './data/mockData';
import {
  ActivityItem,
  AppScreen,
  AudienceType,
  AuthTab,
  Member,
  ModerationLog,
  NotificationItem,
  PendingRegistration,
  Post,
  PostCategory,
} from './types';
import { getInitials } from './utils/formatters';
import { AuthScreens } from './components/auth/AuthScreens';
import { NavigationShell } from './components/layout/NavigationShell';
import { HomeFeedScreen } from './components/feed/HomeFeedScreen';
import { CreatePostScreen } from './components/feed/CreatePostScreen';
import { DirectoryScreen } from './components/directory/DirectoryScreen';
import { ProfileScreen } from './components/profile/ProfileScreen';
import { PostDetailScreen } from './components/feed/PostDetailScreen';
import { AdminDashboardScreen } from './components/admin/AdminDashboardScreen';

const STORAGE_KEY = 'hello_bd_first_state_v1';

interface PersistedState {
  isAuthenticated: boolean;
  currentUserId: string;
  members: Member[];
  posts: Post[];
  pendingRegistrations: PendingRegistration[];
  moderationLogs: ModerationLog[];
  activities: ActivityItem[];
  notifications: NotificationItem[];
}

function loadInitialState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedState;
      if (parsed && Array.isArray(parsed.members) && Array.isArray(parsed.posts)) {
        return parsed;
      }
    }
  } catch {
    // Fallback to defaults if storage is unavailable
  }
  return {
    isAuthenticated: false,
    currentUserId: 'm1',
    members: INITIAL_MEMBERS,
    posts: INITIAL_POSTS,
    pendingRegistrations: INITIAL_PENDING_REGISTRATIONS,
    moderationLogs: INITIAL_MODERATION_LOGS,
    activities: INITIAL_ACTIVITIES,
    notifications: INITIAL_NOTIFICATIONS,
  };
}

export default function App() {
  const [state, setState] = useState<PersistedState>(() => loadInitialState());
  const [screen, setScreen] = useState<AppScreen>(() =>
    loadInitialState().isAuthenticated ? 'feed' : 'auth',
  );
  const [authTab, setAuthTab] = useState<AuthTab>('login');
  const [otpPurpose, setOtpPurpose] = useState<'register' | 'reset'>('register');
  const [lastSubmittedReg, setLastSubmittedReg] = useState<PendingRegistration | null>(null);

  const [selectedMemberId, setSelectedMemberId] = useState<string>(state.currentUserId);
  const [selectedPostId, setSelectedPostId] = useState<string>(state.posts[0]?.id || 'p1');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3000);
  };

  const currentUser =
    state.members.find((m) => m.id === state.currentUserId) || state.members[0];

  const handleNavigate = (targetScreen: AppScreen, targetId?: string) => {
    if (targetScreen === 'profile') {
      setSelectedMemberId(targetId || state.currentUserId);
    } else if (targetScreen === 'post_detail' && targetId) {
      setSelectedPostId(targetId);
    }
    setScreen(targetScreen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoginSuccess = (role: 'member' | 'admin', email?: string) => {
    const matched = email
      ? state.members.find((m) => m.email.toLowerCase() === email.trim().toLowerCase())
      : undefined;
    const targetUserId =
      matched?.id || (role === 'admin' ? 'm1' : 'm2');

    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
      currentUserId: targetUserId,
    }));
    setScreen('feed');
    showToast('স্বাগতম! সফলভাবে লগইন সম্পন্ন হয়েছে।');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSignOut = () => {
    setState((prev) => ({ ...prev, isAuthenticated: false }));
    setAuthTab('login');
    setScreen('auth');
  };

  const handleRegisterSubmit = (
    reg: Omit<PendingRegistration, 'id' | 'submittedAt'>,
  ) => {
    const newPending: PendingRegistration = {
      ...reg,
      id: `pend_${Date.now()}`,
      submittedAt: 'এইমাত্র',
    };
    setLastSubmittedReg(newPending);
    setState((prev) => ({
      ...prev,
      pendingRegistrations: [newPending, ...prev.pendingRegistrations],
    }));
  };

  const handlePublishPost = (newPostInput: {
    title: string;
    content: string;
    category: PostCategory;
    audience: AudienceType;
    regionTag: string;
    image?: string;
    imageCaption?: string;
  }) => {
    const createdPost: Post = {
      id: `p_${Date.now()}`,
      authorId: currentUser.id,
      title: newPostInput.title,
      content: newPostInput.content,
      category: newPostInput.category,
      audience: newPostInput.audience,
      regionTag: newPostInput.regionTag,
      image: newPostInput.image,
      imageCaption: newPostInput.imageCaption,
      createdAt: 'এইমাত্র',
      likesCount: 0,
      isLiked: false,
      isBookmarked: false,
      comments: [],
    };

    const newActivity: ActivityItem = {
      id: `act_${Date.now()}`,
      memberId: currentUser.id,
      type: 'post',
      summary: `"${newPostInput.title}" শিরোনামে নতুন পোস্ট প্রকাশ করেছেন।`,
      timestamp: 'এইমাত্র',
    };

    setState((prev) => ({
      ...prev,
      posts: [createdPost, ...prev.posts],
      activities: [newActivity, ...prev.activities],
      members: prev.members.map((m) =>
        m.id === currentUser.id ? { ...m, postsCount: m.postsCount + 1 } : m,
      ),
    }));

    setSelectedPostId(createdPost.id);
    setScreen('feed');
    showToast('আপনার পোস্ট সফলভাবে প্রকাশিত হয়েছে।');
  };

  const handleToggleLike = (postId: string) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((p) => {
        if (p.id !== postId) return p;
        const nextLiked = !p.isLiked;
        return {
          ...p,
          isLiked: nextLiked,
          likesCount: Math.max(0, p.likesCount + (nextLiked ? 1 : -1)),
        };
      }),
    }));
  };

  const handleToggleBookmark = (postId: string) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((p) =>
        p.id === postId ? { ...p, isBookmarked: !p.isBookmarked } : p,
      ),
    }));
  };

  const handleEditPost = (postId: string, title: string, content: string) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((p) =>
        p.id === postId ? { ...p, title, content } : p,
      ),
    }));
    showToast('পোস্টের তথ্য হালনাগাদ করা হয়েছে।');
  };

  const handleDeletePost = (postId: string) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.filter((p) => p.id !== postId),
    }));
    setScreen('feed');
    showToast('পোস্টটি মুছে ফেলা হয়েছে।');
  };

  const handleAddComment = (postId: string, content: string) => {
    const newComment = {
      id: `c_${Date.now()}`,
      authorId: currentUser.id,
      content,
      createdAt: 'এইমাত্র',
      likes: 0,
      isLiked: false,
      replies: [],
    };
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((p) =>
        p.id === postId ? { ...p, comments: [...p.comments, newComment] } : p,
      ),
    }));
  };

  const handleToggleCommentLike = (postId: string, commentId: string) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((p) => {
        if (p.id !== postId) return p;
        return {
          ...p,
          comments: p.comments.map((c) => {
            if (c.id !== commentId) return c;
            const next = !c.isLiked;
            return { ...c, isLiked: next, likes: Math.max(0, c.likes + (next ? 1 : -1)) };
          }),
        };
      }),
    }));
  };

  const handleAddReply = (postId: string, commentId: string, content: string) => {
    const reply = {
      id: `r_${Date.now()}`,
      authorId: currentUser.id,
      content,
      createdAt: 'এইমাত্র',
    };
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((p) => {
        if (p.id !== postId) return p;
        return {
          ...p,
          comments: p.comments.map((c) =>
            c.id === commentId ? { ...c, replies: [...c.replies, reply] } : c,
          ),
        };
      }),
    }));
  };

  const handleToggleConnect = (memberId: string) => {
    setState((prev) => ({
      ...prev,
      members: prev.members.map((m) => {
        if (m.id !== memberId) return m;
        const nextConnected = !m.isConnected;
        return {
          ...m,
          isConnected: nextConnected,
          followersCount: Math.max(0, m.followersCount + (nextConnected ? 1 : -1)),
        };
      }),
    }));
  };

  const handleToggleEndorse = (memberId: string) => {
    setState((prev) => ({
      ...prev,
      members: prev.members.map((m) => {
        if (m.id !== memberId) return m;
        const nextEndorsed = !m.isEndorsed;
        return {
          ...m,
          isEndorsed: nextEndorsed,
          endorsementsCount: Math.max(0, m.endorsementsCount + (nextEndorsed ? 1 : -1)),
        };
      }),
    }));
  };

  const handleUpdateBio = (memberId: string, newBio: string, newProfession: string) => {
    setState((prev) => ({
      ...prev,
      members: prev.members.map((m) =>
        m.id === memberId ? { ...m, bio: newBio, profession: newProfession } : m,
      ),
    }));
    showToast('প্রোফাইল সফলভাবে হালনাগাদ হয়েছে।');
  };

  const handleApproveRegistration = (pendingId: string) => {
    const target = state.pendingRegistrations.find((p) => p.id === pendingId);
    if (!target) return;

    const approvedMember: Member = {
      id: `m_${Date.now()}`,
      name: target.name,
      email: target.email,
      mobile: target.mobile,
      profession: target.profession,
      organization: target.organization,
      region: target.region,
      bio: target.bio,
      avatar: target.avatar,
      initials: getInitials(target.name),
      verified: true,
      role: 'member',
      status: 'approved',
      joinedAt: 'ডিসেম্বর ২০২৬',
      postsCount: 0,
      followersCount: 1,
      endorsementsCount: 0,
      isConnected: false,
      isEndorsed: false,
    };

    const log: ModerationLog = {
      id: `log_${Date.now()}`,
      actionType: 'approved',
      moderatorName: currentUser.name,
      targetName: target.name,
      note: `${target.profession} (${target.region}) হিসেবে সদস্যপদ যাচাই ও অনুমোদিত।`,
      timestamp: 'এইমাত্র',
    };

    setState((prev) => ({
      ...prev,
      members: [approvedMember, ...prev.members],
      pendingRegistrations: prev.pendingRegistrations.filter((p) => p.id !== pendingId),
      moderationLogs: [log, ...prev.moderationLogs],
    }));

    showToast(`${target.name}-এর আবেদন অনুমোদন করা হয়েছে।`);
  };

  const handleRejectRegistration = (pendingId: string) => {
    const target = state.pendingRegistrations.find((p) => p.id === pendingId);
    if (!target) return;

    const log: ModerationLog = {
      id: `log_${Date.now()}`,
      actionType: 'rejected',
      moderatorName: currentUser.name,
      targetName: target.name,
      note: 'প্রদত্ত তথ্য অপর্যাপ্ত হওয়ায় আবেদন প্রত্যাখ্যান করা হয়েছে।',
      timestamp: 'এইমাত্র',
    };

    setState((prev) => ({
      ...prev,
      pendingRegistrations: prev.pendingRegistrations.filter((p) => p.id !== pendingId),
      moderationLogs: [log, ...prev.moderationLogs],
    }));

    showToast(`${target.name}-এর আবেদন প্রত্যাখ্যান করা হয়েছে।`);
  };

  const handleMarkAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  const isAuthScreen =
    !state.isAuthenticated ||
    screen === 'auth' ||
    screen === 'forgot_password' ||
    screen === 'otp' ||
    screen === 'pending_approval';

  const activeProfileMember =
    state.members.find((m) => m.id === selectedMemberId) || currentUser;

  const activePost =
    state.posts.find((p) => p.id === selectedPostId) || state.posts[0];

  return (
    <>
      {isAuthScreen ? (
        <AuthScreens
          screen={
            screen === 'forgot_password' || screen === 'otp' || screen === 'pending_approval'
              ? screen
              : 'auth'
          }
          authTab={authTab}
          setAuthTab={setAuthTab}
          setScreen={setScreen}
          onLoginSuccess={handleLoginSuccess}
          onRegisterSubmit={handleRegisterSubmit}
          lastSubmittedRegistration={lastSubmittedReg}
          otpPurpose={otpPurpose}
          setOtpPurpose={setOtpPurpose}
        />
      ) : (
        <NavigationShell
          currentScreen={screen}
          onNavigate={handleNavigate}
          currentUser={currentUser}
          notifications={state.notifications}
          onMarkAllRead={handleMarkAllNotificationsRead}
          onSignOut={handleSignOut}
        >
          {screen === 'feed' && (
            <HomeFeedScreen
              posts={state.posts}
              members={state.members}
              currentUser={currentUser}
              onNavigate={handleNavigate}
              onToggleLike={handleToggleLike}
              onToggleBookmark={handleToggleBookmark}
              onAddComment={handleAddComment}
              onToggleConnect={handleToggleConnect}
            />
          )}

          {screen === 'create_post' && (
            <CreatePostScreen
              currentUser={currentUser}
              onCancel={() => handleNavigate('feed')}
              onPublish={handlePublishPost}
            />
          )}

          {screen === 'directory' && (
            <DirectoryScreen
              members={state.members}
              currentUserId={currentUser.id}
              onSelectMember={(memberId) => handleNavigate('profile', memberId)}
              onToggleConnect={handleToggleConnect}
            />
          )}

          {screen === 'profile' && (
            <ProfileScreen
              member={activeProfileMember}
              isOwnProfile={activeProfileMember.id === currentUser.id}
              memberPosts={state.posts.filter((p) => p.authorId === activeProfileMember.id)}
              activities={state.activities.filter((a) => a.memberId === activeProfileMember.id)}
              onNavigate={handleNavigate}
              onToggleConnect={handleToggleConnect}
              onToggleEndorse={handleToggleEndorse}
              onUpdateBio={handleUpdateBio}
            />
          )}

          {screen === 'post_detail' && activePost && (
            <PostDetailScreen
              post={activePost}
              members={state.members}
              currentUser={currentUser}
              onBack={() => handleNavigate('feed')}
              onNavigate={handleNavigate}
              onToggleLike={handleToggleLike}
              onToggleBookmark={handleToggleBookmark}
              onEditPost={handleEditPost}
              onDeletePost={handleDeletePost}
              onAddComment={handleAddComment}
              onToggleCommentLike={handleToggleCommentLike}
              onAddReply={handleAddReply}
            />
          )}

          {screen === 'admin' && (
            <AdminDashboardScreen
              members={state.members}
              posts={state.posts}
              pendingRegistrations={state.pendingRegistrations}
              moderationLogs={state.moderationLogs}
              onApproveRegistration={handleApproveRegistration}
              onRejectRegistration={handleRejectRegistration}
            />
          )}
        </NavigationShell>
      )}

      {/* Subtle Floating Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-50 bg-[#0f172a] text-white px-4 py-3 rounded-xl shadow-lg border border-slate-700 flex items-center gap-2.5 text-xs sm:text-sm font-medium max-w-sm"
        >
          <CheckCircle2 className="w-4 h-4 text-[#5eead4] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </>
  );
}
