import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BellRing,
  Bot,
  CheckCircle2,
  Compass,
  FileText,
  Languages,
  Loader2,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useLanguage } from '../../i18n/translations';
import {
  AssistantApiResponse,
  checkAiHealth,
  IssueTriageResponse,
  requestAiAssistant,
  requestAiIssueTriage,
  requestAiSummarizeOrTranslate,
} from '../../services/apiContract';
import {
  AiAuditLog,
  AiGovernanceConfig,
  AiHumanReviewItem,
  AppScreen,
  CareerOpportunity,
  CivicCampaign,
  CivicIssue,
  CommunityGroup,
  Member,
  ScholarshipItem,
} from '../../types';
import { toBengaliNumber } from '../../utils/formatters';

interface AiAssistantScreenProps {
  currentUser: Member;
  issues: CivicIssue[];
  members: Member[];
  groups: CommunityGroup[];
  campaigns: CivicCampaign[];
  careers: CareerOpportunity[];
  scholarships: ScholarshipItem[];
  aiConfig: AiGovernanceConfig;
  aiAuditLogs: AiAuditLog[];
  aiReviewQueue: AiHumanReviewItem[];
  onNavigate: (screen: AppScreen, targetId?: string) => void;
  onUseTriagedIssue: (triage: IssueTriageResponse, originalDescription: string) => void;
  onLogAiActivity: (
    feature: AiAuditLog['feature'],
    inputSummary: string,
    outputSummary: string,
    humanApprovalStatus?: AiAuditLog['humanApprovalStatus'],
  ) => void;
  onQueueHumanReview: (title: string, proposedAction: string, rationale: string) => void;
}

const VALID_SCREENS: AppScreen[] = [
  'feed',
  'create_post',
  'civic_issues',
  'citizen_services',
  'groups',
  'campaigns',
  'directory',
  'messages',
  'business_career',
  'education_research',
  'social_services',
  'knowledge_graph',
  'intelligence',
  'trust_identity',
  'development_projects',
  'analytics',
  'guidelines',
  'admin',
];

