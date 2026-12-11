import {
  AiIntelligenceResult,
  CivicCampaign,
  CivicIssue,
  CommunityGroup,
  ContentReport,
  DirectMessage,
  Member,
  ModerationAppeal,
  Post,
  PostPermissions,
} from '../types';
import { Language } from '../i18n/translations';

/**
 * Documented API Integration Points for "হ্যালো! সবার আগে বাংলাদেশ"
 */
export const API_ENDPOINTS = {
  auth: {
    login: 'POST /api/v1/auth/login',
    register: 'POST /api/v1/auth/register',
    verifyOtp: 'POST /api/v1/auth/otp/verify',
    requestPasswordReset: 'POST /api/v1/auth/password-reset',
  },
  members: {
    listDirectory: 'GET /api/v1/members?q=&profession=&skill=&district=&verified=',
    getProfile: 'GET /api/v1/members/:memberId',
    updateProfile: 'PATCH /api/v1/members/:memberId',
    toggleFollow: 'POST /api/v1/members/:memberId/follow',
    sendConnectionRequest: 'POST /api/v1/connections/requests',
    respondConnectionRequest: 'PATCH /api/v1/connections/requests/:requestId',
    endorseMember: 'POST /api/v1/members/:memberId/endorse',
    blockMember: 'POST /api/v1/safety/blocks/:memberId',
  },
  posts: {
    listFeed: 'GET /api/v1/posts?category=&groupId=&saved=',
    createPost: 'POST /api/v1/posts',
    updatePermissions: 'PATCH /api/v1/posts/:postId/permissions',
    updatePost: 'PATCH /api/v1/posts/:postId',
    deletePost: 'DELETE /api/v1/posts/:postId',
    addComment: 'POST /api/v1/posts/:postId/comments',
  },
  civicIssues: {
    listIssues: 'GET /api/v1/issues?scope=&category=&district=&status=',
    reportIssue: 'POST /api/v1/issues',
    updateStatus: 'PATCH /api/v1/issues/:issueId/status',
    proposeSolution: 'POST /api/v1/issues/:issueId/solutions',
    voteSolution: 'POST /api/v1/issues/:issueId/solutions/:solutionId/vote',
  },
  groups: {
    listGroups: 'GET /api/v1/groups?type=&q=',
    createGroup: 'POST /api/v1/groups',
    toggleMembership: 'POST /api/v1/groups/:groupId/membership',
    postDiscussion: 'POST /api/v1/groups/:groupId/discussions',
  },
  campaigns: {
    listCampaigns: 'GET /api/v1/campaigns?kind=',
    createCampaign: 'POST /api/v1/campaigns',
    votePoll: 'POST /api/v1/campaigns/:campaignId/vote',
    submitSuggestion: 'POST /api/v1/campaigns/:campaignId/suggestions',
  },
  messaging: {
    listConversations: 'GET /api/v1/messages/threads',
    sendMessage: 'POST /api/v1/messages',
  },
  intelligence: {
    divisionSummary: 'GET /api/v1/intelligence/divisions?division=&district=',
    aiInsights: 'POST /api/ai/insights',
    exportReport: 'GET /api/v1/intelligence/export?format=csv|json',
  },
  trustAndPrivacy: {
    listVerifications: 'GET /api/v1/trust/verifications',
    submitVerificationAppeal: 'POST /api/v1/trust/appeals',
    reportFraudulentIdentity: 'POST /api/v1/trust/fraud-reports',
    updatePrivacySettings: 'PATCH /api/v1/privacy/settings',
    exportUserData: 'GET /api/v1/privacy/export-my-data',
    deleteAccount: 'DELETE /api/v1/privacy/account',
  },
  knowledgeGraph: {
    getGraph: 'GET /api/v1/knowledge-graph',
    aiDiscoverExperts: 'POST /api/ai/discover-experts',
  },
  developmentProjects: {
    listProjects: 'GET /api/v1/projects?division=&status=',
    submitObservation: 'POST /api/v1/projects/:projectId/observations',
    submitOfficialResponse: 'POST /api/v1/projects/:projectId/observations/:obsId/response',
  },
  aiAssistant: {
    health: 'GET /api/health',
    chat: 'POST /api/ai/assistant',
    triageIssue: 'POST /api/ai/triage-issue',
    summarizeOrTranslate: 'POST /api/ai/summarize',
    adminReport: 'POST /api/ai/admin-report',
  },
  governance: {
    submitReport: 'POST /api/v1/safety/reports',
    submitAppeal: 'POST /api/v1/safety/appeals',
    adminApproveMember: 'POST /api/v1/admin/registrations/:id/approve',
    adminUpdateMemberStatus: 'PATCH /api/v1/admin/members/:memberId/status',
    adminUpdateMemberRole: 'PATCH /api/v1/admin/members/:memberId/role',
    adminResolveReport: 'PATCH /api/v1/admin/reports/:reportId',
    adminResolveAppeal: 'PATCH /api/v1/admin/appeals/:appealId',
    getImpactAnalytics: 'GET /api/v1/analytics/impact',
  },
} as const;

