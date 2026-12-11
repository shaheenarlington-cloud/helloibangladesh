export type AppScreen =
  | 'auth'
  | 'forgot_password'
  | 'otp'
  | 'pending_approval'
  | 'feed'
  | 'create_post'
  | 'directory'
  | 'profile'
  | 'post_detail'
  | 'admin'
  | 'civic_issues'
  | 'groups'
  | 'campaigns'
  | 'messages'
  | 'analytics'
  | 'guidelines'
  | 'citizen_services'
  | 'business_career'
  | 'education_research'
  | 'social_services'
  | 'intelligence'
  | 'trust_identity'
  | 'knowledge_graph'
  | 'development_projects'
  | 'ai_assistant'
  | 'not_found';

export type AuthTab = 'login' | 'register' | 'pending';

export type AudienceType = 'public' | 'all' | 'professionals' | 'regional' | 'selected_groups' | 'selected_members';

export type PermissionScope =
  | 'public'
  | 'all_members'
  | 'verified_only'
  | 'selected_groups'
  | 'selected_members'
  | 'author_only'
  | 'none';

export interface PostPermissions {
  viewScope: PermissionScope;
  viewGroupIds?: string[];
  viewMemberIds?: string[];
  commentScope: PermissionScope;
  commentGroupIds?: string[];
  commentMemberIds?: string[];
  solutionScope: PermissionScope;
  solutionGroupIds?: string[];
  solutionMemberIds?: string[];
  discussionScope: PermissionScope;
  discussionGroupIds?: string[];
  discussionMemberIds?: string[];
}

export type PostCategory =
  | 'নগর উন্নয়ন'
  | 'প্রযুক্তি ও কর্মসংস্থান'
  | 'জনস্বাস্থ্য'
  | 'শিক্ষা ও গবেষণা'
  | 'পরিবেশ ও কৃষি';

export type MemberStatus = 'approved' | 'pending' | 'rejected' | 'suspended';

export type MemberRole = 'member' | 'moderator' | 'issue_steward' | 'admin';

export interface ProfessionalAffiliation {
  id: string;
  title: string;
  organization: string;
  period: string;
  isPrimary?: boolean;
}

export interface PortfolioItem {
  id: string;
  title: string;
  role: string;
  year: string;
  outcome: string;
}

export interface Member {
  id: string;
  name: string;
  email: string;
  mobile: string;
  profession: string;
  organization: string;
  region: string;
  bio: string;
  avatar?: string;
  initials: string;
  verified: boolean;
  credentialSummary?: string;
  skills: string[];
  affiliations: ProfessionalAffiliation[];
  portfolio: PortfolioItem[];
  role: MemberRole;
  status: MemberStatus;
  joinedAt: string;
  postsCount: number;
  followersCount: number;
  endorsementsCount: number;
  isConnected?: boolean;
  isFollowing?: boolean;
  isEndorsed?: boolean;
}

export interface Reply {
  id: string;
  authorId: string;
  content: string;
  createdAt: string;
}

export interface Comment {
  id: string;
  authorId: string;
  content: string;
  createdAt: string;
  likes: number;
  isLiked?: boolean;
  replies: Reply[];
}

export interface Post {
  id: string;
  authorId: string;
  title: string;
  content: string;
  category: PostCategory;
  audience: AudienceType;
  permissions: PostPermissions;
  groupId?: string;
  regionTag: string;
  image?: string;
  imageCaption?: string;
  createdAt: string;
  likesCount: number;
  isLiked?: boolean;
  isBookmarked?: boolean;
  comments: Comment[];
}

export type IssueScope = 'জাতীয়' | 'আঞ্চলিক' | 'স্থানীয়';

export type IssueStatus =
  | 'reported'
  | 'under_discussion'
  | 'solution_proposed'
  | 'in_progress'
  | 'resolved'
  | 'closed';

export interface IssueSolution {
  id: string;
  authorId: string;
  title: string;
  plan: string;
  estimatedTimeline: string;
  votes: number;
  isVoted?: boolean;
  createdAt: string;
}

export interface CivicIssue {
  id: string;
  reporterId: string;
  title: string;
  description: string;
  scope: IssueScope;
  category: string;
  subCategory: string;
  district: string;
  locationDetail: string;
  status: IssueStatus;
  supportCount: number;
  isSupported?: boolean;
  image?: string;
  documents: string[];
  solutions: IssueSolution[];
  comments: Comment[];
  createdAt: string;
}

export type GroupType =
  | 'জেলাভিত্তিক'
  | 'পেশাভিত্তিক'
  | 'শিল্পখাতভিত্তিক'
  | 'শিক্ষা ও প্রাতিষ্ঠানিক'
  | 'বিশেষ আগ্রহ';

export interface GroupDiscussion {
  id: string;
  authorId: string;
  title: string;
  content: string;
  createdAt: string;
  repliesCount: number;
}

