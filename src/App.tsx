import { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import {
  DEFAULT_PRIVACY_SETTINGS,
  INITIAL_AI_AUDIT_LOGS,
  INITIAL_AI_GOVERNANCE_CONFIG,
  INITIAL_AI_HUMAN_REVIEWS,
  INITIAL_CAREER_OPPORTUNITIES,
  INITIAL_CITIZEN_SERVICES,
  INITIAL_DEVELOPMENT_PROJECTS,
  INITIAL_DIVISION_ANALYTICS,
  INITIAL_FRAUD_REPORTS,
  INITIAL_HISTORICAL_TRENDS,
  INITIAL_KNOWLEDGE_EDGES,
  INITIAL_KNOWLEDGE_NODES,
  INITIAL_RESEARCH_COLLABORATIONS,
  INITIAL_SCHOLARSHIPS,
  INITIAL_SOCIAL_INITIATIVES,
  INITIAL_VERIFICATION_APPEALS,
  INITIAL_VERIFICATION_AUDIT_LOGS,
  INITIAL_VERIFICATION_RECORDS,
} from './data/advancedModulesData';
import {
  INITIAL_ACTIVITIES,
  INITIAL_APPEALS,
  INITIAL_CAMPAIGNS,
  INITIAL_CONNECTION_REQUESTS,
  INITIAL_GROUPS,
  INITIAL_ISSUES,
  INITIAL_MEMBERS,
  INITIAL_MESSAGES,
  INITIAL_MODERATION_LOGS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PENDING_REGISTRATIONS,
  INITIAL_POSTS,
  INITIAL_REPORTS,
} from './data/mockData';
import { Language, LanguageProvider, TRANSLATIONS } from './i18n/translations';
import { AUTH_SCREENS, buildRoutePath, parseRoute } from './config/routes';
import { IssueTriageResponse } from './services/apiContract';
import {
  ActivityItem,
  AiAuditLog,
  AiGovernanceConfig,
  AiHumanReviewItem,
  AppScreen,
  AudienceType,
  AuthTab,
  CareerOpportunity,
  CitizenServiceItem,
  CivicCampaign,
  CivicIssue,
  CommunityGroup,
  ConnectionRequest,
  ContentReport,
  DevelopmentProject,
  DirectMessage,
  DivisionAnalyticsRow,
  FraudIdentityReport,
  GroupType,
  HistoricalTrendPoint,
  IssueScope,
  IssueStatus,
  KnowledgeEdge,
  KnowledgeNode,
  Member,
  MemberRole,
  ModerationAppeal,
  ModerationLog,
  NotificationItem,
  PendingRegistration,
  PortfolioItem,
  Post,
  PostCategory,
  PostPermissions,
  PrivacySettings,
  ProfessionalAffiliation,
  ProjectObservation,
  ResearchCollaborationItem,
  ScholarshipItem,
  SocialInitiative,
  VerificationAppeal,
  VerificationAuditLog,
  VerificationCategory,
  VerificationLevel,
  VerificationRecord,
} from './types';
import { getInitials, getIssueStatusMeta, getMemberRoleLabel } from './utils/formatters';
import { AuthScreens } from './components/auth/AuthScreens';
import { NavigationShell } from './components/layout/NavigationShell';
import { NotFoundScreen } from './components/layout/NotFoundScreen';
import { HomeFeedScreen } from './components/feed/HomeFeedScreen';
import { CreatePostScreen } from './components/feed/CreatePostScreen';
import { DirectoryScreen } from './components/directory/DirectoryScreen';
import { ProfileScreen } from './components/profile/ProfileScreen';
import { PostDetailScreen } from './components/feed/PostDetailScreen';
import { AdminDashboardScreen } from './components/admin/AdminDashboardScreen';
import { CivicIssuesScreen } from './components/civic/CivicIssuesScreen';
import { GroupsScreen } from './components/groups/GroupsScreen';
import { CampaignsScreen } from './components/campaigns/CampaignsScreen';
import { MessagesScreen } from './components/communication/MessagesScreen';
import { ImpactAnalyticsScreen } from './components/analytics/ImpactAnalyticsScreen';
import { GuidelinesAndAppealsScreen } from './components/safety/GuidelinesAndAppealsScreen';
import { SafetyReportModal } from './components/safety/SafetyReportModal';
import { IntelligenceDashboardScreen } from './components/intelligence/IntelligenceDashboardScreen';
import { TrustReputationScreen } from './components/trust/TrustReputationScreen';
import { KnowledgeGraphScreen } from './components/knowledge/KnowledgeGraphScreen';
import { DevelopmentProjectsScreen } from './components/projects/DevelopmentProjectsScreen';
import { AiAssistantScreen } from './components/ai/AiAssistantScreen';
import { CitizenServicesHubScreen } from './components/hubs/CitizenServicesHubScreen';

const STORAGE_KEY = 'hello_bd_first_state_v3';

interface PersistedState {
  language: Language;
  isAuthenticated: boolean;
  currentUserId: string;
  members: Member[];
  posts: Post[];
  issues: CivicIssue[];
  groups: CommunityGroup[];
  campaigns: CivicCampaign[];
  messages: DirectMessage[];
  connectionRequests: ConnectionRequest[];
  reports: ContentReport[];
  appeals: ModerationAppeal[];
  followedTopics: string[];
  blockedUserIds: string[];
  pendingRegistrations: PendingRegistration[];
  moderationLogs: ModerationLog[];
  activities: ActivityItem[];
  notifications: NotificationItem[];
  // Modules 21-25 & Citizen Hubs
  divisionAnalytics: DivisionAnalyticsRow[];
  historicalTrends: HistoricalTrendPoint[];
  verificationRecords: VerificationRecord[];
  verificationAppeals: VerificationAppeal[];
  fraudReports: FraudIdentityReport[];
  verificationAuditLogs: VerificationAuditLog[];
  privacySettings: PrivacySettings;
  knowledgeNodes: KnowledgeNode[];
  knowledgeEdges: KnowledgeEdge[];
  researchCollaborations: ResearchCollaborationItem[];
  developmentProjects: DevelopmentProject[];
  aiConfig: AiGovernanceConfig;
  aiAuditLogs: AiAuditLog[];
  aiReviewQueue: AiHumanReviewItem[];
  citizenServices: CitizenServiceItem[];
  careerOpportunities: CareerOpportunity[];
  scholarships: ScholarshipItem[];
  socialInitiatives: SocialInitiative[];
}

function createSeedState(): PersistedState {
  return {
    language: 'bn',
    isAuthenticated: false,
    currentUserId: 'm1',
    members: INITIAL_MEMBERS,
    posts: INITIAL_POSTS,
    issues: INITIAL_ISSUES,
    groups: INITIAL_GROUPS,
    campaigns: INITIAL_CAMPAIGNS,
    messages: INITIAL_MESSAGES,
    connectionRequests: INITIAL_CONNECTION_REQUESTS,
    reports: INITIAL_REPORTS,
    appeals: INITIAL_APPEALS,
    followedTopics: ['নগর উন্নয়ন', 'প্রযুক্তি ও কর্মসংস্থান'],
    blockedUserIds: [],
    pendingRegistrations: INITIAL_PENDING_REGISTRATIONS,
    moderationLogs: INITIAL_MODERATION_LOGS,
    activities: INITIAL_ACTIVITIES,
    notifications: INITIAL_NOTIFICATIONS,
    divisionAnalytics: INITIAL_DIVISION_ANALYTICS,
    historicalTrends: INITIAL_HISTORICAL_TRENDS,
    verificationRecords: INITIAL_VERIFICATION_RECORDS,
    verificationAppeals: INITIAL_VERIFICATION_APPEALS,
    fraudReports: INITIAL_FRAUD_REPORTS,
    verificationAuditLogs: INITIAL_VERIFICATION_AUDIT_LOGS,
    privacySettings: DEFAULT_PRIVACY_SETTINGS,
    knowledgeNodes: INITIAL_KNOWLEDGE_NODES,
    knowledgeEdges: INITIAL_KNOWLEDGE_EDGES,
    researchCollaborations: INITIAL_RESEARCH_COLLABORATIONS,
    developmentProjects: INITIAL_DEVELOPMENT_PROJECTS,
    aiConfig: INITIAL_AI_GOVERNANCE_CONFIG,
    aiAuditLogs: INITIAL_AI_AUDIT_LOGS,
    aiReviewQueue: INITIAL_AI_HUMAN_REVIEWS,
    citizenServices: INITIAL_CITIZEN_SERVICES,
    careerOpportunities: INITIAL_CAREER_OPPORTUNITIES,
    scholarships: INITIAL_SCHOLARSHIPS,
    socialInitiatives: INITIAL_SOCIAL_INITIATIVES,
  };
}

function loadInitialState(): PersistedState {
  const seed = createSeedState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY) || window.localStorage.getItem('hello_bd_first_state_v2');
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (parsed && Array.isArray(parsed.members) && Array.isArray(parsed.posts)) {
        return {
          ...seed,
          ...parsed,
          divisionAnalytics: parsed.divisionAnalytics || seed.divisionAnalytics,
          historicalTrends: parsed.historicalTrends || seed.historicalTrends,
          verificationRecords: parsed.verificationRecords || seed.verificationRecords,
          verificationAppeals: parsed.verificationAppeals || seed.verificationAppeals,
          fraudReports: parsed.fraudReports || seed.fraudReports,
          verificationAuditLogs: parsed.verificationAuditLogs || seed.verificationAuditLogs,
          privacySettings: parsed.privacySettings || seed.privacySettings,
          knowledgeNodes: parsed.knowledgeNodes || seed.knowledgeNodes,
          knowledgeEdges: parsed.knowledgeEdges || seed.knowledgeEdges,
          researchCollaborations: parsed.researchCollaborations || seed.researchCollaborations,
          developmentProjects: parsed.developmentProjects || seed.developmentProjects,
          aiConfig: parsed.aiConfig || seed.aiConfig,
          aiAuditLogs: parsed.aiAuditLogs || seed.aiAuditLogs,
          aiReviewQueue: parsed.aiReviewQueue || seed.aiReviewQueue,
          citizenServices: parsed.citizenServices || seed.citizenServices,
          careerOpportunities: parsed.careerOpportunities || seed.careerOpportunities,
          scholarships: parsed.scholarships || seed.scholarships,
          socialInitiatives: parsed.socialInitiatives || seed.socialInitiatives,
        };
      }
    }
  } catch {
    // Fallback to clean seed data
  }
  return seed;
}