// ============================================================
// Real Server-Side AI API Clients (/api/ai/*)
// Errors propagate transparently so UI shows real status/guidance
// ============================================================

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      typeof payload?.error === 'string'
        ? payload.error
        : `Server request failed (${res.status})`,
    );
  }
  return payload as T;
}

export async function checkAiHealth(): Promise<{ ok: boolean; aiConfigured: boolean }> {
  const res = await fetch('/api/health');
  if (!res.ok) {
    return { ok: false, aiConfigured: false };
  }
  return res.json();
}

export interface AssistantApiResponse {
  answer: string;
  recommendedScreen: string;
  sources: string[];
  suggestedAction?: {
    title: string;
    requiresHumanApproval: boolean;
  };
  disclaimer: string;
}

export function requestAiAssistant(params: {
  query: string;
  language: Language;
  contextSummary: string;
  userRole: string;
}): Promise<AssistantApiResponse> {
  return postJson<AssistantApiResponse>('/api/ai/assistant', params);
}

export async function requestAiIntelligenceInsights(params: {
  aggregatedMetrics: unknown;
  language: Language;
}): Promise<AiIntelligenceResult> {
  const data = await postJson<Omit<AiIntelligenceResult, 'generatedAt'>>(
    '/api/ai/insights',
    params,
  );
  return {
    ...data,
    generatedAt: new Date().toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' }),
  };
}

export interface IssueTriageResponse {
  suggestedTitle: string;
  category: string;
  subCategory: string;
  scope: string;
  district?: string;
  possibleDuplicateTitle?: string;
  duplicateReason?: string;
}

export function requestAiIssueTriage(params: {
  draftText: string;
  existingIssues: Array<{ title: string; district: string; category: string }>;
  language: Language;
}): Promise<IssueTriageResponse> {
  return postJson<IssueTriageResponse>('/api/ai/triage-issue', params);
}

export function requestAiSummarizeOrTranslate(params: {
  text: string;
  mode: 'summarize' | 'translate' | 'simplify';
  targetLanguage: Language;
}): Promise<{ result: string }> {
  return postJson<{ result: string }>('/api/ai/summarize', params);
}

export interface ExpertDiscoveryResponse {
  rationaleSummary: string;
  matches: Array<{ memberId: string; matchReason: string }>;
}

export function requestAiExpertDiscovery(params: {
  challenge: string;
  experts: Array<{ id: string; name: string; profession: string; region: string; skills: string[] }>;
  language: Language;
}): Promise<ExpertDiscoveryResponse> {
  return postJson<ExpertDiscoveryResponse>('/api/ai/discover-experts', params);
}

export function requestAiAdminReport(params: {
  snapshot: unknown;
  language: Language;
}): Promise<{ report: string }> {
  return postJson<{ report: string }>('/api/ai/admin-report', params);
}

/**
 * Pure Policy Evaluators (ABAC) — Enforce Independent Per-Post Permissions
 */
function evaluatePermissionScope(
  scope: PostPermissions['viewScope'],
  authorId: string,
  user: Member,
  allowedGroupIds: string[] = [],
  allowedMemberIds: string[] = [],
  userJoinedGroupIds: string[] = [],
): boolean {
  if (user.role === 'admin' || user.id === authorId) return true;
  if (user.status === 'suspended') return false;

  switch (scope) {
    case 'public':
    case 'all_members':
      return true;
    case 'verified_only':
      return user.verified;
    case 'selected_groups':
      return allowedGroupIds.some((gid) => userJoinedGroupIds.includes(gid));
    case 'selected_members':
      return allowedMemberIds.includes(user.id);
    case 'author_only':
      return user.id === authorId;
    case 'none':
      return false;
  }
}