export interface CommunityGroup {
  id: string;
  name: string;
  type: GroupType;
  regionOrFocus: string;
  description: string;
  adminIds: string[];
  moderatorIds: string[];
  memberIds: string[];
  isJoined?: boolean;
  discussions: GroupDiscussion[];
  createdAt: string;
}

export interface PollOption {
  id: string;
  label: string;
  votes: number;
}

export interface CivicCampaign {
  id: string;
  creatorId: string;
  kind: 'campaign' | 'poll' | 'survey';
  title: string;
  description: string;
  district: string;
  targetParticipants: number;
  participantsCount: number;
  isParticipating?: boolean;
  deadline: string;
  status: 'active' | 'completed';
  options?: PollOption[];
  votedOptionId?: string;
  suggestions: Array<{
    id: string;
    authorId: string;
    text: string;
    createdAt: string;
  }>;
  createdAt: string;
}

export interface DirectMessage {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  timestamp: string;
  read: boolean;
}

export interface ConnectionRequest {
  id: string;
  fromMemberId: string;
  toMemberId: string;
  note: string;
  status: 'pending' | 'accepted' | 'declined';
  createdAt: string;
}

export interface ContentReport {
  id: string;
  reporterId: string;
  targetType: 'post' | 'issue' | 'comment' | 'member';
  targetId: string;
  targetTitle: string;
  reason: string;
  details: string;
  status: 'pending' | 'reviewed' | 'dismissed' | 'action_taken';
  createdAt: string;
}

export interface ModerationAppeal {
  id: string;
  appellantId: string;
  subject: string;
  reason: string;
  status: 'pending' | 'reinstated' | 'upheld';
  adminResponse?: string;
  createdAt: string;
}

export interface ActivityItem {
  id: string;
  memberId: string;
  type: 'post' | 'comment' | 'endorse' | 'connect' | 'issue' | 'campaign';
  summary: string;
  timestamp: string;
}

export interface ModerationLog {
  id: string;
  actionType:
    | 'approved'
    | 'rejected'
    | 'suspended'
    | 'reinstated'
    | 'post_removed'
    | 'post_pinned'
    | 'issue_updated'
    | 'report_resolved'
    | 'role_changed';
  moderatorName: string;
  targetName: string;
  note: string;
  timestamp: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  time: string;
  read: boolean;
  targetScreen?: AppScreen;
  targetId?: string;
}

export interface PendingRegistration {
  id: string;
  name: string;
  email: string;
  mobile: string;
  profession: string;
  organization: string;
  region: string;
  bio: string;
  avatar?: string;
  submittedAt: string;
}

// ============================================================
// MODULE 21: National Digital Intelligence & Decision Support
// ============================================================

export interface DivisionAnalyticsRow {
  division: string;
  divisionEn: string;
  districts: Array<{
    district: string;
    upazilas: Array<{
      name: string;
      reportedIssues: number;
      resolvedIssues: number;
      activeMembers: number;
    }>;
    reportedIssues: number;
    resolvedIssues: number;
    avgResolutionDays: number;
    activeProfessionals: number;
    campaignParticipationRate: number;
  }>;
  reportedIssues: number;
  resolvedIssues: number;
  activeCitizens: number;
  topCategory: string;
  monthlyTrendDeltaPct: number;
  mapX: number;
  mapY: number;
}

export interface HistoricalTrendPoint {
  period: string;
  reportedIssues: number;
  resolvedIssues: number;
  consultations: number;
  estimatedBaseline?: number;
}

export interface AiIntelligenceResult {
  summary: string;
  emergingConcerns: string[];
  recommendations: string[];
  methodologyNote: string;
  generatedAt: string;
}

// ============================================================
// MODULE 22: Digital Trust, Identity, Reputation & Privacy
// ============================================================

export type VerificationLevel = 1 | 2 | 3 | 4;

export type VerificationCategory =
  | 'identity'
  | 'professional'
  | 'education'
  | 'organization'
  | 'portfolio';

export interface VerificationRecord {
  id: string;
  memberId: string;
  level: VerificationLevel;
  category: VerificationCategory;
  credentialTitle: string;
  issuingAuthority: string;
  maskedDocumentRef: string;
  status: 'verified' | 'pending' | 'expiring_soon' | 'expired' | 'rejected';
  verifiedAt: string;
  expiresAt: string;
  reviewerName: string;
  notes: string;
}

export interface VerificationAppeal {
  id: string;
  memberId: string;
  recordId?: string;
  category: VerificationCategory;
  reason: string;
  supportingRef: string;
  status: 'pending' | 'approved' | 'rejected';
  adminNotes?: string;
  createdAt: string;
}

export interface FraudIdentityReport {
  id: string;
  reporterId: string;
  targetMemberId: string;
  reason: string;
  evidenceSummary: string;
  status: 'pending' | 'investigating' | 'resolved' | 'dismissed';
  createdAt: string;
}

