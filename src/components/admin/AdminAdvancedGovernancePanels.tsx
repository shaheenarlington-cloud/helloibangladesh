import React, { useState } from 'react';
import {
  AlertCircle,
  Bot,
  Building2,
  Check,
  FileText,
  Loader2,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { requestAiAdminReport } from '../../services/apiContract';
import {
  AiAuditLog,
  AiGovernanceConfig,
  AiHumanReviewItem,
  DevelopmentProject,
  FraudIdentityReport,
  KnowledgeNode,
  VerificationAppeal,
  VerificationRecord,
} from '../../types';
import { toBengaliNumber } from '../../utils/formatters';

interface AdminAdvancedGovernancePanelsProps {
  mode: 'trust_projects' | 'ai_governance';
  verificationRecords: VerificationRecord[];
  verificationAppeals: VerificationAppeal[];
  fraudReports: FraudIdentityReport[];
  projects: DevelopmentProject[];
  knowledgeNodes: KnowledgeNode[];
  aiConfig: AiGovernanceConfig;
  aiAuditLogs: AiAuditLog[];
  aiReviewQueue: AiHumanReviewItem[];
  analyticsSnapshot: unknown;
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

export const AdminAdvancedGovernancePanels: React.FC<AdminAdvancedGovernancePanelsProps> = ({
  mode,
  verificationRecords,
  verificationAppeals,
  fraudReports,
  projects,
  knowledgeNodes,
  aiConfig,
  aiAuditLogs,
  aiReviewQueue,
  analyticsSnapshot,
  onUpdateVerificationStatus,
  onResolveVerificationAppeal,
  onResolveFraudReport,
  onVerifyProjectRecord,
  onUpdateAiConfig,
  onReviewAiProposal,
  onLogAiActivity,
}) => {
  const [execReport, setExecReport] = useState('');
  const [reportLoading, setReportLoading] = useState(false);
  const [reportError, setReportError] = useState('');

  const handleGenerateExecutiveReport = async () => {
    setReportError('');
    setReportLoading(true);
    try {
      const res = await requestAiAdminReport({
        snapshot: analyticsSnapshot,
        language: 'bn',
      });
      setExecReport(res.report);
      onLogAiActivity(
        'admin_report',
        'প্রশাসনিক সার্বিক কার্যক্রম ও নাগরিক প্রভাব প্রতিবেদন',
        res.report.slice(0, 120),
      );
    } catch (err) {
      setReportError(err instanceof Error ? err.message : 'প্রতিবেদন তৈরি ব্যর্থ হয়েছে।');
    } finally {
      setReportLoading(false);
    }
  };

  if (mode === 'trust_projects') {
    return (
      <div className="space-y-6">
        {/* Verification Records & Appeals */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
            <h2 className="text-base font-bold text-[#0f172a] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#0d9488]" />
              সনদ, পরিচয় ও সংগঠন যাচাই ব্যবস্থাপনা ({toBengaliNumber(verificationRecords.length)})
            </h2>
            <div className="space-y-3">
              {verificationRecords.map((rec) => (
                <div key={rec.id} className="p-3.5 rounded-xl bg-[#f7f9fb] border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div>
                    <p className="font-bold text-[#0f172a]">
                      {rec.credentialTitle} (স্তর {toBengaliNumber(rec.level)})
                    </p>
                    <p className="text-slate-600 mt-0.5">
                      {rec.issuingAuthority} · <span className="font-mono">{rec.maskedDocumentRef}</span>
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">বর্তমান অবস্থা: {rec.status}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {rec.status !== 'verified' && (
                      <button
                        type="button"
                        onClick={() => onUpdateVerificationStatus(rec.id, 'verified')}
                        className="h-8 px-3 rounded-lg bg-[#0d9488] text-white font-semibold cursor-pointer"
                      >
                        অনুমোদন
                      </button>
                    )}
                    {rec.status !== 'rejected' && (
                      <button
                        type="button"
                        onClick={() => onUpdateVerificationStatus(rec.id, 'rejected')}
                        className="h-8 px-3 rounded-lg border border-rose-200 text-rose-700 bg-white font-semibold cursor-pointer"
                      >
                        প্রত্যাখ্যান
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="lg:col-span-5 space-y-5">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
              <h3 className="text-sm font-bold text-[#0f172a]">
                যাচাইকরণ আপিল ({toBengaliNumber(verificationAppeals.length)})
              </h3>
              {verificationAppeals.map((ap) => (
                <div key={ap.id} className="p-3 rounded-xl bg-[#f7f9fb] border border-slate-200 text-xs space-y-2">
                  <p className="font-semibold text-[#0f172a]">{ap.reason}</p>
                  <p className="text-[11px] text-slate-500">অবস্থা: {ap.status}</p>
                  {ap.status === 'pending' && (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => onResolveVerificationAppeal(ap.id, 'approved')}
                        className="h-7 px-3 rounded-lg bg-[#0d9488] text-white font-semibold cursor-pointer"
                      >
                        আপিল গ্রহণ
                      </button>
                      <button
                        type="button"
                        onClick={() => onResolveVerificationAppeal(ap.id, 'rejected')}
                        className="h-7 px-3 rounded-lg border border-slate-200 bg-white text-slate-700 font-semibold cursor-pointer"
                      >
                        বাতিল
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
              <h3 className="text-sm font-bold text-[#0f172a]">
                ভুয়া পরিচয় তদন্ত ({toBengaliNumber(fraudReports.length)})
              </h3>
              {fraudReports.map((fr) => (
                <div key={fr.id} className="p-3 rounded-xl bg-rose-50/40 border border-rose-200 text-xs space-y-2">
                  <p className="font-bold text-[#0f172a]">{fr.reason}</p>
                  <p className="text-slate-600">{fr.evidenceSummary}</p>
                  {fr.status !== 'resolved' && fr.status !== 'dismissed' && (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => onResolveFraudReport(fr.id, 'resolved')}
                        className="h-7 px-3 rounded-lg bg-rose-700 text-white font-semibold cursor-pointer"
                      >
                        সংশোধন নিশ্চিত
                      </button>
                      <button
                        type="button"
                        onClick={() => onResolveFraudReport(fr.id, 'dismissed')}
                        className="h-7 px-3 rounded-lg border border-slate-200 bg-white text-slate-700 font-semibold cursor-pointer"
                      >
                        খারিজ
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Development Projects & Knowledge Graph Governance */}
        <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#0f172a] flex items-center gap-2">
              <Building2 className="w-4 h-4 text-[#0d9488]" />
              উন্নয়ন প্রকল্প নথি যাচাই ও জ্ঞান গ্রাফ তদারকি
            </h2>
            <span className="text-xs text-slate-500 tabular-nums">
              জ্ঞান গ্রাফ নোড: {toBengaliNumber(knowledgeNodes.length)} টি
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {projects.map((p) => (
              <div key={p.id} className="p-4 rounded-xl bg-[#f7f9fb] border border-slate-200 text-xs space-y-2">
                <p className="font-bold text-[#0f172a]">{p.title}</p>
                <p className="text-slate-500">{p.sourceReference}</p>
                <div className="flex items-center justify-between pt-1">
                  <span className={p.adminVerified ? 'text-emerald-700 font-bold' : 'text-amber-700 font-bold'}>
                    {p.adminVerified ? 'নথি যাচাইকৃত' : 'যাচাই অপেক্ষমাণ'}
                  </span>
                  {!p.adminVerified && (
                    <button
                      type="button"
                      onClick={() => onVerifyProjectRecord(p.id)}
                      className="h-7 px-2.5 rounded-lg bg-[#0d9488] text-white font-semibold cursor-pointer"
                    >
                      যাচাই করুন
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  // AI Governance, Human Review Queue, Config, Audit Logs & Executive Report
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* AI Governance Configuration */}
        <section className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
          <h2 className="text-base font-bold text-[#0f172a] flex items-center gap-2">
            <Bot className="w-4 h-4 text-[#0d9488]" />
            AI ফিচার শাসন ও অ্যাক্সেস নিয়ন্ত্রণ
          </h2>

          <div className="space-y-2.5 text-xs">
            {[
              { key: 'assistantEnabled', label: 'দ্বিভাষিক নাগরিক AI সহায়ক সক্রিয়' },
              { key: 'issueTriageEnabled', label: 'নাগরিক সমস্যা শ্রেণিবিন্যাস ও ডুপ্লিকেট শনাক্তকরণ' },
              { key: 'insightsEnabled', label: 'জাতীয় ইন্টেলিজেন্স প্রবণতা বিশ্লেষণ' },
              { key: 'expertMatchingEnabled', label: 'সম্মতি-ভিত্তিক বিশেষজ্ঞ ম্যাচিং' },
              { key: 'adminReportAssistantEnabled', label: 'প্রশাসনিক প্রতিবেদন সহায়ক' },
              { key: 'requireHumanApprovalForAdminActions', label: 'সংবেদনশীল সিদ্ধান্তে মানব অনুমোদন বাধ্যতামূলক' },
            ].map((item) => {
              const k = item.key as keyof Omit<AiGovernanceConfig, 'accessScope'>;
              return (
                <label
                  key={item.key}
                  className="flex items-center justify-between p-3 rounded-xl bg-[#f7f9fb] border border-slate-200 cursor-pointer"
                >
                  <span className="font-semibold text-[#0f172a]">{item.label}</span>
                  <input
                    type="checkbox"
                    checked={aiConfig[k]}
                    onChange={(e) =>
                      onUpdateAiConfig({
                        ...aiConfig,
                        [k]: e.target.checked,
                      })
                    }
                    className="accent-[#0d9488]"
                  />
                </label>
              );
            })}

            <div className="pt-2">
              <label className="block font-bold text-[#0f172a] mb-1">AI ব্যবহারের অনুমতি সীমা</label>
              <select
                value={aiConfig.accessScope}
                onChange={(e) =>
                  onUpdateAiConfig({
                    ...aiConfig,
                    accessScope: e.target.value as AiGovernanceConfig['accessScope'],
                  })
                }
                className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-[#f7f9fb] font-semibold"
              >
                <option value="all_approved_members">সকল অনুমোদিত সদস্য</option>
                <option value="verified_only">শুধুমাত্র যাচাইকৃত সদস্য</option>
                <option value="admins_and_stewards">কেবল প্রশাসক ও তত্ত্বাবধায়ক</option>
              </select>
            </div>
          </div>
        </section>

        {/* Human Review Queue for AI-Suggested Actions */}
        <section className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#0f172a]">
                AI প্রস্তাবিত পদক্ষেপ — মানব পর্যালোচনা সারি
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                AI কোনো প্রশাসনিক পদক্ষেপ স্বয়ংক্রিয়ভাবে কার্যকর করে না; এখান থেকে অনুমোদন বা প্রত্যাখ্যান করুন।
              </p>
            </div>
            <span className="text-xs font-bold text-[#0d9488] tabular-nums">
              অপেক্ষমাণ: {toBengaliNumber(aiReviewQueue.filter((i) => i.status === 'pending').length)}
            </span>
          </div>

          <div className="space-y-3">
            {aiReviewQueue.map((item) => (
              <div key={item.id} className="p-4 rounded-xl bg-[#f7f9fb] border border-slate-200 text-xs space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#0f172a]">{item.title}</span>
                  <span
                    className={`font-bold ${
                      item.status === 'pending'
                        ? 'text-amber-700'
                        : item.status === 'approved'
                          ? 'text-emerald-700'
                          : 'text-rose-700'
                    }`}
                  >
                    {item.status === 'pending'
                      ? 'মানব অনুমোদনের অপেক্ষায়'
                      : item.status === 'approved'
                        ? 'অনুমোদিত'
                        : 'প্রত্যাখ্যাত'}
                  </span>
                </div>
                <p className="text-slate-700">{item.proposedAction}</p>
                <p className="text-slate-500">{item.rationale}</p>
                {item.status === 'pending' && (
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onReviewAiProposal(item.id, 'approved')}
                      className="h-8 px-3 rounded-lg bg-[#0d9488] hover:bg-teal-700 text-white font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      মানব অনুমোদন দিন
                    </button>
                    <button
                      type="button"
                      onClick={() => onReviewAiProposal(item.id, 'rejected')}
                      className="h-8 px-3 rounded-lg border border-slate-200 bg-white text-slate-700 font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      বাতিল করুন
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Executive AI Report Generator */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#0f172a] flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#0d9488]" />
              স্বয়ংক্রিয় প্রশাসনিক সারসংক্ষেপ প্রতিবেদন তৈরি
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              বর্তমান প্ল্যাটফর্মের সামষ্টিক তথ্য থেকে একটি নিরপেক্ষ পর্যালোচনা খসড়া তৈরি করে।
            </p>
          </div>
          <button
            type="button"
            disabled={!aiConfig.adminReportAssistantEnabled || reportLoading}
            onClick={handleGenerateExecutiveReport}
            className="h-10 px-4 rounded-xl bg-[#0f172a] hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer shrink-0"
          >
            {reportLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 text-[#5eead4]" />}
            প্রশাসনিক প্রতিবেদন খসড়া তৈরি করুন
          </button>
        </div>

        {reportError && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{reportError}</span>
          </div>
        )}

        {execReport && (
          <div className="p-4 rounded-2xl bg-[#f7f9fb] border border-slate-200 text-xs sm:text-sm text-[#0f172a] leading-relaxed whitespace-pre-line">
            {execReport}
          </div>
        )}
      </section>

      {/* AI Activity Audit Log */}
      <section className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="p-5 border-b border-slate-200">
          <h2 className="text-base font-bold text-[#0f172a]">AI কার্যক্রম অডিট লগ</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#f7f9fb] border-b border-slate-200 text-slate-600">
                <th className="py-3 px-4">বৈশিষ্ট্য</th>
                <th className="py-3 px-4">ব্যবহারকারী</th>
                <th className="py-3 px-4">অনুরোধের সারসংক্ষেপ</th>
                <th className="py-3 px-4">অনুমোদন অবস্থা</th>
                <th className="py-3 px-4 text-right">সময়</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {aiAuditLogs.map((log) => (
                <tr key={log.id} className="hover:bg-[#f7f9fb]">
                  <td className="py-3 px-4 font-bold text-[#0d9488]">{log.feature}</td>
                  <td className="py-3 px-4 font-semibold text-[#0f172a]">{log.userName}</td>
                  <td className="py-3 px-4 text-slate-600">{log.inputSummary}</td>
                  <td className="py-3 px-4 text-slate-700">{log.humanApprovalStatus}</td>
                  <td className="py-3 px-4 text-right text-slate-500">{log.timestamp}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