export function canViewPost(
  post: Post,
  user: Member,
  userJoinedGroupIds: string[],
  blockedUserIds: string[],
): boolean {
  if (blockedUserIds.includes(post.authorId)) return false;
  return evaluatePermissionScope(
    post.permissions.viewScope,
    post.authorId,
    user,
    post.permissions.viewGroupIds,
    post.permissions.viewMemberIds,
    userJoinedGroupIds,
  );
}

export function canCommentOnPost(
  post: Post,
  user: Member,
  userJoinedGroupIds: string[],
): boolean {
  return evaluatePermissionScope(
    post.permissions.commentScope,
    post.authorId,
    user,
    post.permissions.commentGroupIds,
    post.permissions.commentMemberIds,
    userJoinedGroupIds,
  );
}

export function canSuggestSolutionOnPost(
  post: Post,
  user: Member,
  userJoinedGroupIds: string[],
): boolean {
  return evaluatePermissionScope(
    post.permissions.solutionScope,
    post.authorId,
    user,
    post.permissions.solutionGroupIds,
    post.permissions.solutionMemberIds,
    userJoinedGroupIds,
  );
}

export function canParticipateInPostDiscussion(
  post: Post,
  user: Member,
  userJoinedGroupIds: string[],
): boolean {
  return evaluatePermissionScope(
    post.permissions.discussionScope,
    post.authorId,
    user,
    post.permissions.discussionGroupIds,
    post.permissions.discussionMemberIds,
    userJoinedGroupIds,
  );
}

/**
 * Pure Analytics Selector — Derives real-time Community Impact Metrics
 * without fabricated scores.
 */
export function computeImpactAnalytics(
  members: Member[],
  issues: CivicIssue[],
  campaigns: CivicCampaign[],
  groups: CommunityGroup[],
  posts: Post[],
  reports: ContentReport[],
  appeals: ModerationAppeal[],
  messages: DirectMessage[],
) {
  const approvedMembers = members.filter((m) => m.status === 'approved');
  const totalIssues = issues.length;
  const resolvedIssues = issues.filter((i) => i.status === 'resolved' || i.status === 'closed').length;
  const totalSolutions = issues.reduce((sum, i) => sum + i.solutions.length, 0);
  const activeCampaigns = campaigns.filter((c) => c.status === 'active').length;

  const totalParticipation =
    issues.reduce((sum, i) => sum + i.supportCount + i.comments.length + i.solutions.length, 0) +
    campaigns.reduce((sum, c) => sum + c.participantsCount + c.suggestions.length, 0) +
    posts.reduce((sum, p) => sum + p.likesCount + p.comments.length, 0);

  const districtStatsMap = new Map<string, { issues: number; members: number; campaigns: number }>();

  for (const m of approvedMembers) {
    const cur = districtStatsMap.get(m.region) || { issues: 0, members: 0, campaigns: 0 };
    cur.members += 1;
    districtStatsMap.set(m.region, cur);
  }
  for (const issue of issues) {
    const cur = districtStatsMap.get(issue.district) || { issues: 0, members: 0, campaigns: 0 };
    cur.issues += 1;
    districtStatsMap.set(issue.district, cur);
  }
  for (const camp of campaigns) {
    const cur = districtStatsMap.get(camp.district) || { issues: 0, members: 0, campaigns: 0 };
    cur.campaigns += 1;
    districtStatsMap.set(camp.district, cur);
  }

  const districtEngagement = Array.from(districtStatsMap.entries())
    .map(([district, stats]) => ({
      district,
      ...stats,
      score: stats.members * 2 + stats.issues * 3 + stats.campaigns * 2,
    }))
    .sort((a, b) => b.score - a.score);

  const professionCounts = new Map<string, number>();
  for (const m of approvedMembers) {
    professionCounts.set(m.profession, (professionCounts.get(m.profession) || 0) + 1);
  }

  return {
    totalMembers: approvedMembers.length,
    verifiedMembers: approvedMembers.filter((m) => m.verified).length,
    totalIssues,
    totalSolutions,
    resolvedIssues,
    activeCampaigns,
    totalGroups: groups.length,
    totalParticipation,
    pendingReports: reports.filter((r) => r.status === 'pending').length,
    pendingAppeals: appeals.filter((a) => a.status === 'pending').length,
    totalMessages: messages.length,
    districtEngagement,
    professionBreakdown: Array.from(professionCounts.entries()).map(([profession, count]) => ({
      profession,
      count,
    })),
  };
}