export interface VerificationAuditLog {
  id: string;
  actorName: string;
  targetName: string;
  category: VerificationCategory;
  action: 'submitted' | 'verified' | 'renewed' | 'expired' | 'appealed' | 'flagged';
  note: string;
  timestamp: string;
}

export interface PrivacySettings {
  profileVisibility: 'public' | 'members_only' | 'connections_only';
  showCredentialsPublicly: boolean;
  consentToExpertMatching: boolean;
  consentToAnonymizedAnalytics: boolean;
  allowDirectMessages: 'everyone' | 'connections_only' | 'nobody';
}

// ============================================================
// MODULE 23: National Knowledge Graph & Expertise Discovery
// ============================================================

export type KnowledgeNodeType =
  | 'person'
  | 'institution'
  | 'industry'
  | 'skill'
  | 'research'
  | 'challenge';

export interface KnowledgeNode {
  id: string;
  type: KnowledgeNodeType;
  label: string;
  labelEn: string;
  subtitle: string;
  region?: string;
  memberId?: string;
  x: number;
  y: number;
  verified?: boolean;
  openToMentor?: boolean;
  consentForCivicMatching?: boolean;
}

export interface KnowledgeEdge {
  id: string;
  fromId: string;
  toId: string;
  relation: string;
}

export interface ResearchCollaborationItem {
  id: string;
  title: string;
  leadInstitution: string;
  domain: string;
  region: string;
  seekingSkills: string[];
  summary: string;
  participantsCount: number;
}

// ============================================================
// MODULE 24: National Development Projects & Accountability
// ============================================================

export type ProjectStatus = 'planned' | 'on_track' | 'delayed' | 'completed' | 'under_review';

export interface ProjectMilestone {
  id: string;
  title: string;
  dueDate: string;
  status: 'completed' | 'in_progress' | 'delayed' | 'upcoming';
  completionPct: number;
  officialNote: string;
}

export interface ProjectObservation {
  id: string;
  authorId: string;
  observationType: 'progress_update' | 'concern' | 'evidence' | 'question';
  summary: string;
  evidenceRef?: string;
  createdAt: string;
  officialResponse?: {
    responderName: string;
    responderOrg: string;
    text: string;
    respondedAt: string;
  };
}

export interface DevelopmentProject {
  id: string;
  title: string;
  sector: string;
  division: string;
  district: string;
  locationDetail: string;
  objective: string;
  implementingOrg: string;
  contractorName: string;
  publishedBudgetCrBdt: number;
  timeline: string;
  status: ProjectStatus;
  officialProgressPct: number;
  lastOfficialRecordDate: string;
  sourceReference: string;
  adminVerified: boolean;
  milestones: ProjectMilestone[];
  observations: ProjectObservation[];
}

// ============================================================
// MODULE 25: AI Civic Assistant & AI Governance
// ============================================================

export interface AiAuditLog {
  id: string;
  userId: string;
  userName: string;
  feature: 'assistant' | 'insights' | 'triage' | 'summarize' | 'expert_discovery' | 'admin_report';
  inputSummary: string;
  outputSummary: string;
  humanApprovalStatus: 'advisory_only' | 'pending_review' | 'approved' | 'rejected';
  timestamp: string;
}

export interface AiHumanReviewItem {
  id: string;
  feature: 'moderation_suggestion' | 'duplicate_merge' | 'verification_flag' | 'policy_brief';
  title: string;
  proposedAction: string;
  rationale: string;
  confidenceNote: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewedBy?: string;
  createdAt: string;
}

export interface AiGovernanceConfig {
  assistantEnabled: boolean;
  issueTriageEnabled: boolean;
  insightsEnabled: boolean;
  expertMatchingEnabled: boolean;
  adminReportAssistantEnabled: boolean;
  requireHumanApprovalForAdminActions: boolean;
  accessScope: 'all_approved_members' | 'verified_only' | 'admins_and_stewards';
}

// ============================================================
// CITIZEN ECOSYSTEM HUBS (Services, Business/Career, Education, Social)
// ============================================================

export interface CitizenServiceItem {
  id: string;
  title: string;
  department: string;
  category: string;
  processingTime: string;
  requiredDocs: string[];
  stepsSummary: string;
  portalHint: string;
}

export interface CareerOpportunity {
  id: string;
  title: string;
  organization: string;
  type: 'job' | 'fellowship' | 'entrepreneurship' | 'procurement';
  district: string;
  deadline: string;
  skillsRequired: string[];
  compensationOrGrant: string;
}

export interface ScholarshipItem {
  id: string;
  title: string;
  provider: string;
  level: 'undergraduate' | 'postgraduate' | 'research' | 'vocational';
  field: string;
  deadline: string;
  eligibility: string;
}

export interface SocialInitiative {
  id: string;
  title: string;
  organizer: string;
  district: string;
  category: string;
  volunteersNeeded: number;
  volunteersJoined: number;
  isJoined?: boolean;
  schedule: string;
  description: string;
}

