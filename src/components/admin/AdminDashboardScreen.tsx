import React, { useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Check,
  CheckCircle2,
  Clock,
  Flag,
  MapPin,
  Megaphone,
  Scale,
  ShieldCheck,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useLanguage } from '../../i18n/translations';
import { computeImpactAnalytics } from '../../services/apiContract';
import {
  ActivityItem,
  AiAuditLog,
  AiGovernanceConfig,
  AiHumanReviewItem,
  CivicCampaign,
  CivicIssue,
  CommunityGroup,
  ContentReport,
  DevelopmentProject,
  DirectMessage,
  FraudIdentityReport,
  IssueStatus,
  KnowledgeNode,
  Member,
  MemberRole,
  ModerationAppeal,
  ModerationLog,
  PendingRegistration,
  Post,
  VerificationAppeal,
  VerificationRecord,
} from '../../types';
import {
  getInitials,
  getIssueStatusMeta,
  getMemberRoleLabel,
  toBengaliNumber,
} from '../../utils/formatters';
import { Avatar } from '../ui/MediaElements';
import { AdminAdvancedGovernancePanels } from './AdminAdvancedGovernancePanels';

interface AdminDashboardScreenProps {
  members: Member[];
  posts: Post[];
  issues: CivicIssue[];
  campaigns: CivicCampaign[];
  groups: CommunityGroup[];
  reports: ContentReport[];
  appeals: ModerationAppeal[];
  activities: ActivityItem[];
  messages: DirectMessage[];
  pendingRegistrations: PendingRegistration[];
  moderationLogs: ModerationLog[];
  verificationRecords: VerificationRecord[];
  verificationAppeals: VerificationAppeal[];
  fraudReports: FraudIdentityReport[];
  projects: DevelopmentProject[];
  knowledgeNodes: KnowledgeNode[];
  aiConfig: AiGovernanceConfig;
  aiAuditLogs: AiAuditLog[];
  aiReviewQueue: AiHumanReviewItem[];
  onApproveRegistration: (id: string) => void;
  onRejectRegistration: (id: string) => void;
  onToggleMemberVerification: (memberId: string) => void;
  onToggleMemberSuspension: (memberId: string) => void;
  onUpdateMemberRole: (memberId: string, role: MemberRole) => void;
  onResolveReport: (reportId: string, action: 'dismiss' | 'remove_target') => void;
  onResolveAppeal: (appealId: string, decision: 'reinstated' | 'upheld', response: string) => void;
  onUpdateIssueStatus: (issueId: string, status: IssueStatus) => void;
  onToggleCampaignStatus: (campaignId: string) => void;
  onUpdateVerificationStatus: (recordId: string, status: VerificationRecord['status']) => void;
  onResolveVerificationAppeal: (appealId: string, status: 'approved' | 'rejected') => void;
  onResolveFraudReport: (reportId: string, status: 'resolved' | 'dismissed') => void;
  onVerifyProjectRecord: (projectId: string) => void;
  onUpdateAiConfig: (next: AiGovernanceConfig) => void;
  onReviewAiProposal: (itemId: string, decision: 'approved' | 'rejected') => void;
  onLogAiActivity: (
    feature: 'admin_report',
    inputSummary: string,
    outputSummary: string,
  ) => void;
}

type AdminTab =
  | 'overview'
  | 'members'
  | 'reports_appeals'
  | 'civic_monitor'
  | 'roles_logs'
  | 'trust_projects'
  | 'ai_governance';

const ALL_STATUSES: IssueStatus[] = [
  'reported',
  'under_discussion',
  'solution_proposed',
  'in_progress',
  'resolved',
  'closed',
];