export const AiAssistantScreen: React.FC<AiAssistantScreenProps> = ({
  currentUser,
  issues,
  members,
  groups,
  campaigns,
  careers,
  scholarships,
  aiConfig,
  aiAuditLogs,
  aiReviewQueue,
  onNavigate,
  onUseTriagedIssue,
  onLogAiActivity,
  onQueueHumanReview,
}) => {
  const { lang } = useLanguage();
  const [activeTab, setActiveTab] = useState<'assistant' | 'triage' | 'translate' | 'discover'>('assistant');
  const [aiConfigured, setAiConfigured] = useState<boolean | null>(null);

  // Assistant chat state
  const [query, setQuery] = useState('');
  const [chatHistory, setChatHistory] = useState<
    Array<{ role: 'user' | 'assistant'; text: string; meta?: AssistantApiResponse }>
  >([]);
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState('');

  // Triage state
  const [draftIssueText, setDraftIssueText] = useState('');
  const [triageResult, setTriageResult] = useState<IssueTriageResponse | null>(null);
  const [triageLoading, setTriageLoading] = useState(false);
  const [triageError, setTriageError] = useState('');

  // Summarize & Translate state
  const [sourceText, setSourceText] = useState('');
  const [transformMode, setTransformMode] = useState<'summarize' | 'translate' | 'simplify'>('summarize');
  const [targetLang, setTargetLang] = useState<'bn' | 'en'>('bn');
  const [transformOutput, setTransformOutput] = useState('');
  const [transformLoading, setTransformLoading] = useState(false);
  const [transformError, setTransformError] = useState('');

  // Discovery search
  const [discoverQuery, setDiscoverQuery] = useState('');

  useEffect(() => {
    checkAiHealth()
      .then((res) => setAiConfigured(res.aiConfigured))
      .catch(() => setAiConfigured(false));
  }, []);

  const fmt = (v: number | string) => (lang === 'bn' ? toBengaliNumber(v) : String(v));

  const isUserAllowed =
    aiConfig.accessScope === 'all_approved_members' ||
    (aiConfig.accessScope === 'verified_only' && currentUser.verified) ||
    (aiConfig.accessScope === 'admins_and_stewards' &&
      (currentUser.role === 'admin' || currentUser.role === 'issue_steward' || currentUser.role === 'moderator'));

  const handleSendAssistant = async (e: React.FormEvent, presetQuery?: string) => {
    e.preventDefault();
    const prompt = (presetQuery ?? query).trim();
    if (!prompt) return;
    setChatError('');
    setChatHistory((prev) => [...prev, { role: 'user', text: prompt }]);
    if (!presetQuery) setQuery('');
    setChatLoading(true);

    try {
      const contextSummary = [
        `Active Civic Issues (${issues.length}): ${issues.slice(0, 4).map((i) => `${i.title} [${i.district}]`).join('; ')}`,
        `Groups (${groups.length}): ${groups.slice(0, 4).map((g) => g.name).join('; ')}`,
        `Campaigns (${campaigns.length}): ${campaigns.slice(0, 3).map((c) => c.title).join('; ')}`,
        `Available Modules: citizen_services, civic_issues, development_projects, knowledge_graph, intelligence, trust_identity, business_career, education_research, social_services, directory, groups`,
      ].join('\n');

      const res = await requestAiAssistant({
        query: prompt,
        language: lang,
        contextSummary,
        userRole: currentUser.role,
      });

      setChatHistory((prev) => [...prev, { role: 'assistant', text: res.answer, meta: res }]);
      onLogAiActivity(
        'assistant',
        prompt.slice(0, 100),
        res.answer.slice(0, 120),
        res.suggestedAction?.requiresHumanApproval ? 'pending_review' : 'advisory_only',
      );
      if (res.suggestedAction?.requiresHumanApproval && res.suggestedAction.title) {
        onQueueHumanReview(
          'AI সহায়ক প্রশাসনিক প্রস্তাবনা',
          res.suggestedAction.title,
          `ব্যবহারকারীর প্রশ্ন: ${prompt.slice(0, 80)}`,
        );
      }
    } catch (err) {
      setChatError(err instanceof Error ? err.message : 'AI সহায়কের সাথে সংযোগ ব্যর্থ হয়েছে।');
    } finally {
      setChatLoading(false);
    }
  };

  const handleRunTriage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftIssueText.trim()) return;
    setTriageError('');
    setTriageLoading(true);
    try {
      const res = await requestAiIssueTriage({
        draftText: draftIssueText.trim(),
        existingIssues: issues.map((i) => ({
          title: i.title,
          district: i.district,
          category: i.category,
        })),
        language: lang,
      });
      setTriageResult(res);
      onLogAiActivity(
        'triage',
        draftIssueText.trim().slice(0, 100),
        `${res.category} (${res.scope})`,
      );
    } catch (err) {
      setTriageError(err instanceof Error ? err.message : 'সমস্যা শ্রেণিবিন্যাস ব্যর্থ হয়েছে।');
    } finally {
      setTriageLoading(false);
    }
  };

  const handleRunTransform = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sourceText.trim()) return;
    setTransformError('');
    setTransformLoading(true);
    try {
      const res = await requestAiSummarizeOrTranslate({
        text: sourceText.trim(),
        mode: transformMode,
        targetLanguage: targetLang,
      });
      setTransformOutput(res.result);
      onLogAiActivity(
        'summarize',
        `${transformMode}: ${sourceText.trim().slice(0, 80)}`,
        res.result.slice(0, 120),
      );
    } catch (err) {
      setTransformError(err instanceof Error ? err.message : 'প্রক্রিয়াকরণ ব্যর্থ হয়েছে।');
    } finally {
      setTransformLoading(false);
    }
  };

  const dq = discoverQuery.trim().toLowerCase();
  const matchedExperts = members
    .filter(
      (m) =>
        m.status === 'approved' &&
        (!dq ||
          m.name.toLowerCase().includes(dq) ||
          m.profession.toLowerCase().includes(dq) ||
          m.skills.some((s) => s.toLowerCase().includes(dq))),
    )
    .slice(0, 3);
  const matchedCareers = careers
    .filter(
      (c) =>
        !dq ||
        c.title.toLowerCase().includes(dq) ||
        c.skillsRequired.some((s) => s.toLowerCase().includes(dq)),
    )
    .slice(0, 3);
  const matchedScholarships = scholarships
    .filter((s) => !dq || s.title.toLowerCase().includes(dq) || s.field.toLowerCase().includes(dq))
    .slice(0, 3);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Header + Governance Guardrail Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#0f172a] flex items-center gap-2">
              <Bot className="w-6 h-6 text-[#0d9488]" />
              {lang === 'bn'
                ? 'AI-চালিত জাতীয় নাগরিক সহায়ক ও কর্মপ্রবাহ বুদ্ধিমত্তা'
                : 'AI-Powered National Civic Assistant & Workflow Intelligence'}
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              {lang === 'bn'
                ? 'বাংলা ও ইংরেজি সহায়তা, নাগরিক সমস্যা শ্রেণিবিন্যাস, ডুপ্লিকেট শনাক্তকরণ, অনুবাদ ও প্রাসঙ্গিক সুযোগ অনুসন্ধান।'
                : 'Bilingual assistance, smart civic issue triage, duplicate detection, translation, and source-linked guidance.'}
            </p>
          </div>
          <div className="text-xs font-semibold text-slate-600 shrink-0">
            {aiConfigured === false ? (
              <span className="text-amber-700">AI কী (GEMINI_API_KEY) সার্ভার সেটিংসে যুক্ত নেই</span>
            ) : aiConfigured === true ? (
              <span className="text-emerald-700 inline-flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" />
                সার্ভার-সাইড AI সংযোগ সক্রিয়
              </span>
            ) : null}
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-[#f7f9fb] border border-slate-200 flex items-start gap-2.5 text-xs text-slate-700">
          <ShieldCheck className="w-4 h-4 text-[#0d9488] shrink-0 mt-0.5" />
          <span>
            AI শাসন ও নিরাপত্তা নীতি: এই সহায়ক সর্বদা নিরপেক্ষ ও পরামর্শমূলক ভূমিকা পালন করে, কখনোই ব্যক্তিগত গোপন নথি উন্মুক্ত করে না এবং প্রশাসনিক বা মডারেশন সংক্রান্ত কোনো সংবেদনশীল পদক্ষেপ মানব প্রশাসকের চূড়ান্ত অনুমোদন ছাড়া কার্যকর হয় না।
          </span>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-1 bg-[#f2f4f6] p-1 rounded-xl">
          {[
            { id: 'assistant', label: lang === 'bn' ? 'দ্বিভাষিক নাগরিক সহায়ক' : 'Civic Assistant' },
            { id: 'triage', label: lang === 'bn' ? 'সমস্যা শ্রেণিবিন্যাস ও ডুপ্লিকেট যাচাই' : 'Issue Triage & Duplicates' },
            { id: 'translate', label: lang === 'bn' ? 'সারসংক্ষেপ ও বাংলা↔ইংরেজি অনুবাদ' : 'Summarize & Translate' },
            { id: 'discover', label: lang === 'bn' ? 'বিশেষজ্ঞ, চাকরি ও বৃত্তি অনুসন্ধান' : 'Smart Discovery' },
          ].map((tItem) => (
            <button
              key={tItem.id}
              type="button"
              onClick={() => setActiveTab(tItem.id as typeof activeTab)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === tItem.id ? 'bg-white text-[#0f172a] shadow-sm' : 'text-slate-600 hover:text-[#0f172a]'
              }`}
            >
              {tItem.label}
            </button>
          ))}
        </div>
      </div>

      {!isUserAllowed && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 text-xs text-amber-900">
          বর্তমান প্রশাসনিক AI অ্যাক্সেস নীতিমালা ({aiConfig.accessScope}) অনুযায়ী আপনার অ্যাকাউন্টের জন্য AI ফিচার সীমিত রয়েছে।
        </div>
      )}

      {/* TAB 1: Bilingual Assistant */}
      {activeTab === 'assistant' && isUserAllowed && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap gap-2">
              {[
                'ঢাকায় জলাবদ্ধতা সমস্যা কীভাবে প্রতিবেদন করব?',
                'উন্নয়ন প্রকল্পের বাজেট ও অগ্রগতি কোথায় দেখব?',
                'বৃত্তি ও গবেষণা সহযোগিতার সুযোগ খুঁজতে সাহায্য করুন',
              ].map((sample) => (
                <button
                  key={sample}
                  type="button"
                  disabled={!aiConfig.assistantEnabled || chatLoading}
                  onClick={(e) => handleSendAssistant(e, sample)}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 bg-[#f7f9fb] hover:bg-[#f2f4f6] text-xs font-medium text-[#0f172a] cursor-pointer"
                >
                  {sample}
                </button>
              ))}
            </div>

            <div className="min-h-[260px] max-h-[420px] overflow-y-auto space-y-3 bg-[#f7f9fb] rounded-2xl border border-slate-200 p-4">
              {chatHistory.length === 0 ? (
                <div className="h-52 flex flex-col items-center justify-center text-center text-xs text-slate-500 space-y-2">
                  <Sparkles className="w-6 h-6 text-[#0d9488]" />
                  <p className="font-semibold text-[#0f172a]">
                    বাংলা বা ইংরেজিতে যেকোনো নাগরিক সেবা, প্রকল্প বা প্ল্যাটফর্ম প্রশ্ন জিজ্ঞাসা করুন।
                  </p>
                  <p>উত্তরসমূহ প্রাসঙ্গিক মডিউলের লিংক ও তথ্যসূত্রসহ প্রদর্শিত হবে।</p>
                </div>
              ) : (
                chatHistory.map((msg, i) => (
                  <div
                    key={i}
                    className={`p-3.5 rounded-xl text-xs leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-[#0f172a] text-white ml-8'
                        : 'bg-white border border-slate-200 text-[#0f172a] mr-4 space-y-2.5'
                    }`}
                  >
                    <p className="whitespace-pre-line">{msg.text}</p>
                    {msg.meta && (
                      <div className="pt-2 border-t border-slate-100 space-y-2">
                        {msg.meta.sources.length > 0 && (
                          <p className="text-[11px] text-slate-500">
                            <strong>তথ্যসূত্র:</strong> {msg.meta.sources.join(' · ')}
                          </p>
                        )}
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          {VALID_SCREENS.includes(msg.meta.recommendedScreen as AppScreen) && (
                            <button
                              type="button"
                              onClick={() => onNavigate(msg.meta!.recommendedScreen as AppScreen)}
                              className="h-7 px-3 rounded-lg bg-[#0d9488] text-white text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                            >
                              সংশ্লিষ্ট বিভাগে যান
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          )}
                          <span className="text-[10px] text-slate-400">{msg.meta.disclaimer}</span>
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>

            {chatError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{chatError}</span>
              </div>
            )}

            <form onSubmit={(e) => handleSendAssistant(e)} className="flex gap-2">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                disabled={!aiConfig.assistantEnabled || chatLoading}
                placeholder="আপনার প্রশ্ন লিখুন (বাংলা বা English)..."
                className="flex-1 h-11 px-4 rounded-xl border border-slate-200 bg-[#f7f9fb] text-xs sm:text-sm"
              />
              <button
                type="submit"
                disabled={!aiConfig.assistantEnabled || chatLoading || !query.trim()}
                className="h-11 px-5 rounded-xl bg-[#0d9488] hover:bg-teal-700 disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                {chatLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Bot className="w-4 h-4" />}
                জিজ্ঞাসা করুন
              </button>
            </form>
          </section>

          {/* Right Sidebar: Workflow Reminders + AI Governance Queue Preview */}
          <aside className="lg:col-span-4 space-y-5">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
              <h2 className="text-sm font-bold text-[#0f172a] flex items-center gap-2">
                <BellRing className="w-4 h-4 text-[#0d9488]" />
                স্মার্ট কর্মপ্রবাহ স্মারক
              </h2>
              <div className="space-y-2 text-xs">
                <div className="p-3 rounded-xl bg-[#f7f9fb] border border-slate-200">
                  <p className="font-bold text-[#0f172a]">মানব পর্যালোচনার অপেক্ষায় {fmt(aiReviewQueue.filter((q) => q.status === 'pending').length)} টি প্রস্তাব</p>
                  <p className="text-slate-600 mt-0.5">প্রশাসনিক ড্যাশবোর্ড থেকে অনুমোদন বা বাতিল করা যাবে।</p>
                </div>
                <div className="p-3 rounded-xl bg-[#f7f9fb] border border-slate-200">
                  <p className="font-bold text-[#0f172a]">সাম্প্রতিক AI কার্যক্রম লগ: {fmt(aiAuditLogs.length)} টি</p>
                  <p className="text-slate-600 mt-0.5">প্রতিটি AI উত্তর স্বচ্ছতার জন্য অডিট লগে সংরক্ষিত হয়।</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2.5">
              <h2 className="text-sm font-bold text-[#0f172a]">সাম্প্রতিক AI অডিট লগ</h2>
              {aiAuditLogs.slice(0, 4).map((log) => (
                <div key={log.id} className="p-2.5 rounded-xl bg-[#f7f9fb] border border-slate-200 text-[11px] space-y-0.5">
                  <div className="flex justify-between font-bold text-[#0f172a]">
                    <span>{log.feature}</span>
                    <span className="text-slate-400">{log.timestamp}</span>
                  </div>
                  <p className="text-slate-600 line-clamp-1">{log.inputSummary}</p>
                </div>
              ))}
            </div>
          </aside>
        </div>
      )}

      {/* TAB 2: Issue Categorization, Duplicate Detection & Smart Form Pre-fill */}
      {activeTab === 'triage' && isUserAllowed && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4 max-w-4xl">
          <div>
            <h2 className="text-base font-bold text-[#0f172a]">
              স্মার্ট নাগরিক সমস্যা শ্রেণিবিন্যাস, ডুপ্লিকেট শনাক্তকরণ ও ফর্ম পূরণ
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              সাধারণ ভাষায় সমস্যার বিবরণ লিখুন — AI স্বয়ংক্রিয়ভাবে বিভাগ, উপ-বিভাগ, জেলা ও সম্ভাব্য অনুরূপ প্রতিবেদন শনাক্ত করে ফর্মে পাঠাতে সাহায্য করবে।
            </p>
          </div>

          <form onSubmit={handleRunTriage} className="space-y-3">
            <textarea
              rows={4}
              required
              value={draftIssueText}
              onChange={(e) => setDraftIssueText(e.target.value)}
              placeholder="উদাহরণ: ঢাকার মিরপুর ১১ ও কালশী সড়কের ড্রেন বন্ধ হয়ে সামান্য বৃষ্টিতেই হাঁটুপানি জমে যায়, পথচারীদের চলাচল ঝুঁকিপূর্ণ..."
              className="w-full p-3.5 rounded-xl border border-slate-200 bg-[#f7f9fb] text-xs sm:text-sm"
            />
            <button
              type="submit"
              disabled={!aiConfig.issueTriageEnabled || triageLoading}
              className="h-10 px-5 rounded-xl bg-[#0d9488] hover:bg-teal-700 disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              {triageLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              বিশ্লেষণ ও ডুপ্লিকেট যাচাই করুন
            </button>
          </form>

          {triageError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">{triageError}</div>
          )}

          {triageResult && (
            <div className="p-4 sm:p-5 rounded-2xl bg-[#f7f9fb] border border-slate-200 space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-white border border-slate-200">
                  <span className="text-slate-500">প্রস্তাবিত শিরোনাম</span>
                  <p className="font-bold text-[#0f172a] mt-0.5">{triageResult.suggestedTitle}</p>
                </div>
                <div className="p-3 rounded-xl bg-white border border-slate-200">
                  <span className="text-slate-500">প্রস্তাবিত খাত ও পরিধি</span>
                  <p className="font-bold text-[#0d9488] mt-0.5">
                    {triageResult.category} · {triageResult.subCategory} ({triageResult.scope})
                  </p>
                </div>
              </div>

              {triageResult.possibleDuplicateTitle && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900">
                  <p className="font-bold">সম্ভাব্য অনুরূপ (Duplicate) প্রতিবেদন পাওয়া গেছে:</p>
                  <p className="mt-0.5">{triageResult.possibleDuplicateTitle}</p>
                  {triageResult.duplicateReason && <p className="text-[11px] mt-1">{triageResult.duplicateReason}</p>}
                </div>
              )}

              <button
                type="button"
                onClick={() => onUseTriagedIssue(triageResult, draftIssueText)}
                className="h-10 px-4 rounded-xl bg-[#0f172a] hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                এই তথ্যসহ নাগরিক সমস্যা ফর্ম খুলুন
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Summarization, Simplification & Bengali <-> English Translation */}
      {activeTab === 'translate' && isUserAllowed && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4 max-w-4xl">
          <h2 className="text-base font-bold text-[#0f172a] flex items-center gap-2">
            <Languages className="w-4 h-4 text-[#0d9488]" />
            নথি/আলোচনা সারসংক্ষেপ, ভাষা সহজীকরণ ও বাংলা ↔ ইংরেজি অনুবাদ
          </h2>

          <form onSubmit={handleRunTransform} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={transformMode}
                onChange={(e) => setTransformMode(e.target.value as typeof transformMode)}
                className="h-10 px-3 rounded-xl border border-slate-200 bg-[#f7f9fb] text-xs font-semibold"
              >
                <option value="summarize">মূল পয়েন্ট সারসংক্ষেপ তৈরি (Summarize)</option>
                <option value="translate">দ্বিভাষিক অনুবাদ (Translate)</option>
                <option value="simplify">সাধারণ নাগরিকের জন্য সহজ ভাষায় রূপান্তর</option>
              </select>
              <select
                value={targetLang}
                onChange={(e) => setTargetLang(e.target.value as 'bn' | 'en')}
                className="h-10 px-3 rounded-xl border border-slate-200 bg-[#f7f9fb] text-xs font-semibold"
              >
                <option value="bn">লক্ষ্য ভাষা: বাংলা (Bengali)</option>
                <option value="en">লক্ষ্য ভাষা: ইংরেজি (English)</option>
              </select>
            </div>

            <textarea
              rows={4}
              required
              value={sourceText}
              onChange={(e) => setSourceText(e.target.value)}
              placeholder="যেকোনো নীতিগত নথি, নাগরিক আলোচনা বা প্রকল্প বিবরণী এখানে লিখুন..."
              className="w-full p-3.5 rounded-xl border border-slate-200 bg-[#f7f9fb] text-xs sm:text-sm"
            />
            <button
              type="submit"
              disabled={transformLoading}
              className="h-10 px-5 rounded-xl bg-[#0d9488] hover:bg-teal-700 disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              {transformLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
              রূপান্তর করুন
            </button>
          </form>

          {transformError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">{transformError}</div>
          )}

          {transformOutput && (
            <div className="p-4 rounded-2xl bg-[#f7f9fb] border border-slate-200 text-xs sm:text-sm text-[#0f172a] leading-relaxed whitespace-pre-line">
              {transformOutput}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: Smart Platform Discovery */}
      {activeTab === 'discover' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#0f172a] flex items-center gap-2">
                <Compass className="w-4 h-4 text-[#0d9488]" />
                সমন্বিত সুযোগ ও দক্ষতা অনুসন্ধান
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                বিশেষজ্ঞ, চাকরি/ফেলোশিপ ও শিক্ষাবৃত্তি একসাথে খুঁজে দেখুন।
              </p>
            </div>
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={discoverQuery}
                onChange={(e) => setDiscoverQuery(e.target.value)}
                placeholder="যেমন: জিআইএস, সৌর, স্বাস্থ্য, বৃত্তি..."
                className="w-full h-10 pl-10 pr-4 rounded-xl border border-slate-200 bg-[#f7f9fb] text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-[#f7f9fb] border border-slate-200 space-y-2.5">
              <p className="font-bold text-[#0f172a]">বিশেষজ্ঞ ({fmt(matchedExperts.length)})</p>
              {matchedExperts.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onNavigate('profile', m.id)}
                  className="w-full text-left p-2.5 rounded-lg bg-white border border-slate-200 hover:border-[#0d9488] cursor-pointer"
                >
                  <p className="font-bold text-[#0f172a]">{m.name}</p>
                  <p className="text-slate-500">{m.profession}</p>
                </button>
              ))}
            </div>

            <div className="p-4 rounded-xl bg-[#f7f9fb] border border-slate-200 space-y-2.5">
              <p className="font-bold text-[#0f172a]">ক্যারিয়ার ও উদ্যোক্তা সুযোগ ({fmt(matchedCareers.length)})</p>
              {matchedCareers.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => onNavigate('business_career')}
                  className="w-full text-left p-2.5 rounded-lg bg-white border border-slate-200 hover:border-[#0d9488] cursor-pointer"
                >
                  <p className="font-bold text-[#0f172a]">{c.title}</p>
                  <p className="text-slate-500">{c.organization}</p>
                </button>
              ))}
            </div>

            <div className="p-4 rounded-xl bg-[#f7f9fb] border border-slate-200 space-y-2.5">
              <p className="font-bold text-[#0f172a]">শিক্ষা ও বৃত্তি ({fmt(matchedScholarships.length)})</p>
              {matchedScholarships.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => onNavigate('education_research')}
                  className="w-full text-left p-2.5 rounded-lg bg-white border border-slate-200 hover:border-[#0d9488] cursor-pointer"
                >
                  <p className="font-bold text-[#0f172a]">{s.title}</p>
                  <p className="text-slate-500">{s.provider}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