export default function App() {
  const [state, setState] = useState<PersistedState>(() => loadInitialState());
  const [initialRoute] = useState(() =>
    typeof window !== 'undefined' ? parseRoute(window.location.pathname) : { screen: 'feed' as AppScreen },
  );
  const [pendingRedirect, setPendingRedirect] = useState<{ screen: AppScreen; targetId?: string } | null>(() => {
    const initAuth = loadInitialState().isAuthenticated;
    if (!initAuth && initialRoute.screen !== 'not_found' && !AUTH_SCREENS.has(initialRoute.screen) && initialRoute.screen !== 'feed') {
      return { screen: initialRoute.screen, targetId: initialRoute.targetId };
    }
    return null;
  });

  const [screen, setScreen] = useState<AppScreen>(() => {
    const initAuth = loadInitialState().isAuthenticated;
    if (initialRoute.screen === 'not_found') return 'not_found';
    if (!initAuth) {
      return AUTH_SCREENS.has(initialRoute.screen) ? initialRoute.screen : 'auth';
    }
    return AUTH_SCREENS.has(initialRoute.screen) ? 'feed' : initialRoute.screen;
  });
  const [notFoundPath, setNotFoundPath] = useState<string | undefined>(initialRoute.invalidPath);
  const [authTab, setAuthTab] = useState<AuthTab>('login');
  const [otpPurpose, setOtpPurpose] = useState<'register' | 'reset'>('register');
  const [lastSubmittedReg, setLastSubmittedReg] = useState<PendingRegistration | null>(null);

  const [selectedMemberId, setSelectedMemberId] = useState<string>(() =>
    initialRoute.screen === 'profile' && initialRoute.targetId
      ? initialRoute.targetId
      : state.currentUserId,
  );
  const [selectedPostId, setSelectedPostId] = useState<string>(() =>
    initialRoute.screen === 'post_detail' && initialRoute.targetId
      ? initialRoute.targetId
      : state.posts[0]?.id || 'p1',
  );
  const [prefilledIssueDraft, setPrefilledIssueDraft] = useState<{
    title: string;
    description: string;
    category: string;
    subCategory: string;
    scope: IssueScope;
    district?: string;
  } | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [reportModalTarget, setReportModalTarget] = useState<{
    targetType: 'post' | 'issue' | 'comment' | 'member';
    targetId: string;
    targetTitle: string;
  } | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const navigateTo = (
    targetScreen: AppScreen,
    targetId?: string,
    options?: { replace?: boolean; fromPopState?: boolean },
  ) => {
    if (targetScreen === 'profile') {
      setSelectedMemberId(targetId || state.currentUserId);
    } else if (targetScreen === 'post_detail' && targetId) {
      setSelectedPostId(targetId);
    }
    if (targetScreen !== 'not_found') {
      setNotFoundPath(undefined);
    }
    setScreen(targetScreen);

    if (!options?.fromPopState && typeof window !== 'undefined' && targetScreen !== 'not_found') {
      const nextPath = buildRoutePath(targetScreen, targetId, state.currentUserId);
      if (window.location.pathname !== nextPath) {
        if (options?.replace) {
          window.history.replaceState({ screen: targetScreen, targetId }, '', nextPath);
        } else {
          window.history.pushState({ screen: targetScreen, targetId }, '', nextPath);
        }
      }
    }

    if (!options?.fromPopState) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Normalize initial URL when logged-in user lands on /auth or signed-out user hits protected URL
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (screen === 'not_found') return;
    const expectedPath = buildRoutePath(
      screen,
      screen === 'profile' ? selectedMemberId : screen === 'post_detail' ? selectedPostId : undefined,
      state.currentUserId,
    );
    if (window.location.pathname !== expectedPath && (AUTH_SCREENS.has(initialRoute.screen) || (!state.isAuthenticated && screen === 'auth'))) {
      window.history.replaceState({ screen }, '', expectedPath);
    }
  }, []);

  // Browser Back / Forward support
  useEffect(() => {
    const handlePopState = () => {
      const parsed = parseRoute(window.location.pathname);
      if (parsed.screen === 'not_found') {
        setNotFoundPath(parsed.invalidPath);
        setScreen('not_found');
        return;
      }
      if (!state.isAuthenticated && !AUTH_SCREENS.has(parsed.screen)) {
        setPendingRedirect(
          parsed.screen === 'feed' ? null : { screen: parsed.screen, targetId: parsed.targetId },
        );
        setScreen('auth');
        return;
      }
      if (state.isAuthenticated && AUTH_SCREENS.has(parsed.screen)) {
        navigateTo('feed', undefined, { replace: true, fromPopState: true });
        return;
      }
      navigateTo(parsed.screen, parsed.targetId, { fromPopState: true });
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [state.isAuthenticated, state.currentUserId]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const currentUser =
    state.members.find((m) => m.id === state.currentUserId) || state.members[0];

  const handleNavigate = (targetScreen: AppScreen, targetId?: string) => {
    navigateTo(targetScreen, targetId);
  };

  const handleLoginSuccess = (role: 'member' | 'admin', email?: string) => {
    const matched = email
      ? state.members.find((m) => m.email.toLowerCase() === email.trim().toLowerCase())
      : undefined;
    const targetUserId = matched?.id || (role === 'admin' ? 'm1' : 'm2');

    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
      currentUserId: targetUserId,
    }));
    const redirectTarget = pendingRedirect;
    setPendingRedirect(null);
    if (redirectTarget) {
      if (redirectTarget.screen !== 'profile') {
        setSelectedMemberId(targetUserId);
      }
      navigateTo(redirectTarget.screen, redirectTarget.targetId, { replace: true });
    } else {
      setSelectedMemberId(targetUserId);
      navigateTo('feed', undefined, { replace: true });
    }
    showToast('স্বাগতম! সফলভাবে লগইন সম্পন্ন হয়েছে।');
  };

  const handleSignOut = () => {
    setPendingRedirect(null);
    setState((prev) => ({ ...prev, isAuthenticated: false }));
    setAuthTab('login');
    navigateTo('auth');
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

  // Posts & Granular Permissions
  const handlePublishPost = (newPostInput: {
    title: string;
    content: string;
    category: PostCategory;
    audience: AudienceType;
    permissions: PostPermissions;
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
      permissions: newPostInput.permissions,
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
    navigateTo('feed');
    showToast('আপনার পোস্ট নির্ধারিত গোপনীয়তা অনুযায়ী প্রকাশিত হয়েছে।');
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

  const handleEditPost = (
    postId: string,
    title: string,
    content: string,
    permissions?: PostPermissions,
  ) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((p) =>
        p.id === postId
          ? { ...p, title, content, permissions: permissions || p.permissions }
          : p,
      ),
    }));
    showToast('পোস্ট ও অনুমতি হালনাগাদ করা হয়েছে।');
  };

  const handleDeletePost = (postId: string) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.filter((p) => p.id !== postId),
    }));
    navigateTo('feed');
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

  // Civic Issues Handlers
  const handleReportIssue = (input: {
    title: string;
    description: string;
    scope: IssueScope;
    category: string;
    subCategory: string;
    district: string;
    locationDetail: string;
    image?: string;
    documents: string[];
  }) => {
    const newIssue: CivicIssue = {
      id: `iss_${Date.now()}`,
      reporterId: currentUser.id,
      ...input,
      status: 'reported',
      supportCount: 1,
      isSupported: true,
      solutions: [],
      comments: [],
      createdAt: 'এইমাত্র',
    };

    const act: ActivityItem = {
      id: `act_${Date.now()}`,
      memberId: currentUser.id,
      type: 'issue',
      summary: `"${input.title}" নাগরিক সমস্যা প্রতিবেদন করেছেন।`,
      timestamp: 'এইমাত্র',
    };

    setState((prev) => ({
      ...prev,
      issues: [newIssue, ...prev.issues],
      activities: [act, ...prev.activities],
    }));
    showToast('নাগরিক সমস্যা সফলভাবে নথিভুক্ত হয়েছে।');
  };

  const handleToggleIssueSupport = (issueId: string) => {
    setState((prev) => ({
      ...prev,
      issues: prev.issues.map((iss) => {
        if (iss.id !== issueId) return iss;
        const next = !iss.isSupported;
        return {
          ...iss,
          isSupported: next,
          supportCount: Math.max(0, iss.supportCount + (next ? 1 : -1)),
        };
      }),
    }));
  };

  const handleUpdateIssueStatus = (issueId: string, status: IssueStatus) => {
    const target = state.issues.find((i) => i.id === issueId);
    const log: ModerationLog = {
      id: `log_${Date.now()}`,
      actionType: 'issue_updated',
      moderatorName: currentUser.name,
      targetName: target?.title || 'নাগরিক সমস্যা',
      note: `অবস্থা "${getIssueStatusMeta(status).label}" হিসেবে হালনাগাদ করা হয়েছে।`,
      timestamp: 'এইমাত্র',
    };

    setState((prev) => ({
      ...prev,
      issues: prev.issues.map((i) => (i.id === issueId ? { ...i, status } : i)),
      moderationLogs: [log, ...prev.moderationLogs],
    }));
    showToast(`সমস্যার অবস্থা "${getIssueStatusMeta(status).label}" করা হয়েছে।`);
  };

  const handleProposeSolution = (
    issueId: string,
    solution: { title: string; plan: string; estimatedTimeline: string },
  ) => {
    const newSol = {
      id: `sol_${Date.now()}`,
      authorId: currentUser.id,
      ...solution,
      votes: 1,
      isVoted: true,
      createdAt: 'এইমাত্র',
    };

    setState((prev) => ({
      ...prev,
      issues: prev.issues.map((iss) => {
        if (iss.id !== issueId) return iss;
        const nextStatus: IssueStatus =
          iss.status === 'reported' || iss.status === 'under_discussion'
            ? 'solution_proposed'
            : iss.status;
        return {
          ...iss,
          status: nextStatus,
          solutions: [...iss.solutions, newSol],
        };
      }),
    }));
    showToast('আপনার সমাধান প্রস্তাবনা যুক্ত হয়েছে।');
  };

  const handleVoteSolution = (issueId: string, solutionId: string) => {
    setState((prev) => ({
      ...prev,
      issues: prev.issues.map((iss) => {
        if (iss.id !== issueId) return iss;
        return {
          ...iss,
          solutions: iss.solutions.map((s) => {
            if (s.id !== solutionId) return s;
            const next = !s.isVoted;
            return { ...s, isVoted: next, votes: Math.max(0, s.votes + (next ? 1 : -1)) };
          }),
        };
      }),
    }));
  };

  const handleAddIssueComment = (issueId: string, content: string) => {
    const newComment = {
      id: `ic_${Date.now()}`,
      authorId: currentUser.id,
      content,
      createdAt: 'এইমাত্র',
      likes: 0,
      replies: [],
    };
    setState((prev) => ({
      ...prev,
      issues: prev.issues.map((iss) =>
        iss.id === issueId ? { ...iss, comments: [...iss.comments, newComment] } : iss,
      ),
    }));
  };

  // Community Groups Handlers
  const handleToggleJoinGroup = (groupId: string) => {
    setState((prev) => ({
      ...prev,
      groups: prev.groups.map((grp) => {
        if (grp.id !== groupId) return grp;
        const nextJoined = !grp.isJoined;
        const nextMemberIds = nextJoined
          ? Array.from(new Set([...grp.memberIds, currentUser.id]))
          : grp.memberIds.filter((id) => id !== currentUser.id);
        return { ...grp, isJoined: nextJoined, memberIds: nextMemberIds };
      }),
    }));
  };

  const handleCreateGroup = (input: {
    name: string;
    type: GroupType;
    regionOrFocus: string;
    description: string;
  }) => {
    const newGrp: CommunityGroup = {
      id: `g_${Date.now()}`,
      ...input,
      adminIds: [currentUser.id],
      moderatorIds: [],
      memberIds: [currentUser.id],
      isJoined: true,
      discussions: [],
      createdAt: 'এইমাত্র',
    };
    setState((prev) => ({
      ...prev,
      groups: [newGrp, ...prev.groups],
    }));
    showToast(`"${input.name}" গ্রুপ তৈরি করা হয়েছে।`);
  };

  const handleAddGroupDiscussion = (groupId: string, title: string, content: string) => {
    const disc = {
      id: `gd_${Date.now()}`,
      authorId: currentUser.id,
      title,
      content,
      createdAt: 'এইমাত্র',
      repliesCount: 0,
    };
    setState((prev) => ({
      ...prev,
      groups: prev.groups.map((grp) =>
        grp.id === groupId ? { ...grp, discussions: [disc, ...grp.discussions] } : grp,
      ),
    }));
    showToast('গ্রুপ আলোচনা প্রকাশিত হয়েছে।');
  };

  // Campaigns & Polls Handlers
  const handleCreateCampaign = (input: {
    kind: 'campaign' | 'poll' | 'survey';
    title: string;
    description: string;
    district: string;
    targetParticipants: number;
    deadline: string;
    options?: string[];
  }) => {
    const newCamp: CivicCampaign = {
      id: `camp_${Date.now()}`,
      creatorId: currentUser.id,
      kind: input.kind,
      title: input.title,
      description: input.description,
      district: input.district,
      targetParticipants: input.targetParticipants,
      participantsCount: 1,
      isParticipating: input.kind === 'campaign',
      deadline: input.deadline,
      status: 'active',
      options: input.options?.map((label, i) => ({
        id: `opt_${Date.now()}_${i}`,
        label,
        votes: 0,
      })),
      suggestions: [],
      createdAt: 'এইমাত্র',
    };
    setState((prev) => ({
      ...prev,
      campaigns: [newCamp, ...prev.campaigns],
    }));
    showToast('নতুন প্রচারাভিযান / জরিপ প্রকাশিত হয়েছে।');
  };

  const handleToggleJoinCampaign = (campaignId: string) => {
    setState((prev) => ({
      ...prev,
      campaigns: prev.campaigns.map((c) => {
        if (c.id !== campaignId) return c;
        const next = !c.isParticipating;
        return {
          ...c,
          isParticipating: next,
          participantsCount: Math.max(0, c.participantsCount + (next ? 1 : -1)),
        };
      }),
    }));
  };

  const handleVotePoll = (campaignId: string, optionId: string) => {
    setState((prev) => ({
      ...prev,
      campaigns: prev.campaigns.map((c) => {
        if (c.id !== campaignId || !c.options) return c;
        const prevOptionId = c.votedOptionId;
        if (prevOptionId === optionId) return c;
        return {
          ...c,
          votedOptionId: optionId,
          participantsCount: prevOptionId ? c.participantsCount : c.participantsCount + 1,
          options: c.options.map((opt) => {
            if (opt.id === optionId) return { ...opt, votes: opt.votes + 1 };
            if (opt.id === prevOptionId) return { ...opt, votes: Math.max(0, opt.votes - 1) };
            return opt;
          }),
        };
      }),
    }));
    showToast('আপনার মতামত/ভোট গৃহীত হয়েছে।');
  };

  const handleAddCampaignSuggestion = (campaignId: string, text: string) => {
    const sug = {
      id: `cs_${Date.now()}`,
      authorId: currentUser.id,
      text,
      createdAt: 'এইমাত্র',
    };
    setState((prev) => ({
      ...prev,
      campaigns: prev.campaigns.map((c) =>
        c.id === campaignId ? { ...c, suggestions: [...c.suggestions, sug] } : c,
      ),
    }));
  };

  // Networking, Messaging & Profile Handlers
  const handleSendConnectionRequest = (memberId: string) => {
    const targetMember = state.members.find((m) => m.id === memberId);
    if (!targetMember) return;
    if (targetMember.isConnected) {
      setState((prev) => ({
        ...prev,
        members: prev.members.map((m) =>
          m.id === memberId ? { ...m, isConnected: false } : m,
        ),
      }));
      return;
    }
    const existing = state.connectionRequests.find(
      (r) => r.fromMemberId === currentUser.id && r.toMemberId === memberId && r.status === 'pending',
    );
    if (existing) {
      showToast('সংযোগ অনুরোধ ইতোমধ্যেই পাঠানো হয়েছে।');
      return;
    }
    const req: ConnectionRequest = {
      id: `cr_${Date.now()}`,
      fromMemberId: currentUser.id,
      toMemberId: memberId,
      note: 'পেশাগত ও নাগরিক কার্যক্রমে সংযুক্ত হওয়ার অনুরোধ।',
      status: 'pending',
      createdAt: 'এইমাত্র',
    };
    setState((prev) => ({
      ...prev,
      connectionRequests: [req, ...prev.connectionRequests],
    }));
    showToast(`${targetMember.name}-কে সংযোগ অনুরোধ পাঠানো হয়েছে।`);
  };

  const handleRespondConnectionRequest = (requestId: string, accept: boolean) => {
    const req = state.connectionRequests.find((r) => r.id === requestId);
    if (!req) return;
    setState((prev) => ({
      ...prev,
      connectionRequests: prev.connectionRequests.map((r) =>
        r.id === requestId ? { ...r, status: accept ? 'accepted' : 'declined' } : r,
      ),
      members: accept
        ? prev.members.map((m) =>
            m.id === req.fromMemberId
              ? { ...m, isConnected: true, followersCount: m.followersCount + 1 }
              : m,
          )
        : prev.members,
    }));
    showToast(accept ? 'সংযোগ অনুরোধ গ্রহণ করা হয়েছে।' : 'অনুরোধ উপেক্ষা করা হয়েছে।');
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

  const handleToggleFollow = (memberId: string) => {
    setState((prev) => ({
      ...prev,
      members: prev.members.map((m) => {
        if (m.id !== memberId) return m;
        const nextFollow = !m.isFollowing;
        return {
          ...m,
          isFollowing: nextFollow,
          followersCount: Math.max(0, m.followersCount + (nextFollow ? 1 : -1)),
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

  const handleUpdateProfile = (
    memberId: string,
    updates: {
      bio: string;
      profession: string;
      credentialSummary?: string;
      skills?: string[];
    },
  ) => {
    setState((prev) => ({
      ...prev,
      members: prev.members.map((m) =>
        m.id === memberId ? { ...m, ...updates } : m,
      ),
    }));
    showToast('প্রোফাইল সফলভাবে হালনাগাদ হয়েছে।');
  };

  const handleAddAffiliation = (
    memberId: string,
    affiliation: Omit<ProfessionalAffiliation, 'id'>,
  ) => {
    setState((prev) => ({
      ...prev,
      members: prev.members.map((m) =>
        m.id === memberId
          ? {
              ...m,
              affiliations: [
                ...(m.affiliations || []),
                { ...affiliation, id: `af_${Date.now()}` },
              ],
            }
          : m,
      ),
    }));
    showToast('পেশাগত সংযুক্তি যোগ করা হয়েছে।');
  };

  const handleAddPortfolioItem = (
    memberId: string,
    item: Omit<PortfolioItem, 'id'>,
  ) => {
    setState((prev) => ({
      ...prev,
      members: prev.members.map((m) =>
        m.id === memberId
          ? {
              ...m,
              portfolio: [...(m.portfolio || []), { ...item, id: `pf_${Date.now()}` }],
            }
          : m,
      ),
    }));
    showToast('পোর্টফোলিও প্রকল্প সংরক্ষিত হয়েছে।');
  };

  const handleSendMessage = (receiverId: string, content: string) => {
    const newMsg: DirectMessage = {
      id: `msg_${Date.now()}`,
      senderId: currentUser.id,
      receiverId,
      content,
      timestamp: 'এইমাত্র',
      read: true,
    };
    setState((prev) => ({
      ...prev,
      messages: [...prev.messages, newMsg],
    }));
  };

  const handleToggleFollowTopic = (topic: string) => {
    setState((prev) => {
      const exists = prev.followedTopics.includes(topic);
      return {
        ...prev,
        followedTopics: exists
          ? prev.followedTopics.filter((t) => t !== topic)
          : [...prev.followedTopics, topic],
      };
    });
  };

  // Trust, Safety, Verification & Privacy Handlers (Module 22)
  const handleSubmitVerificationRequest = (input: {
    category: VerificationCategory;
    level: VerificationLevel;
    credentialTitle: string;
    issuingAuthority: string;
    documentRef: string;
  }) => {
    const tail = input.documentRef.slice(-4) || '0000';
    const newRec: VerificationRecord = {
      id: `vr_${Date.now()}`,
      memberId: currentUser.id,
      level: input.level,
      category: input.category,
      credentialTitle: input.credentialTitle,
      issuingAuthority: input.issuingAuthority,
      maskedDocumentRef: `REF-****-${tail} (সুরক্ষিত)`,
      status: 'pending',
      verifiedAt: 'পর্যালোচনাধীন',
      expiresAt: 'অনুমোদনের পর নির্ধারিত',
      reviewerName: 'যাচাই বোর্ড (অপেক্ষমাণ)',
      notes: 'সদস্য কর্তৃক জমাকৃত নতুন যাচাই আবেদন।',
    };
    const log: VerificationAuditLog = {
      id: `val_${Date.now()}`,
      actorName: currentUser.name,
      targetName: input.credentialTitle,
      category: input.category,
      action: 'submitted',
      note: `${input.issuingAuthority} সনদ যাচাইয়ের জন্য জমা দেওয়া হয়েছে।`,
      timestamp: 'এইমাত্র',
    };
    setState((prev) => ({
      ...prev,
      verificationRecords: [newRec, ...prev.verificationRecords],
      verificationAuditLogs: [log, ...prev.verificationAuditLogs],
    }));
    showToast('যাচাই আবেদন সুরক্ষিতভাবে জমা দেওয়া হয়েছে।');
  };

  const handleRenewVerification = (recordId: string) => {
    const target = state.verificationRecords.find((r) => r.id === recordId);
    const log: VerificationAuditLog = {
      id: `val_${Date.now()}`,
      actorName: currentUser.name,
      targetName: target?.credentialTitle || 'সনদ',
      category: target?.category || 'professional',
      action: 'renewed',
      note: 'নবায়ন আবেদন জমা হয়েছে; প্রশাসনিক যাচাইয়ের পর মেয়াদ হালনাগাদ হবে।',
      timestamp: 'এইমাত্র',
    };
    setState((prev) => ({
      ...prev,
      verificationRecords: prev.verificationRecords.map((r) =>
        r.id === recordId ? { ...r, status: 'pending' } : r,
      ),
      verificationAuditLogs: [log, ...prev.verificationAuditLogs],
    }));
    showToast('সনদ নবায়নের আবেদন পাঠানো হয়েছে।');
  };

  const handleSubmitVerificationAppeal = (input: {
    category: VerificationCategory;
    reason: string;
    supportingRef: string;
  }) => {
    const appeal: VerificationAppeal = {
      id: `va_${Date.now()}`,
      memberId: currentUser.id,
      category: input.category,
      reason: input.reason,
      supportingRef: input.supportingRef,
      status: 'pending',
      createdAt: 'এইমাত্র',
    };
    const log: VerificationAuditLog = {
      id: `val_${Date.now()}`,
      actorName: currentUser.name,
      targetName: currentUser.name,
      category: input.category,
      action: 'appealed',
      note: input.reason,
      timestamp: 'এইমাত্র',
    };
    setState((prev) => ({
      ...prev,
      verificationAppeals: [appeal, ...prev.verificationAppeals],
      verificationAuditLogs: [log, ...prev.verificationAuditLogs],
    }));
    showToast('যাচাইকরণ আপিল জমা হয়েছে।');
  };

  const handleReportFraudIdentity = (input: {
    targetMemberId: string;
    reason: string;
    evidenceSummary: string;
  }) => {
    const target = state.members.find((m) => m.id === input.targetMemberId);
    const rep: FraudIdentityReport = {
      id: `fr_${Date.now()}`,
      reporterId: currentUser.id,
      targetMemberId: input.targetMemberId,
      reason: input.reason,
      evidenceSummary: input.evidenceSummary,
      status: 'pending',
      createdAt: 'এইমাত্র',
    };
    const log: VerificationAuditLog = {
      id: `val_${Date.now()}`,
      actorName: currentUser.name,
      targetName: target?.name || 'সদস্য',
      category: 'identity',
      action: 'flagged',
      note: `তথ্য যাচাইয়ের অনুরোধ: ${input.reason}`,
      timestamp: 'এইমাত্র',
    };
    setState((prev) => ({
      ...prev,
      fraudReports: [rep, ...prev.fraudReports],
      verificationAuditLogs: [log, ...prev.verificationAuditLogs],
    }));
    showToast('জালিয়াতি/অসঙ্গতি প্রতিবেদন গোপনীয় তদন্তের জন্য গৃহীত হয়েছে।');
  };

  const handleUpdatePrivacySettings = (next: PrivacySettings) => {
    setState((prev) => ({
      ...prev,
      privacySettings: next,
      knowledgeNodes: prev.knowledgeNodes.map((n) =>
        n.memberId === currentUser.id
          ? { ...n, consentForCivicMatching: next.consentToExpertMatching }
          : n,
      ),
    }));
    showToast('গোপনীয়তা ও সম্মতি সেটিংস সংরক্ষিত হয়েছে।');
  };

  const handleExportPersonalData = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      member: currentUser,
      privacySettings: state.privacySettings,
      posts: state.posts.filter((p) => p.authorId === currentUser.id),
      verificationRecords: state.verificationRecords.filter((v) => v.memberId === currentUser.id),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `my-hello-bd-data-${currentUser.id}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('আপনার ব্যক্তিগত ডেটা JSON হিসেবে ডাউনলোড হয়েছে।');
  };

  const handleRequestAccountDeletion = (reason: string) => {
    const log: ModerationLog = {
      id: `log_${Date.now()}`,
      actionType: 'suspended',
      moderatorName: currentUser.name,
      targetName: currentUser.name,
      note: `সদস্য কর্তৃক অ্যাকাউন্ট অপসারণের অনুরোধ: ${reason}`,
      timestamp: 'এইমাত্র',
    };
    setState((prev) => ({
      ...prev,
      isAuthenticated: false,
      moderationLogs: [log, ...prev.moderationLogs],
      members: prev.members.map((m) =>
        m.id === currentUser.id ? { ...m, status: 'suspended' } : m,
      ),
    }));
    navigateTo('auth');
    showToast('অ্যাকাউন্ট অপসারণ / নিষ্ক্রিয়করণ অনুরোধ সম্পন্ন হয়েছে।');
  };

  // Module 24: Development Projects Handlers
  const handleAddProjectObservation = (
    projectId: string,
    observation: {
      observationType: ProjectObservation['observationType'];
      summary: string;
      evidenceRef?: string;
    },
  ) => {
    const obs: ProjectObservation = {
      id: `po_${Date.now()}`,
      authorId: currentUser.id,
      ...observation,
      createdAt: 'এইমাত্র',
    };
    setState((prev) => ({
      ...prev,
      developmentProjects: prev.developmentProjects.map((p) =>
        p.id === projectId ? { ...p, observations: [obs, ...p.observations] } : p,
      ),
    }));
    showToast('নাগরিক পর্যবেক্ষণ নথিভুক্ত হয়েছে।');
  };

  const handleAddOfficialProjectResponse = (
    projectId: string,
    observationId: string,
    responseText: string,
  ) => {
    setState((prev) => ({
      ...prev,
      developmentProjects: prev.developmentProjects.map((p) => {
        if (p.id !== projectId) return p;
        return {
          ...p,
          observations: p.observations.map((obs) =>
            obs.id === observationId
              ? {
                  ...obs,
                  officialResponse: {
                    responderName: currentUser.name,
                    responderOrg: currentUser.organization,
                    text: responseText,
                    respondedAt: 'এইমাত্র',
                  },
                }
              : obs,
          ),
        };
      }),
    }));
    showToast('দাপ্তরিক / তদারকি উত্তর যুক্ত হয়েছে।');
  };

  const handleVerifyProjectRecord = (projectId: string) => {
    setState((prev) => ({
      ...prev,
      developmentProjects: prev.developmentProjects.map((p) =>
        p.id === projectId ? { ...p, adminVerified: true } : p,
      ),
    }));
    showToast('প্রকল্পের তথ্যসূত্র যাচাইকৃত হিসেবে চিহ্নিত হয়েছে।');
  };

  // Module 25: AI Governance & Audit Handlers
  const handleLogAiActivity = (
    feature: AiAuditLog['feature'],
    inputSummary: string,
    outputSummary: string,
    humanApprovalStatus: AiAuditLog['humanApprovalStatus'] = 'advisory_only',
  ) => {
    const newLog: AiAuditLog = {
      id: `aia_${Date.now()}`,
      userId: currentUser.id,
      userName: currentUser.name,
      feature,
      inputSummary,
      outputSummary,
      humanApprovalStatus,
      timestamp: 'এইমাত্র',
    };
    setState((prev) => ({
      ...prev,
      aiAuditLogs: [newLog, ...prev.aiAuditLogs],
    }));
  };

  const handleQueueHumanReview = (title: string, proposedAction: string, rationale: string) => {
    const item: AiHumanReviewItem = {
      id: `ahr_${Date.now()}`,
      feature: 'policy_brief',
      title,
      proposedAction,
      rationale,
      confidenceNote: 'AI প্রস্তাবনা — মানব প্রশাসকের অনুমোদনের অপেক্ষায়।',
      status: 'pending',
      createdAt: 'এইমাত্র',
    };
    setState((prev) => ({
      ...prev,
      aiReviewQueue: [item, ...prev.aiReviewQueue],
    }));
  };

  const handleReviewAiProposal = (itemId: string, decision: 'approved' | 'rejected') => {
    setState((prev) => ({
      ...prev,
      aiReviewQueue: prev.aiReviewQueue.map((item) =>
        item.id === itemId ? { ...item, status: decision, reviewedBy: currentUser.name } : item,
      ),
    }));
    showToast(
      decision === 'approved'
        ? 'AI প্রস্তাব মানব অনুমোদন পেয়েছে।'
        : 'AI প্রস্তাব বাতিল করা হয়েছে।',
    );
  };

  const handleUseTriagedIssue = (triage: IssueTriageResponse, originalDescription: string) => {
    const validScope: IssueScope =
      triage.scope === 'জাতীয়' || triage.scope === 'আঞ্চলিক' || triage.scope === 'স্থানীয়'
        ? triage.scope
        : 'স্থানীয়';
    setPrefilledIssueDraft({
      title: triage.suggestedTitle,
      description: originalDescription,
      category: triage.category,
      subCategory: triage.subCategory,
      scope: validScope,
      district: triage.district,
    });
    navigateTo('civic_issues');
    showToast('AI শ্রেণিবিন্যাসসহ সমস্যা ফর্ম প্রস্তুত করা হয়েছে।');
  };

  // Social Initiative Volunteer Toggle
  const handleToggleJoinInitiative = (id: string) => {
    setState((prev) => ({
      ...prev,
      socialInitiatives: prev.socialInitiatives.map((si) => {
        if (si.id !== id) return si;
        const nextJoined = !si.isJoined;
        return {
          ...si,
          isJoined: nextJoined,
          volunteersJoined: Math.max(0, si.volunteersJoined + (nextJoined ? 1 : -1)),
        };
      }),
    }));
  };

  // Trust, Safety & Governance Handlers
  const handleSubmitReport = (reason: string, details: string) => {
    if (!reportModalTarget) return;
    const newReport: ContentReport = {
      id: `rep_${Date.now()}`,
      reporterId: currentUser.id,
      targetType: reportModalTarget.targetType,
      targetId: reportModalTarget.targetId,
      targetTitle: reportModalTarget.targetTitle,
      reason,
      details,
      status: 'pending',
      createdAt: 'এইমাত্র',
    };
    setState((prev) => ({
      ...prev,
      reports: [newReport, ...prev.reports],
    }));
    showToast('আপনার রিপোর্ট মডারেশন দলের কাছে পাঠানো হয়েছে।');
  };

  const handleBlockMember = (memberId: string) => {
    const target = state.members.find((m) => m.id === memberId);
    setState((prev) => ({
      ...prev,
      blockedUserIds: Array.from(new Set([...prev.blockedUserIds, memberId])),
    }));
    navigateTo('directory');
    showToast(`${target?.name || 'সদস্য'}-কে ব্লক করা হয়েছে।`);
  };

  const handleUnblockMember = (memberId: string) => {
    setState((prev) => ({
      ...prev,
      blockedUserIds: prev.blockedUserIds.filter((id) => id !== memberId),
    }));
    showToast('ব্লক তালিকা থেকে সরানো হয়েছে।');
  };

  const handleSubmitAppeal = (subject: string, reason: string) => {
    const newAppeal: ModerationAppeal = {
      id: `app_${Date.now()}`,
      appellantId: currentUser.id,
      subject,
      reason,
      status: 'pending',
      createdAt: 'এইমাত্র',
    };
    setState((prev) => ({
      ...prev,
      appeals: [newAppeal, ...prev.appeals],
    }));
    showToast('আপনার আপিল আবেদন গৃহীত হয়েছে।');
  };

  // Admin Governance Handlers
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
      skills: [target.profession],
      affiliations: [
        {
          id: `af_${Date.now()}`,
          title: target.profession,
          organization: target.organization,
          period: '২০২৬ – বর্তমান',
          isPrimary: true,
        },
      ],
      portfolio: [],
      role: 'member',
      status: 'approved',
      joinedAt: 'ডিসেম্বর ২০২৬',
      postsCount: 0,
      followersCount: 1,
      endorsementsCount: 0,
      isConnected: false,
      isFollowing: false,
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

  const handleToggleMemberVerification = (memberId: string) => {
    setState((prev) => ({
      ...prev,
      members: prev.members.map((m) =>
        m.id === memberId ? { ...m, verified: !m.verified } : m,
      ),
    }));
  };

  const handleToggleMemberSuspension = (memberId: string) => {
    const target = state.members.find((m) => m.id === memberId);
    if (!target) return;
    const nextSuspended = target.status !== 'suspended';

    const log: ModerationLog = {
      id: `log_${Date.now()}`,
      actionType: nextSuspended ? 'suspended' : 'reinstated',
      moderatorName: currentUser.name,
      targetName: target.name,
      note: nextSuspended
        ? 'নীতিমালা পর্যালোচনার স্বার্থে অ্যাকাউন্ট সাময়িক স্থগিত করা হয়েছে।'
        : 'পর্যালোচনা শেষে অ্যাকাউন্ট পুনর্বহাল করা হয়েছে।',
      timestamp: 'এইমাত্র',
    };

    setState((prev) => ({
      ...prev,
      members: prev.members.map((m) =>
        m.id === memberId ? { ...m, status: nextSuspended ? 'suspended' : 'approved' } : m,
      ),
      moderationLogs: [log, ...prev.moderationLogs],
    }));
    showToast(nextSuspended ? `${target.name} সাময়িক স্থগিত।` : `${target.name} পুনর্বহাল।`);
  };

  const handleUpdateMemberRole = (memberId: string, role: MemberRole) => {
    const target = state.members.find((m) => m.id === memberId);
    const log: ModerationLog = {
      id: `log_${Date.now()}`,
      actionType: 'role_changed',
      moderatorName: currentUser.name,
      targetName: target?.name || 'সদস্য',
      note: `ভূমিকা "${getMemberRoleLabel(role)}" হিসেবে হালনাগাদ করা হয়েছে।`,
      timestamp: 'এইমাত্র',
    };

    setState((prev) => ({
      ...prev,
      members: prev.members.map((m) => (m.id === memberId ? { ...m, role } : m)),
      moderationLogs: [log, ...prev.moderationLogs],
    }));
    showToast(`ভূমিকা "${getMemberRoleLabel(role)}" নির্ধারিত হয়েছে।`);
  };

  const handleResolveReport = (reportId: string, action: 'dismiss' | 'remove_target') => {
    const rep = state.reports.find((r) => r.id === reportId);
    const log: ModerationLog = {
      id: `log_${Date.now()}`,
      actionType: action === 'remove_target' ? 'post_removed' : 'report_resolved',
      moderatorName: currentUser.name,
      targetName: rep?.targetTitle || 'রিপোর্ট',
      note:
        action === 'remove_target'
          ? 'রিপোর্ট যাচাই করে সংশোধন/সতর্কতা ব্যবস্থা নেওয়া হয়েছে।'
          : 'পর্যালোচনায় নীতিমালা লঙ্ঘন না পাওয়ায় রিপোর্ট খারিজ।',
      timestamp: 'এইমাত্র',
    };

    setState((prev) => ({
      ...prev,
      reports: prev.reports.map((r) =>
        r.id === reportId
          ? { ...r, status: action === 'remove_target' ? 'action_taken' : 'dismissed' }
          : r,
      ),
      moderationLogs: [log, ...prev.moderationLogs],
    }));
    showToast('রিপোর্ট নিষ্পত্তি সম্পন্ন হয়েছে।');
  };

  const handleResolveAppeal = (
    appealId: string,
    decision: 'reinstated' | 'upheld',
    response: string,
  ) => {
    const ap = state.appeals.find((a) => a.id === appealId);
    const log: ModerationLog = {
      id: `log_${Date.now()}`,
      actionType: decision === 'reinstated' ? 'reinstated' : 'report_resolved',
      moderatorName: currentUser.name,
      targetName: ap?.subject || 'আপিল',
      note: response,
      timestamp: 'এইমাত্র',
    };

    setState((prev) => ({
      ...prev,
      appeals: prev.appeals.map((a) =>
        a.id === appealId ? { ...a, status: decision, adminResponse: response } : a,
      ),
      moderationLogs: [log, ...prev.moderationLogs],
    }));
    showToast('আপিল পর্যালোচনার সিদ্ধান্ত সংরক্ষিত হয়েছে।');
  };

  const handleToggleCampaignStatus = (campaignId: string) => {
    setState((prev) => ({
      ...prev,
      campaigns: prev.campaigns.map((c) =>
        c.id === campaignId
          ? { ...c, status: c.status === 'active' ? 'completed' : 'active' }
          : c,
      ),
    }));
  };

  const handleUpdateVerificationStatus = (
    recordId: string,
    status: VerificationRecord['status'],
  ) => {
    const target = state.verificationRecords.find((r) => r.id === recordId);
    const log: VerificationAuditLog = {
      id: `val_${Date.now()}`,
      actorName: currentUser.name,
      targetName: target?.credentialTitle || 'সনদ',
      category: target?.category || 'professional',
      action: status === 'verified' ? 'verified' : 'flagged',
      note: `প্রশাসক কর্তৃক অবস্থা "${status}" হিসেবে হালনাগাদ।`,
      timestamp: 'এইমাত্র',
    };
    setState((prev) => ({
      ...prev,
      verificationRecords: prev.verificationRecords.map((r) =>
        r.id === recordId
          ? { ...r, status, verifiedAt: status === 'verified' ? 'আজ' : r.verifiedAt }
          : r,
      ),
      verificationAuditLogs: [log, ...prev.verificationAuditLogs],
    }));
    showToast('যাচাইকরণ অবস্থা হালনাগাদ হয়েছে।');
  };

  const handleResolveVerificationAppeal = (
    appealId: string,
    status: 'approved' | 'rejected',
  ) => {
    setState((prev) => ({
      ...prev,
      verificationAppeals: prev.verificationAppeals.map((a) =>
        a.id === appealId ? { ...a, status } : a,
      ),
    }));
    showToast('যাচাই আপিল নিষ্পন্ন হয়েছে।');
  };

  const handleResolveFraudReport = (
    reportId: string,
    status: 'resolved' | 'dismissed',
  ) => {
    setState((prev) => ({
      ...prev,
      fraudReports: prev.fraudReports.map((f) =>
        f.id === reportId ? { ...f, status } : f,
      ),
    }));
    showToast('জালিয়াতি প্রতিবেদন হালনাগাদ হয়েছে।');
  };

  const handleMarkAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  const isAuthScreen =
    screen !== 'not_found' &&
    (!state.isAuthenticated ||
      screen === 'auth' ||
      screen === 'forgot_password' ||
      screen === 'otp' ||
      screen === 'pending_approval');

  const matchedProfileMember = state.members.find((m) => m.id === selectedMemberId);
  const matchedPost = state.posts.find((p) => p.id === selectedPostId);

  const isInvalidDynamicTarget =
    (screen === 'post_detail' && !matchedPost) ||
    (screen === 'profile' && Boolean(selectedMemberId) && !matchedProfileMember);

  const effectiveScreen: AppScreen = isInvalidDynamicTarget ? 'not_found' : screen;
  const activeProfileMember = matchedProfileMember || currentUser;
  const activePost = matchedPost || state.posts[0];

  // Sync document title with the resolved screen (including 404 states)
  useEffect(() => {
    const bundle = TRANSLATIONS[state.language];
    const secTitle = bundle.sections[effectiveScreen]?.label || bundle.brandName;
    document.title = `${secTitle} — ${bundle.brandName}`;
  }, [effectiveScreen, state.language]);

  const unreadMessagesCount = state.messages.filter(
    (m) => m.receiverId === currentUser.id && !m.read,
  ).length;
  const pendingConnectionsCount = state.connectionRequests.filter(
    (r) => r.toMemberId === currentUser.id && r.status === 'pending',
  ).length;
  const pendingSentToIds = state.connectionRequests
    .filter((r) => r.fromMemberId === currentUser.id && r.status === 'pending')
    .map((r) => r.toMemberId);

  return (
    <LanguageProvider
      lang={state.language}
      onChangeLang={(nextLang) => setState((prev) => ({ ...prev, language: nextLang }))}
    >
      {!state.isAuthenticated && effectiveScreen === 'not_found' ? (
        <div className="min-h-screen bg-[#f7f9fb] flex items-center justify-center">
          <NotFoundScreen
            invalidPath={notFoundPath || (typeof window !== 'undefined' ? window.location.pathname : undefined)}
            isAuthenticated={false}
            onGoHome={() => navigateTo('auth')}
            onGoBack={() => {
              if (window.history.length > 1) {
                window.history.back();
              } else {
                navigateTo('auth');
              }
            }}
          />
        </div>
      ) : isAuthScreen ? (
        <AuthScreens
          screen={
            screen === 'forgot_password' || screen === 'otp' || screen === 'pending_approval'
              ? screen
              : 'auth'
          }
          authTab={authTab}
          setAuthTab={setAuthTab}
          setScreen={(next) => navigateTo(next)}
          onLoginSuccess={handleLoginSuccess}
          onRegisterSubmit={handleRegisterSubmit}
          lastSubmittedRegistration={lastSubmittedReg}
          otpPurpose={otpPurpose}
          setOtpPurpose={setOtpPurpose}
        />
      ) : (
        <NavigationShell
          currentScreen={effectiveScreen}
          onNavigate={handleNavigate}
          currentUser={currentUser}
          notifications={state.notifications}
          unreadMessagesCount={unreadMessagesCount}
          pendingConnectionsCount={pendingConnectionsCount}
          onMarkAllRead={handleMarkAllNotificationsRead}
          onSignOut={handleSignOut}
        >
          {effectiveScreen === 'not_found' && (
            <NotFoundScreen
              invalidPath={notFoundPath || (typeof window !== 'undefined' ? window.location.pathname : undefined)}
              isAuthenticated={true}
              onGoHome={() => navigateTo('feed')}
              onGoBack={() => {
                if (window.history.length > 1) {
                  window.history.back();
                } else {
                  navigateTo('feed');
                }
              }}
              onNavigate={handleNavigate}
            />
          )}

          {effectiveScreen === 'feed' && (
            <HomeFeedScreen
              posts={state.posts}
              members={state.members}
              groups={state.groups}
              currentUser={currentUser}
              followedTopics={state.followedTopics}
              blockedUserIds={state.blockedUserIds}
              onNavigate={handleNavigate}
              onToggleLike={handleToggleLike}
              onToggleBookmark={handleToggleBookmark}
              onAddComment={handleAddComment}
              onToggleConnect={handleToggleConnect}
              onToggleFollowTopic={handleToggleFollowTopic}
              onOpenReportModal={(targetType, targetId, targetTitle) =>
                setReportModalTarget({ targetType, targetId, targetTitle })
              }
            />
          )}

          {effectiveScreen === 'create_post' && (
            <CreatePostScreen
              currentUser={currentUser}
              groups={state.groups}
              members={state.members}
              onCancel={() => handleNavigate('feed')}
              onPublish={handlePublishPost}
            />
          )}

          {effectiveScreen === 'directory' && (
            <DirectoryScreen
              members={state.members}
              currentUserId={currentUser.id}
              blockedUserIds={state.blockedUserIds}
              pendingSentToIds={pendingSentToIds}
              onSelectMember={(memberId) => handleNavigate('profile', memberId)}
              onSendConnectionRequest={handleSendConnectionRequest}
              onToggleFollow={handleToggleFollow}
              onToggleEndorse={handleToggleEndorse}
            />
          )}

          {effectiveScreen === 'profile' && (
            <ProfileScreen
              member={activeProfileMember}
              isOwnProfile={activeProfileMember.id === currentUser.id}
              memberPosts={state.posts.filter((p) => p.authorId === activeProfileMember.id)}
              savedPosts={state.posts.filter((p) => p.isBookmarked)}
              activities={state.activities.filter((a) => a.memberId === activeProfileMember.id)}
              onNavigate={handleNavigate}
              onToggleConnect={handleToggleConnect}
              onToggleFollow={handleToggleFollow}
              onToggleEndorse={handleToggleEndorse}
              onUpdateProfile={handleUpdateProfile}
              onAddAffiliation={handleAddAffiliation}
              onAddPortfolioItem={handleAddPortfolioItem}
              onBlockMember={handleBlockMember}
              onOpenReportModal={(targetType, targetId, targetTitle) =>
                setReportModalTarget({ targetType, targetId, targetTitle })
              }
            />
          )}

          {effectiveScreen === 'post_detail' && activePost && (
            <PostDetailScreen
              post={activePost}
              members={state.members}
              groups={state.groups}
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
              onOpenReportModal={(targetType, targetId, targetTitle) =>
                setReportModalTarget({ targetType, targetId, targetTitle })
              }
            />
          )}

          {effectiveScreen === 'civic_issues' && (
            <CivicIssuesScreen
              issues={state.issues}
              members={state.members}
              currentUser={currentUser}
              prefilledDraft={prefilledIssueDraft}
              onClearPrefilledDraft={() => setPrefilledIssueDraft(null)}
              onReportIssue={handleReportIssue}
              onToggleSupport={handleToggleIssueSupport}
              onUpdateIssueStatus={handleUpdateIssueStatus}
              onProposeSolution={handleProposeSolution}
              onVoteSolution={handleVoteSolution}
              onAddIssueComment={handleAddIssueComment}
              onOpenReportModal={(targetType, targetId, targetTitle) =>
                setReportModalTarget({ targetType, targetId, targetTitle })
              }
              onSelectMember={(memberId) => handleNavigate('profile', memberId)}
            />
          )}

          {effectiveScreen === 'groups' && (
            <GroupsScreen
              groups={state.groups}
              members={state.members}
              currentUser={currentUser}
              onToggleJoinGroup={handleToggleJoinGroup}
              onCreateGroup={handleCreateGroup}
              onAddGroupDiscussion={handleAddGroupDiscussion}
              onSelectMember={(memberId) => handleNavigate('profile', memberId)}
            />
          )}

          {effectiveScreen === 'campaigns' && (
            <CampaignsScreen
              campaigns={state.campaigns}
              members={state.members}
              currentUser={currentUser}
              onCreateCampaign={handleCreateCampaign}
              onToggleJoinCampaign={handleToggleJoinCampaign}
              onVotePoll={handleVotePoll}
              onAddSuggestion={handleAddCampaignSuggestion}
            />
          )}

          {effectiveScreen === 'messages' && (
            <MessagesScreen
              currentUser={currentUser}
              members={state.members}
              messages={state.messages}
              connectionRequests={state.connectionRequests}
              followedTopics={state.followedTopics}
              groups={state.groups}
              blockedUserIds={state.blockedUserIds}
              onSendMessage={handleSendMessage}
              onRespondConnectionRequest={handleRespondConnectionRequest}
              onToggleFollowTopic={handleToggleFollowTopic}
              onToggleJoinGroup={handleToggleJoinGroup}
              onSelectMember={(memberId) => handleNavigate('profile', memberId)}
            />
          )}

          {effectiveScreen === 'analytics' && (
            <ImpactAnalyticsScreen
              members={state.members}
              issues={state.issues}
              campaigns={state.campaigns}
              groups={state.groups}
              posts={state.posts}
              reports={state.reports}
              appeals={state.appeals}
              messages={state.messages}
            />
          )}

          {effectiveScreen === 'guidelines' && (
            <GuidelinesAndAppealsScreen
              currentUser={currentUser}
              members={state.members}
              appeals={state.appeals}
              blockedUserIds={state.blockedUserIds}
              onSubmitAppeal={handleSubmitAppeal}
              onUnblockMember={handleUnblockMember}
            />
          )}

          {(effectiveScreen === 'citizen_services' ||
            effectiveScreen === 'business_career' ||
            effectiveScreen === 'education_research' ||
            effectiveScreen === 'social_services') && (
            <CitizenServicesHubScreen
              activeHub={effectiveScreen}
              services={state.citizenServices}
              careers={state.careerOpportunities}
              scholarships={state.scholarships}
              researchCollaborations={state.researchCollaborations}
              socialInitiatives={state.socialInitiatives}
              onNavigate={(target) => handleNavigate(target)}
              onToggleJoinInitiative={handleToggleJoinInitiative}
              onExpressInterest={(label) =>
                showToast(`"${label}" আপনার আগ্রহের তালিকায় সংরক্ষিত হয়েছে।`)
              }
            />
          )}

          {effectiveScreen === 'intelligence' && (
            <IntelligenceDashboardScreen
              divisions={state.divisionAnalytics}
              historicalTrends={state.historicalTrends}
              issues={state.issues}
              members={state.members}
              campaigns={state.campaigns}
              currentUser={currentUser}
              aiInsightsEnabled={state.aiConfig.insightsEnabled}
              onLogAiActivity={handleLogAiActivity}
            />
          )}

          {effectiveScreen === 'trust_identity' && (
            <TrustReputationScreen
              currentUser={currentUser}
              members={state.members}
              verificationRecords={state.verificationRecords}
              verificationAppeals={state.verificationAppeals}
              fraudReports={state.fraudReports}
              verificationAuditLogs={state.verificationAuditLogs}
              privacySettings={state.privacySettings}
              onSubmitVerificationRequest={handleSubmitVerificationRequest}
              onRenewVerification={handleRenewVerification}
              onSubmitVerificationAppeal={handleSubmitVerificationAppeal}
              onReportFraudIdentity={handleReportFraudIdentity}
              onUpdatePrivacySettings={handleUpdatePrivacySettings}
              onExportPersonalData={handleExportPersonalData}
              onRequestAccountDeletion={handleRequestAccountDeletion}
            />
          )}

          {effectiveScreen === 'knowledge_graph' && (
            <KnowledgeGraphScreen
              nodes={state.knowledgeNodes}
              edges={state.knowledgeEdges}
              collaborations={state.researchCollaborations}
              members={state.members}
              issues={state.issues}
              aiExpertMatchingEnabled={state.aiConfig.expertMatchingEnabled}
              onSelectMember={(memberId) => handleNavigate('profile', memberId)}
              onNavigate={handleNavigate}
              onLogAiActivity={handleLogAiActivity}
            />
          )}

          {effectiveScreen === 'development_projects' && (
            <DevelopmentProjectsScreen
              projects={state.developmentProjects}
              members={state.members}
              currentUser={currentUser}
              onAddObservation={handleAddProjectObservation}
              onAddOfficialResponse={handleAddOfficialProjectResponse}
              onVerifyProjectRecord={handleVerifyProjectRecord}
            />
          )}

          {effectiveScreen === 'ai_assistant' && (
            <AiAssistantScreen
              currentUser={currentUser}
              issues={state.issues}
              members={state.members}
              groups={state.groups}
              campaigns={state.campaigns}
              careers={state.careerOpportunities}
              scholarships={state.scholarships}
              aiConfig={state.aiConfig}
              aiAuditLogs={state.aiAuditLogs}
              aiReviewQueue={state.aiReviewQueue}
              onNavigate={handleNavigate}
              onUseTriagedIssue={handleUseTriagedIssue}
              onLogAiActivity={handleLogAiActivity}
              onQueueHumanReview={handleQueueHumanReview}
            />
          )}

          {effectiveScreen === 'admin' && (
            <AdminDashboardScreen
              members={state.members}
              posts={state.posts}
              issues={state.issues}
              campaigns={state.campaigns}
              groups={state.groups}
              reports={state.reports}
              appeals={state.appeals}
              activities={state.activities}
              messages={state.messages}
              pendingRegistrations={state.pendingRegistrations}
              moderationLogs={state.moderationLogs}
              verificationRecords={state.verificationRecords}
              verificationAppeals={state.verificationAppeals}
              fraudReports={state.fraudReports}
              projects={state.developmentProjects}
              knowledgeNodes={state.knowledgeNodes}
              aiConfig={state.aiConfig}
              aiAuditLogs={state.aiAuditLogs}
              aiReviewQueue={state.aiReviewQueue}
              onApproveRegistration={handleApproveRegistration}
              onRejectRegistration={handleRejectRegistration}
              onToggleMemberVerification={handleToggleMemberVerification}
              onToggleMemberSuspension={handleToggleMemberSuspension}
              onUpdateMemberRole={handleUpdateMemberRole}
              onResolveReport={handleResolveReport}
              onResolveAppeal={handleResolveAppeal}
              onUpdateIssueStatus={handleUpdateIssueStatus}
              onToggleCampaignStatus={handleToggleCampaignStatus}
              onUpdateVerificationStatus={handleUpdateVerificationStatus}
              onResolveVerificationAppeal={handleResolveVerificationAppeal}
              onResolveFraudReport={handleResolveFraudReport}
              onVerifyProjectRecord={handleVerifyProjectRecord}
              onUpdateAiConfig={(next) => {
                setState((prev) => ({ ...prev, aiConfig: next }));
                showToast('AI গভর্নেন্স সেটিংস হালনাগাদ হয়েছে।');
              }}
              onReviewAiProposal={handleReviewAiProposal}
              onLogAiActivity={handleLogAiActivity}
            />
          )}
        </NavigationShell>
      )}

      {reportModalTarget && (
        <SafetyReportModal
          targetType={reportModalTarget.targetType}
          targetTitle={reportModalTarget.targetTitle}
          onClose={() => setReportModalTarget(null)}
          onSubmit={handleSubmitReport}
        />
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
    </LanguageProvider>
  );
}