export const AdminDashboardScreen: React.FC<AdminDashboardScreenProps> = ({
  members,
  posts,
  issues,
  campaigns,
  groups,
  reports,
  appeals,
  activities,
  messages,
  pendingRegistrations,
  moderationLogs,
  verificationRecords,
  verificationAppeals,
  fraudReports,
  projects,
  knowledgeNodes,
  aiConfig,
  aiAuditLogs,
  aiReviewQueue,
  onApproveRegistration,
  onRejectRegistration,
  onToggleMemberVerification,
  onToggleMemberSuspension,
  onUpdateMemberRole,
  onResolveReport,
  onResolveAppeal,
  onUpdateIssueStatus,
  onToggleCampaignStatus,
  onUpdateVerificationStatus,
  onResolveVerificationAppeal,
  onResolveFraudReport,
  onVerifyProjectRecord,
  onUpdateAiConfig,
  onReviewAiProposal,
  onLogAiActivity,
}) => {
  const { lang } = useLanguage();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [logFilter, setLogFilter] = useState<'all' | 'approved' | 'rejected' | 'moderation'>('all');
  const [appealResponses, setAppealResponses] = useState<Record<string, string>>({});
  const fmt = (v: number) => (lang === 'bn' ? toBengaliNumber(v) : String(v));

  const analytics = computeImpactAnalytics(
    members,
    issues,
    campaigns,
    groups,
    posts,
    reports,
    appeals,
    messages,
  );

  const memberMap = new Map(members.map((m) => [m.id, m]));

  const filteredLogs = moderationLogs.filter((log) => {
    if (logFilter === 'all') return true;
    if (logFilter === 'approved') return log.actionType === 'approved' || log.actionType === 'reinstated';
    if (logFilter === 'rejected') return log.actionType === 'rejected' || log.actionType === 'suspended';
    return (
      log.actionType === 'post_pinned' ||
      log.actionType === 'post_removed' ||
      log.actionType === 'report_resolved' ||
      log.actionType === 'issue_updated' ||
      log.actionType === 'role_changed'
    );
  });

  const getLogTypeLabel = (type: ModerationLog['actionType']) => {
    switch (type) {
      case 'approved':
        return { label: 'সদস্য অনুমোদন', color: 'text-emerald-700' };
      case 'reinstated':
        return { label: 'পুনর্বহাল', color: 'text-emerald-700' };
      case 'rejected':
        return { label: 'আবেদন প্রত্যাখ্যান', color: 'text-rose-700' };
      case 'suspended':
        return { label: 'সাময়িক স্থগিত', color: 'text-rose-700' };
      case 'post_pinned':
        return { label: 'আলোচনা নির্বাচন', color: 'text-[#0d9488]' };
      case 'post_removed':
        return { label: 'বিষয়বস্তু অপসারণ', color: 'text-amber-700' };
      case 'issue_updated':
        return { label: 'সমস্যা হালনাগাদ', color: 'text-blue-700' };
      case 'report_resolved':
        return { label: 'রিপোর্ট নিষ্পত্তি', color: 'text-[#0d9488]' };
      case 'role_changed':
        return { label: 'ভূমিকা পরিবর্তন', color: 'text-[#0f172a]' };
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-6 space-y-6">
      {/* Page Header & Tab Switcher */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
              {lang === 'bn' ? 'প্রশাসনিক ও সুশাসন ড্যাশবোর্ড' : 'Administration & Governance Dashboard'}
            </h1>
            <p className="text-sm text-slate-600 mt-0.5">
              {lang === 'bn'
                ? 'সদস্য যাচাইকরণ, রিপোর্ট ও আপিল নিষ্পত্তি, নাগরিক সমস্যা তদারকি এবং ভূমিকা-ভিত্তিক নিয়ন্ত্রণ'
                : 'Member verification, report & appeal resolution, issue oversight, and AI governance'}
            </p>
          </div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#0d9488] shrink-0">
            <ShieldCheck className="w-4 h-4" />
            {lang === 'bn' ? 'স্বচ্ছ ও জবাবদিহিমূলক মডারেশন' : 'Transparent Accountable Moderation'}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1 bg-[#f2f4f6] p-1 rounded-xl">
          {[
            { id: 'overview', label: lang === 'bn' ? 'সারসংক্ষেপ ও পরিসংখ্যান' : 'Overview & Stats' },
            {
              id: 'members',
              label:
                lang === 'bn'
                  ? `সদস্য ও অনুমোদন (${fmt(pendingRegistrations.length)})`
                  : `Members & Approvals (${fmt(pendingRegistrations.length)})`,
            },
            {
              id: 'reports_appeals',
              label:
                lang === 'bn'
                  ? `রিপোর্ট ও আপিল (${fmt(analytics.pendingReports + analytics.pendingAppeals)})`
                  : `Reports & Appeals (${fmt(analytics.pendingReports + analytics.pendingAppeals)})`,
            },
            { id: 'civic_monitor', label: lang === 'bn' ? 'সমস্যা ও প্রচারাভিযান তদারকি' : 'Issues & Campaigns' },
            { id: 'trust_projects', label: lang === 'bn' ? 'সনদ যাচাই ও প্রকল্প শাসন' : 'Credentials & Projects' },
            {
              id: 'ai_governance',
              label:
                lang === 'bn'
                  ? `AI শাসন ও পর্যালোচনা (${fmt(aiReviewQueue.filter((q) => q.status === 'pending').length)})`
                  : `AI Governance (${fmt(aiReviewQueue.filter((q) => q.status === 'pending').length)})`,
            },
            { id: 'roles_logs', label: lang === 'bn' ? 'ভূমিকা, অনুমতি ও লগ' : 'Roles & Logs' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as AdminTab)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === tab.id ? 'bg-white text-[#0f172a] shadow-sm' : 'text-slate-600 hover:text-[#0f172a]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: Overview & Platform Analytics */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-5">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-semibold">সক্রিয় ও যাচাইকৃত সদস্য</span>
                <Users className="w-4 h-4 text-[#0d9488]" />
              </div>
              <p className="text-2xl sm:text-3xl font-bold text-[#0f172a] tabular-nums mt-2">
                {toBengaliNumber(analytics.totalMembers)} ({toBengaliNumber(analytics.verifiedMembers)})
              </p>
              <p className="text-xs text-slate-500 mt-1">মোট / যাচাইকৃত</p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-semibold">অপেক্ষমাণ আবেদন</span>
                <Clock className="w-4 h-4 text-amber-600" />
              </div>
              <p className="text-2xl sm:text-3xl font-bold text-[#0f172a] tabular-nums mt-2">
                {toBengaliNumber(pendingRegistrations.length)}
              </p>
              <p className="text-xs text-slate-500 mt-1">সদস্যপদ যাচাইয়ের অপেক্ষায়</p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-semibold">অপেক্ষমাণ রিপোর্ট ও আপিল</span>
                <Flag className="w-4 h-4 text-rose-600" />
              </div>
              <p className="text-2xl sm:text-3xl font-bold text-[#0f172a] tabular-nums mt-2">
                {toBengaliNumber(analytics.pendingReports + analytics.pendingAppeals)}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                রিপোর্ট {toBengaliNumber(analytics.pendingReports)} · আপিল{' '}
                {toBengaliNumber(analytics.pendingAppeals)}
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-semibold">নাগরিক সমস্যা ও উদ্যোগ</span>
                <BarChart3 className="w-4 h-4 text-[#0d9488]" />
              </div>
              <p className="text-2xl sm:text-3xl font-bold text-[#0f172a] tabular-nums mt-2">
                {toBengaliNumber(analytics.totalIssues)} / {toBengaliNumber(analytics.activeCampaigns)}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                সমাধানকৃত: {toBengaliNumber(analytics.resolvedIssues)}টি
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Activity Logs */}
            <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
              <h2 className="text-base font-bold text-[#0f172a]">প্ল্যাটফর্মের সাম্প্রতিক কার্যক্রম</h2>
              <div className="divide-y divide-slate-100">
                {activities.slice(0, 6).map((act) => {
                  const actor = memberMap.get(act.memberId);
                  return (
                    <div key={act.id} className="py-3 flex items-start justify-between gap-3 text-xs sm:text-sm">
                      <div>
                        <span className="font-bold text-[#0f172a]">{actor?.name || 'সদস্য'}: </span>
                        <span className="text-slate-600">{act.summary}</span>
                      </div>
                      <span className="text-xs text-slate-400 shrink-0">{act.timestamp}</span>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* District Activity Summary */}
            <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
              <h2 className="text-base font-bold text-[#0f172a]">জেলাভিত্তিক সক্রিয়তা ও মডারেশন চিত্র</h2>
              <div className="space-y-3">
                {analytics.districtEngagement.map((d) => (
                  <div
                    key={d.district}
                    className="flex items-center justify-between p-3 rounded-xl bg-[#f7f9fb] border border-slate-200 text-xs sm:text-sm"
                  >
                    <span className="font-bold text-[#0f172a]">{d.district}</span>
                    <span className="text-slate-600 tabular-nums">
                      সদস্য {toBengaliNumber(d.members)} · সমস্যা {toBengaliNumber(d.issues)} · উদ্যোগ{' '}
                      {toBengaliNumber(d.campaigns)}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* TAB 2: Pending Approvals & Verified Member Management (Suspend / Reinstate / Verify) */}
      {activeTab === 'members' && (
        <div className="space-y-6">
          <section className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="p-5 sm:p-6 border-b border-slate-200">
              <h2 className="text-base sm:text-lg font-bold text-[#0f172a]">
                অনুমোদনের অপেক্ষায় থাকা আবেদনসমূহ ({toBengaliNumber(pendingRegistrations.length)})
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                নতুন নিবন্ধিত সদস্যদের তথ্য যাচাই করে অনুমোদন বা প্রত্যাখ্যান করুন
              </p>
            </div>

            {pendingRegistrations.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-500">
                বর্তমানে কোনো অপেক্ষমাণ আবেদন নেই।
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {pendingRegistrations.map((applicant) => (
                  <div
                    key={applicant.id}
                    className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                  >
                    <div className="flex items-start gap-4 min-w-0">
                      <Avatar
                        src={applicant.avatar}
                        name={applicant.name}
                        initials={getInitials(applicant.name)}
                        size="md"
                      />
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-x-2">
                          <h3 className="text-base font-bold text-[#0f172a]">{applicant.name}</h3>
                          <span className="text-xs text-slate-500">· {applicant.submittedAt}</span>
                        </div>
                        <p className="text-xs sm:text-sm font-semibold text-[#0d9488]">
                          {applicant.profession} · {applicant.organization}
                        </p>
                        <div className="flex flex-wrap items-center gap-x-3 text-xs text-slate-500">
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5" />
                            {applicant.region}
                          </span>
                          <span>{applicant.mobile}</span>
                          <span>{applicant.email}</span>
                        </div>
                        <p className="text-xs sm:text-sm text-slate-600 pt-1">{applicant.bio}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onRejectRegistration(applicant.id)}
                        className="h-10 px-4 rounded-xl border border-rose-200 bg-white hover:bg-rose-50 text-rose-700 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                        প্রত্যাখ্যান
                      </button>
                      <button
                        type="button"
                        onClick={() => onApproveRegistration(applicant.id)}
                        className="h-10 px-4 rounded-xl bg-[#0d9488] hover:bg-[#0f766e] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Check className="w-4 h-4" />
                        অনুমোদন করুন
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="p-5 sm:p-6 border-b border-slate-200">
              <h2 className="text-base sm:text-lg font-bold text-[#0f172a]">
                নিবন্ধিত ও যাচাইকৃত সদস্য ব্যবস্থাপনা ({toBengaliNumber(members.length)})
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                পরিচয় যাচাইকরণ ব্যাজ প্রদান এবং প্রয়োজনে অ্যাকাউন্ট সাময়িক স্থগিত বা পুনর্বহাল করুন
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#f7f9fb] border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-5">সদস্য</th>
                    <th className="py-3 px-5">পেশা ও জেলা</th>
                    <th className="py-3 px-5">যাচাইকরণ</th>
                    <th className="py-3 px-5">অবস্থা</th>
                    <th className="py-3 px-5 text-right">কার্যক্রম</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {members.map((mem) => (
                    <tr key={mem.id} className="hover:bg-[#f7f9fb]">
                      <td className="py-3.5 px-5 font-semibold text-[#0f172a] whitespace-nowrap">
                        {mem.name}
                      </td>
                      <td className="py-3.5 px-5 text-xs text-slate-600 whitespace-nowrap">
                        {mem.profession} · {mem.region}
                      </td>
                      <td className="py-3.5 px-5 text-xs font-semibold whitespace-nowrap">
                        {mem.verified ? (
                          <span className="text-[#0d9488] inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            যাচাইকৃত
                          </span>
                        ) : (
                          <span className="text-slate-500">সাধারণ</span>
                        )}
                      </td>
                      <td className="py-3.5 px-5 text-xs font-bold whitespace-nowrap">
                        {mem.status === 'suspended' ? (
                          <span className="text-rose-700">সাময়িক স্থগিত</span>
                        ) : (
                          <span className="text-emerald-700">সক্রিয়</span>
                        )}
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap space-x-2">
                        <button
                          type="button"
                          onClick={() => onToggleMemberVerification(mem.id)}
                          className="h-8 px-3 rounded-lg border border-slate-200 bg-white hover:bg-[#f2f4f6] text-xs font-semibold text-[#0f172a] cursor-pointer"
                        >
                          {mem.verified ? 'যাচাই সরান' : 'যাচাইকৃত করুন'}
                        </button>
                        {mem.role !== 'admin' && (
                          <button
                            type="button"
                            onClick={() => onToggleMemberSuspension(mem.id)}
                            className={`h-8 px-3 rounded-lg border text-xs font-semibold cursor-pointer ${
                              mem.status === 'suspended'
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                                : 'border-rose-200 bg-white text-rose-700 hover:bg-rose-50'
                            }`}
                          >
                            {mem.status === 'suspended' ? 'পুনর্বহাল করুন' : 'সাময়িক স্থগিত'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: Reported Content & Appeals */}
      {activeTab === 'reports_appeals' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex items-center gap-2">
              <Flag className="w-4 h-4 text-rose-700" />
              <h2 className="text-base font-bold text-[#0f172a]">
                রিপোর্টকৃত বিষয়বস্তু ({toBengaliNumber(reports.length)})
              </h2>
            </div>

            {reports.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-500">কোনো রিপোর্ট নেই।</div>
            ) : (
              <div className="divide-y divide-slate-100">
                {reports.map((rep) => {
                  const reporter = memberMap.get(rep.reporterId);
                  return (
                    <div key={rep.id} className="p-5 space-y-2.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-rose-700">{rep.reason}</span>
                        <span className="text-slate-500">
                          {rep.status === 'pending'
                            ? 'অপেক্ষমাণ'
                            : rep.status === 'action_taken'
                              ? 'ব্যবস্থা গৃহীত'
                              : 'খারিজ'}
                        </span>
                      </div>
                      <p className="text-sm font-bold text-[#0f172a]">{rep.targetTitle}</p>
                      <p className="text-xs text-slate-600">{rep.details}</p>
                      <p className="text-[11px] text-slate-400">
                        রিপোর্টকারী: {reporter?.name || 'সদস্য'} · {rep.createdAt}
                      </p>
                      {rep.status === 'pending' && (
                        <div className="flex items-center gap-2 pt-2">
                          <button
                            type="button"
                            onClick={() => onResolveReport(rep.id, 'dismiss')}
                            className="h-9 px-3 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-[#f2f4f6] cursor-pointer"
                          >
                            রিপোর্ট খারিজ করুন
                          </button>
                          <button
                            type="button"
                            onClick={() => onResolveReport(rep.id, 'remove_target')}
                            className="h-9 px-3 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold cursor-pointer"
                          >
                            সতর্কতা / ব্যবস্থা নিন
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <section className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex items-center gap-2">
              <Scale className="w-4 h-4 text-[#0d9488]" />
              <h2 className="text-base font-bold text-[#0f172a]">
                মডারেশন আপিল পর্যালোচনা ({toBengaliNumber(appeals.length)})
              </h2>
            </div>

            {appeals.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-500">কোনো আপিল আবেদন নেই।</div>
            ) : (
              <div className="divide-y divide-slate-100">
                {appeals.map((ap) => {
                  const appellant = memberMap.get(ap.appellantId);
                  return (
                    <div key={ap.id} className="p-5 space-y-2.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-[#0f172a]">{ap.subject}</span>
                        <span className="font-semibold text-[#0d9488]">
                          {ap.status === 'pending'
                            ? 'পর্যালোচনাধীন'
                            : ap.status === 'reinstated'
                              ? 'পুনর্বহাল'
                              : 'বহাল'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">{ap.reason}</p>
                      <p className="text-[11px] text-slate-400">
                        আবেদনকারী: {appellant?.name || 'সদস্য'} · {ap.createdAt}
                      </p>

                      {ap.status === 'pending' ? (
                        <div className="space-y-2 pt-2">
                          <input
                            type="text"
                            value={appealResponses[ap.id] || ''}
                            onChange={(e) =>
                              setAppealResponses((prev) => ({ ...prev, [ap.id]: e.target.value }))
                            }
                            placeholder="আপিলকারীর জন্য প্রশাসনিক মন্তব্য লিখুন..."
                            className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-[#f7f9fb] text-xs"
                          />
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                onResolveAppeal(
                                  ap.id,
                                  'reinstated',
                                  appealResponses[ap.id] || 'তথ্য যাচাই শেষে পুনর্বহাল করা হয়েছে।',
                                )
                              }
                              className="h-9 px-3 rounded-xl bg-[#0d9488] text-white text-xs font-semibold cursor-pointer"
                            >
                              পুনর্বহাল করুন
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onResolveAppeal(
                                  ap.id,
                                  'upheld',
                                  appealResponses[ap.id] || 'কমিউনিটি নীতিমালার কারণে পূর্বের সিদ্ধান্ত বহাল রাখা হলো।',
                                )
                              }
                              className="h-9 px-3 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
                            >
                              সিদ্ধান্ত বহাল রাখুন
                            </button>
                          </div>
                        </div>
                      ) : (
                        ap.adminResponse && (
                          <p className="text-xs font-medium text-[#0d9488]">
                            সিদ্ধান্ত: {ap.adminResponse}
                          </p>
                        )
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 4: Civic Issue & Campaign Monitoring */}
      {activeTab === 'civic_monitor' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[#0d9488]" />
              <h2 className="text-base font-bold text-[#0f172a]">নাগরিক সমস্যা তদারকি</h2>
            </div>
            <div className="divide-y divide-slate-100">
              {issues.map((iss) => (
                <div key={iss.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#0f172a] truncate">{iss.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {iss.scope} · {iss.district} · সমর্থন {toBengaliNumber(iss.supportCount)} · সমাধান{' '}
                      {toBengaliNumber(iss.solutions.length)}
                    </p>
                  </div>
                  <select
                    aria-label={`${iss.title} এর অবস্থা`}
                    value={iss.status}
                    onChange={(e) => onUpdateIssueStatus(iss.id, e.target.value as IssueStatus)}
                    className="h-9 px-3 rounded-xl border border-slate-200 bg-[#f7f9fb] text-xs font-semibold shrink-0"
                  >
                    {ALL_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {getIssueStatusMeta(st).label}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-[#0d9488]" />
              <h2 className="text-base font-bold text-[#0f172a]">প্রচারাভিযান ও জরিপ তদারকি</h2>
            </div>
            <div className="divide-y divide-slate-100">
              {campaigns.map((camp) => (
                <div key={camp.id} className="p-4 sm:p-5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#0f172a] truncate">{camp.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                      অংশগ্রহণ: {toBengaliNumber(camp.participantsCount)} / {toBengaliNumber(camp.targetParticipants)} ·{' '}
                      {camp.status === 'active' ? 'চলমান' : 'সম্পন্ন'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleCampaignStatus(camp.id)}
                    className="h-9 px-3 rounded-xl border border-slate-200 bg-white hover:bg-[#f2f4f6] text-xs font-semibold text-[#0f172a] shrink-0 cursor-pointer"
                  >
                    {camp.status === 'active' ? 'সম্পন্ন চিহ্নিত করুন' : 'পুনরায় চালু করুন'}
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 5: Role & Moderator Management + Complete Audit Logs */}
      {activeTab === 'roles_logs' && (
        <div className="space-y-6">
          <section className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="p-5 sm:p-6 border-b border-slate-200">
              <h2 className="text-base sm:text-lg font-bold text-[#0f172a]">
                মডারেটর, ভূমিকা ও অনুমতি ব্যবস্থাপনা (RBAC)
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                দলনিরপেক্ষ সুশাসনের জন্য সদস্যদের কার্যকরী ভূমিকা ও দায়িত্ব নির্ধারণ করুন
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#f7f9fb] border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-5">সদস্য</th>
                    <th className="py-3 px-5">বর্তমান ভূমিকা</th>
                    <th className="py-3 px-5">অনুমতি পরিধি</th>
                    <th className="py-3 px-5 text-right">ভূমিকা নির্ধারণ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {members.map((mem) => (
                    <tr key={mem.id} className="hover:bg-[#f7f9fb]">
                      <td className="py-3.5 px-5 font-semibold text-[#0f172a] whitespace-nowrap">
                        {mem.name}
                      </td>
                      <td className="py-3.5 px-5 text-xs font-bold text-[#0d9488] whitespace-nowrap">
                        {getMemberRoleLabel(mem.role)}
                      </td>
                      <td className="py-3.5 px-5 text-xs text-slate-600">
                        {mem.role === 'admin' && 'সম্পূর্ণ সুশাসন, অনুমোদন, ভূমিকা ও লগ নিয়ন্ত্রণ'}
                        {mem.role === 'moderator' && 'রিপোর্ট পর্যালোচনা, পোস্ট মডারেশন ও গ্রুপ তদারকি'}
                        {mem.role === 'issue_steward' && 'নাগরিক সমস্যার ৬-ধাপ অবস্থা হালনাগাদ ও সমাধান সমন্বয়'}
                        {mem.role === 'member' && 'পোস্ট, সমস্যা প্রতিবেদন, সমাধান ও আলোচনা অংশগ্রহণ'}
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <select
                          aria-label={`${mem.name} এর ভূমিকা`}
                          value={mem.role}
                          onChange={(e) => onUpdateMemberRole(mem.id, e.target.value as MemberRole)}
                          className="h-9 px-3 rounded-lg border border-slate-200 bg-[#f7f9fb] text-xs font-semibold"
                        >
                          <option value="member">সদস্য</option>
                          <option value="issue_steward">সমস্যা তত্ত্বাবধায়ক</option>
                          <option value="moderator">মডারেটর</option>
                          <option value="admin">প্রধান প্রশাসক</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="p-5 sm:p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-[#0f172a]">মডারেশন ও কার্যক্রমের অডিট লগ</h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  সাম্প্রতিক সকল প্রশাসনিক পদক্ষেপের পূর্ণাঙ্গ বিবরণ
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1 bg-[#f2f4f6] p-1 rounded-xl">
                {[
                  { id: 'all', label: 'সকল লগ' },
                  { id: 'approved', label: 'অনুমোদন ও পুনর্বহাল' },
                  { id: 'rejected', label: 'প্রত্যাখ্যান ও স্থগিত' },
                  { id: 'moderation', label: 'মডারেশন ও ভূমিকা' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setLogFilter(tab.id as typeof logFilter)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      logFilter === tab.id
                        ? 'bg-white text-[#0f172a] shadow-sm'
                        : 'text-slate-600 hover:text-[#0f172a]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#f7f9fb] border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-5 whitespace-nowrap">কার্যক্রম</th>
                    <th className="py-3 px-5 whitespace-nowrap">সদস্য / বিষয়</th>
                    <th className="py-3 px-5">মন্তব্য</th>
                    <th className="py-3 px-5 whitespace-nowrap">প্রশাসক</th>
                    <th className="py-3 px-5 text-right whitespace-nowrap">সময়</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filteredLogs.map((log) => {
                    const statusMeta = getLogTypeLabel(log.actionType);
                    return (
                      <tr key={log.id} className="hover:bg-[#f7f9fb] transition-colors">
                        <td className={`py-3.5 px-5 text-xs font-bold whitespace-nowrap ${statusMeta.color}`}>
                          {statusMeta.label}
                        </td>
                        <td className="py-3.5 px-5 font-semibold text-[#0f172a] whitespace-nowrap">
                          {log.targetName}
                        </td>
                        <td className="py-3.5 px-5 text-xs sm:text-sm text-slate-600 min-w-[240px]">
                          {log.note}
                        </td>
                        <td className="py-3.5 px-5 text-xs text-slate-600 whitespace-nowrap">
                          {log.moderatorName}
                        </td>
                        <td className="py-3.5 px-5 text-xs text-slate-500 text-right tabular-nums whitespace-nowrap">
                          {log.timestamp}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {(activeTab === 'trust_projects' || activeTab === 'ai_governance') && (
        <AdminAdvancedGovernancePanels
          mode={activeTab}
          verificationRecords={verificationRecords}
          verificationAppeals={verificationAppeals}
          fraudReports={fraudReports}
          projects={projects}
          knowledgeNodes={knowledgeNodes}
          aiConfig={aiConfig}
          aiAuditLogs={aiAuditLogs}
          aiReviewQueue={aiReviewQueue}
          analyticsSnapshot={analytics}
          onUpdateVerificationStatus={onUpdateVerificationStatus}
          onResolveVerificationAppeal={onResolveVerificationAppeal}
          onResolveFraudReport={onResolveFraudReport}
          onVerifyProjectRecord={onVerifyProjectRecord}
          onUpdateAiConfig={onUpdateAiConfig}
          onReviewAiProposal={onReviewAiProposal}
          onLogAiActivity={onLogAiActivity}
        />
      )}
    </div>
  );
};
