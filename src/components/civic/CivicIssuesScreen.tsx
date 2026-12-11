import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  FileText,
  Flag,
  Heart,
  ImagePlus,
  Lightbulb,
  MapPin,
  MessageSquare,
  Plus,
  Send,
  ThumbsUp,
  Upload,
  X,
} from 'lucide-react';
import { ISSUE_CATEGORIES, REGIONS } from '../../data/mockData';
import { useLanguage } from '../../i18n/translations';
import { CivicIssue, IssueScope, IssueStatus, Member } from '../../types';
import { getIssueStatusMeta, toBengaliNumber } from '../../utils/formatters';
import { Avatar, MediaImage } from '../ui/MediaElements';

interface CivicIssuesScreenProps {
  issues: CivicIssue[];
  members: Member[];
  currentUser: Member;
  prefilledDraft?: {
    title: string;
    description: string;
    category: string;
    subCategory: string;
    scope: IssueScope;
    district?: string;
  } | null;
  onClearPrefilledDraft?: () => void;
  onReportIssue: (issue: {
    title: string;
    description: string;
    scope: IssueScope;
    category: string;
    subCategory: string;
    district: string;
    locationDetail: string;
    image?: string;
    documents: string[];
  }) => void;
  onToggleSupport: (issueId: string) => void;
  onUpdateIssueStatus: (issueId: string, status: IssueStatus) => void;
  onProposeSolution: (
    issueId: string,
    solution: { title: string; plan: string; estimatedTimeline: string },
  ) => void;
  onVoteSolution: (issueId: string, solutionId: string) => void;
  onAddIssueComment: (issueId: string, content: string) => void;
  onOpenReportModal: (targetType: 'issue', targetId: string, targetTitle: string) => void;
  onSelectMember: (memberId: string) => void;
}

const ALL_STATUSES: IssueStatus[] = [
  'reported',
  'under_discussion',
  'solution_proposed',
  'in_progress',
  'resolved',
  'closed',
];

export const CivicIssuesScreen: React.FC<CivicIssuesScreenProps> = ({
  issues,
  members,
  currentUser,
  prefilledDraft,
  onClearPrefilledDraft,
  onReportIssue,
  onToggleSupport,
  onUpdateIssueStatus,
  onProposeSolution,
  onVoteSolution,
  onAddIssueComment,
  onOpenReportModal,
  onSelectMember,
}) => {
  const { lang } = useLanguage();
  const [selectedScope, setSelectedScope] = useState<'সকল' | IssueScope>('সকল');
  const [selectedDistrict, setSelectedDistrict] = useState('সকল অঞ্চল');
  const [selectedStatus, setSelectedStatus] = useState<'all' | IssueStatus>('all');
  const [activeIssueId, setActiveIssueId] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(Boolean(prefilledDraft));

  // Create issue form state
  const categoryNames = Object.keys(ISSUE_CATEGORIES);
  const initialCat =
    prefilledDraft && categoryNames.includes(prefilledDraft.category)
      ? prefilledDraft.category
      : categoryNames[0];
  const [title, setTitle] = useState(prefilledDraft?.title || '');
  const [description, setDescription] = useState(prefilledDraft?.description || '');
  const [scope, setScope] = useState<IssueScope>(prefilledDraft?.scope || 'স্থানীয়');
  const [category, setCategory] = useState(initialCat);
  const [subCategory, setSubCategory] = useState(
    prefilledDraft?.subCategory || ISSUE_CATEGORIES[initialCat][0],
  );
  const [district, setDistrict] = useState(
    prefilledDraft?.district || currentUser.region || 'ঢাকা',
  );
  const [locationDetail, setLocationDetail] = useState('');
  const [imagePreview, setImagePreview] = useState<string | undefined>(undefined);
  const [docNames, setDocNames] = useState<string[]>([]);
  const [formError, setFormError] = useState('');

  React.useEffect(() => {
    if (!prefilledDraft) return;
    const validCat = categoryNames.includes(prefilledDraft.category)
      ? prefilledDraft.category
      : categoryNames[0];
    setTitle(prefilledDraft.title || '');
    setDescription(prefilledDraft.description || '');
    setCategory(validCat);
    setSubCategory(prefilledDraft.subCategory || ISSUE_CATEGORIES[validCat][0]);
    setScope(prefilledDraft.scope || 'স্থানীয়');
    if (prefilledDraft.district) setDistrict(prefilledDraft.district);
    setShowCreateForm(true);
    onClearPrefilledDraft?.();
  }, [prefilledDraft]);

  // Issue detail state
  const [solTitle, setSolTitle] = useState('');
  const [solPlan, setSolPlan] = useState('');
  const [solTimeline, setSolTimeline] = useState('');
  const [solError, setSolError] = useState('');
  const [commentText, setCommentText] = useState('');

  const memberMap = new Map(members.map((m) => [m.id, m]));
  const activeIssue = activeIssueId ? issues.find((i) => i.id === activeIssueId) || null : null;

  const canChangeStatus = currentUser.role === 'admin' || currentUser.role === 'issue_steward';

  const filteredIssues = issues.filter((issue) => {
    if (selectedScope !== 'সকল' && issue.scope !== selectedScope) return false;
    if (selectedDistrict !== 'সকল অঞ্চল' && issue.district !== selectedDistrict) return false;
    if (selectedStatus !== 'all' && issue.status !== selectedStatus) return false;
    return true;
  });

  const handleCategoryChange = (nextCat: string) => {
    setCategory(nextCat);
    const subs = ISSUE_CATEGORIES[nextCat] || [];
    setSubCategory(subs[0] || '');
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImagePreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDocumentUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const names = Array.from(files).map((f) => f.name);
    setDocNames((prev) => [...prev, ...names]);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !locationDetail.trim()) {
      setFormError('অনুগ্রহ করে সমস্যার শিরোনাম, সুনির্দিষ্ট এলাকা এবং বিস্তারিত বিবরণ পূরণ করুন।');
      return;
    }
    setFormError('');
    onReportIssue({
      title: title.trim(),
      description: description.trim(),
      scope,
      category,
      subCategory,
      district,
      locationDetail: locationDetail.trim(),
      image: imagePreview,
      documents: docNames,
    });
    setTitle('');
    setDescription('');
    setLocationDetail('');
    setImagePreview(undefined);
    setDocNames([]);
    setShowCreateForm(false);
  };

  const handleSolutionSubmit = (e: React.FormEvent, issueId: string) => {
    e.preventDefault();
    if (!solTitle.trim() || !solPlan.trim()) {
      setSolError('সমাধানের শিরোনাম এবং বাস্তবায়ন পরিকল্পনা উল্লেখ করুন।');
      return;
    }
    setSolError('');
    onProposeSolution(issueId, {
      title: solTitle.trim(),
      plan: solPlan.trim(),
      estimatedTimeline: solTimeline.trim() || '১ মাস',
    });
    setSolTitle('');
    setSolPlan('');
    setSolTimeline('');
  };

  if (activeIssue) {
    const reporter = memberMap.get(activeIssue.reporterId) || currentUser;
    const statusMeta = getIssueStatusMeta(activeIssue.status);
    const currentStepIdx = ALL_STATUSES.indexOf(activeIssue.status);

    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setActiveIssueId(null)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0f172a] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            সকল নাগরিক সমস্যায় ফিরে যান
          </button>

          <button
            type="button"
            onClick={() => onOpenReportModal('issue', activeIssue.id, activeIssue.title)}
            className="h-9 px-3 rounded-xl border border-slate-200 bg-white hover:bg-rose-50 text-xs font-semibold text-slate-600 hover:text-rose-700 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Flag className="w-3.5 h-3.5" />
            রিপোর্ট করুন
          </button>
        </div>

        {/* Issue Main Card */}
        <article className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
              <span className="font-bold text-[#0d9488]">{activeIssue.scope} পর্যায়</span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-[#0f172a]">{activeIssue.category}</span>
              <span aria-hidden="true">/</span>
              <span>{activeIssue.subCategory}</span>
              <span aria-hidden="true">·</span>
              <span>{activeIssue.district}</span>
              <span aria-hidden="true">·</span>
              <span>{activeIssue.createdAt}</span>
            </div>

            <span className={`text-xs font-bold ${statusMeta.tone}`}>
              অবস্থা: {statusMeta.label}
            </span>
          </div>

          <h1 className="text-xl sm:text-2xl font-bold text-[#0f172a] leading-snug">
            {activeIssue.title}
          </h1>

          <div className="flex items-center gap-3 text-xs text-slate-600">
            <button
              type="button"
              onClick={() => onSelectMember(reporter.id)}
              className="flex items-center gap-2 hover:text-[#0d9488] cursor-pointer"
            >
              <Avatar src={reporter.avatar} name={reporter.name} initials={reporter.initials} size="xs" />
              <span className="font-semibold text-[#0f172a]">{reporter.name}</span>
              {reporter.verified && <CheckCircle2 className="w-3.5 h-3.5 text-[#0d9488]" />}
            </button>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              {activeIssue.locationDetail}
            </span>
          </div>

          <p className="text-sm sm:text-base text-slate-700 leading-relaxed">{activeIssue.description}</p>

          {activeIssue.image && (
            <MediaImage src={activeIssue.image} alt={activeIssue.title} aspectClass="aspect-video" />
          )}

          {activeIssue.documents.length > 0 && (
            <div className="p-4 rounded-xl bg-[#f7f9fb] border border-slate-200 space-y-2">
              <p className="text-xs font-bold text-[#0f172a]">সংযুক্ত সহায়ক নথিপত্র ({toBengaliNumber(activeIssue.documents.length)})</p>
              <div className="flex flex-wrap gap-2">
                {activeIssue.documents.map((doc, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs text-slate-700"
                  >
                    <FileText className="w-3.5 h-3.5 text-[#0d9488]" />
                    {doc}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* 6-Stage Issue Lifecycle Tracker */}
          <div className="pt-4 border-t border-slate-100 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h2 className="text-xs font-bold text-slate-500">সমস্যা সমাধানের ধাপসমূহ (৬-স্তর ট্র্যাকিং)</h2>
              {canChangeStatus && (
                <div className="flex items-center gap-2">
                  <label htmlFor="issue-status-select" className="text-xs font-semibold text-[#0f172a]">
                    অবস্থা হালনাগাদ:
                  </label>
                  <select
                    id="issue-status-select"
                    value={activeIssue.status}
                    onChange={(e) => onUpdateIssueStatus(activeIssue.id, e.target.value as IssueStatus)}
                    className="h-9 px-3 rounded-lg border border-slate-200 bg-[#f7f9fb] text-xs font-semibold text-[#0f172a]"
                  >
                    {ALL_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {getIssueStatusMeta(st).label}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
              {ALL_STATUSES.map((st, idx) => {
                const meta = getIssueStatusMeta(st);
                const reached = idx <= currentStepIdx;
                return (
                  <div
                    key={st}
                    className={`p-2.5 rounded-xl border text-center transition-colors ${
                      reached
                        ? 'bg-teal-50/60 border-[#0d9488]/40 text-[#0f172a]'
                        : 'bg-[#f7f9fb] border-slate-200 text-slate-400'
                    }`}
                  >
                    <p className="text-[11px] font-bold tabular-nums">ধাপ {toBengaliNumber(idx + 1)}</p>
                    <p className="text-[11px] font-semibold mt-0.5">{meta.label}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Support & Participation Indicators */}
          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onToggleSupport(activeIssue.id)}
              className={`h-10 px-4 rounded-xl text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer ${
                activeIssue.isSupported
                  ? 'bg-[#0d9488] text-white'
                  : 'bg-[#f2f4f6] text-[#0f172a] hover:bg-slate-200'
              }`}
            >
              <Heart className={`w-4 h-4 ${activeIssue.isSupported ? 'fill-current' : ''}`} />
              <span className="tabular-nums">{toBengaliNumber(activeIssue.supportCount)}</span>
              নাগরিক সমর্থন
            </button>

            <div className="text-xs text-slate-500 tabular-nums flex items-center gap-4">
              <span>প্রস্তাবিত সমাধান: {toBengaliNumber(activeIssue.solutions.length)}টি</span>
              <span>মতামত: {toBengaliNumber(activeIssue.comments.length)}টি</span>
            </div>
          </div>
        </article>

        {/* Solution Proposals Section */}
        <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-8 space-y-6">
          <div className="flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-[#0d9488]" />
            <h2 className="text-lg font-bold text-[#0f172a]">
              নাগরিক ও বিশেষজ্ঞ সমাধান প্রস্তাবনা ({toBengaliNumber(activeIssue.solutions.length)})
            </h2>
          </div>

          {activeIssue.solutions.length === 0 ? (
            <p className="text-sm text-slate-500 py-2">
              এই সমস্যার জন্য এখনো কোনো সমাধান প্রস্তাব করা হয়নি। নিচে আপনার বাস্তবসম্মত প্রস্তাবনা যুক্ত করুন।
            </p>
          ) : (
            <div className="space-y-4">
              {activeIssue.solutions.map((sol) => {
                const sAuthor = memberMap.get(sol.authorId) || currentUser;
                return (
                  <div
                    key={sol.id}
                    className="p-4 sm:p-5 rounded-xl bg-[#f7f9fb] border border-slate-200 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-sm sm:text-base font-bold text-[#0f172a]">{sol.title}</h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          প্রস্তাবক: {sAuthor.name} ({sAuthor.profession}) · আনুমানিক সময়: {sol.estimatedTimeline}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onVoteSolution(activeIssue.id, sol.id)}
                        className={`h-9 px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 border transition-colors shrink-0 cursor-pointer ${
                          sol.isVoted
                            ? 'bg-[#0d9488] text-white border-[#0d9488]'
                            : 'bg-white text-[#0f172a] border-slate-200 hover:bg-[#f2f4f6]'
                        }`}
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                        <span className="tabular-nums">{toBengaliNumber(sol.votes)}</span>
                        সমর্থন
                      </button>
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed">{sol.plan}</p>
                  </div>
                );
              })}
            </div>
          )}

          {/* Propose a Solution Form */}
          <form onSubmit={(e) => handleSolutionSubmit(e, activeIssue.id)} className="pt-5 border-t border-slate-100 space-y-3.5">
            <h3 className="text-sm font-bold text-[#0f172a]">নতুন সমাধান প্রস্তাব করুন</h3>
            {solError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs">
                {solError}
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                value={solTitle}
                onChange={(e) => setSolTitle(e.target.value)}
                placeholder="সমাধানের শিরোনাম *"
                className="sm:col-span-2 h-10 px-3.5 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm"
              />
              <input
                type="text"
                value={solTimeline}
                onChange={(e) => setSolTimeline(e.target.value)}
                placeholder="সম্ভাব্য সময় (যেমন: ৪ সপ্তাহ)"
                className="h-10 px-3.5 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm"
              />
            </div>
            <textarea
              rows={3}
              value={solPlan}
              onChange={(e) => setSolPlan(e.target.value)}
              placeholder="বাস্তবায়ন পদ্ধতি, প্রয়োজনীয় সমন্বয় ও কারিগরি পদক্ষেপ লিখুন *"
              className="w-full p-3.5 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                className="h-10 px-5 rounded-xl bg-[#0d9488] hover:bg-[#0f766e] text-white text-xs sm:text-sm font-semibold cursor-pointer"
              >
                সমাধান প্রস্তাব জমা দিন
              </button>
            </div>
          </form>
        </section>

        {/* Public Discussion */}
        <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-8 space-y-4">
          <h2 className="text-base font-bold text-[#0f172a]">
            নাগরিক আলোচনা ({toBengaliNumber(activeIssue.comments.length)})
          </h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!commentText.trim()) return;
              onAddIssueComment(activeIssue.id, commentText.trim());
              setCommentText('');
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="এই সমস্যা সম্পর্কে আপনার পর্যবেক্ষণ বা মতামত লিখুন..."
              className="flex-1 h-10 px-3.5 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm"
            />
            <button
              type="submit"
              aria-label="মতামত পাঠান"
              className="w-10 h-10 rounded-xl bg-[#0f172a] text-white flex items-center justify-center shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

          <div className="divide-y divide-slate-100">
            {activeIssue.comments.map((c) => {
              const cAuthor = memberMap.get(c.authorId) || currentUser;
              return (
                <div key={c.id} className="py-3.5 flex items-start gap-3">
                  <Avatar src={cAuthor.avatar} name={cAuthor.name} initials={cAuthor.initials} size="xs" />
                  <div className="flex-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#0f172a]">{cAuthor.name}</span>
                      <span className="text-slate-400">{c.createdAt}</span>
                    </div>
                    <p className="text-sm text-slate-700 mt-1">{c.content}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-6 space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
              {lang === 'bn' ? 'নাগরিক সমস্যা ও সমাধান ব্যবস্থাপনা' : 'Civic Issues & Solution Tracking'}
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              {lang === 'bn'
                ? 'জাতীয়, আঞ্চলিক ও স্থানীয় জনগুরুত্বপূর্ণ সমস্যা প্রতিবেদন করুন এবং যৌথ সমাধান প্রস্তাবনা দিন'
                : 'Report national, regional, or local issues and collaborate on verified solutions'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowCreateForm((prev) => !prev)}
            className="h-11 px-5 rounded-xl bg-[#0d9488] hover:bg-[#0f766e] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {showCreateForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            {showCreateForm
              ? lang === 'bn'
                ? 'ফর্ম বন্ধ করুন'
                : 'Close Form'
              : lang === 'bn'
                ? 'নতুন সমস্যা প্রতিবেদন করুন'
                : 'Report New Issue'}
          </button>
        </div>

        {/* Create Issue Form */}
        {showCreateForm && (
          <form onSubmit={handleCreateSubmit} className="pt-5 border-t border-slate-200 space-y-4">
            <h2 className="text-base font-bold text-[#0f172a]">নাগরিক সমস্যার প্রতিবেদন ফর্ম</h2>
            {formError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
                {formError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#0f172a] mb-1">সমস্যার স্তর</label>
                <select
                  value={scope}
                  onChange={(e) => setScope(e.target.value as IssueScope)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm"
                >
                  <option value="স্থানীয়">স্থানীয়</option>
                  <option value="আঞ্চলিক">আঞ্চলিক</option>
                  <option value="জাতীয়">জাতীয়</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0f172a] mb-1">বিভাগ</label>
                <select
                  value={category}
                  onChange={(e) => handleCategoryChange(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm"
                >
                  {categoryNames.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0f172a] mb-1">উপ-বিভাগ</label>
                <select
                  value={subCategory}
                  onChange={(e) => setSubCategory(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm"
                >
                  {(ISSUE_CATEGORIES[category] || []).map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#0f172a] mb-1">জেলা</label>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm"
                >
                  {REGIONS.filter((r) => r !== 'সকল অঞ্চল').map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0f172a] mb-1">সুনির্দিষ্ট এলাকা / স্থান *</label>
                <input
                  type="text"
                  value={locationDetail}
                  onChange={(e) => setLocationDetail(e.target.value)}
                  placeholder="যেমন: ওয়ার্ড ৫, মিরপুর রোড বা উপজেলা সদর"
                  className="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0f172a] mb-1">সমস্যার শিরোনাম *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="সংক্ষেপে ও স্পষ্টভাবে সমস্যাটি লিখুন..."
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0f172a] mb-1">বিস্তারিত বিবরণ *</label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="সমস্যার কারণ, জনদুর্ভোগের মাত্রা ও প্রাসঙ্গিক তথ্য উল্লেখ করুন..."
                className="w-full p-3.5 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <label className="flex items-center gap-2.5 p-3 rounded-xl border border-dashed border-slate-300 bg-[#f7f9fb] hover:bg-[#f2f4f6] cursor-pointer text-xs font-semibold text-[#0f172a]">
                <ImagePlus className="w-4 h-4 text-[#0d9488] shrink-0" />
                <span>{imagePreview ? 'ছবি সংযুক্ত হয়েছে (পরিবর্তন করুন)' : 'আলোকচিত্র সংযুক্ত করুন'}</span>
                <input type="file" accept="image/*" onChange={handleImageUpload} className="sr-only" />
              </label>

              <label className="flex items-center gap-2.5 p-3 rounded-xl border border-dashed border-slate-300 bg-[#f7f9fb] hover:bg-[#f2f4f6] cursor-pointer text-xs font-semibold text-[#0f172a]">
                <Upload className="w-4 h-4 text-[#0d9488] shrink-0" />
                <span>
                  {docNames.length > 0
                    ? `${toBengaliNumber(docNames.length)}টি সহায়ক নথি যুক্ত হয়েছে`
                    : 'সহায়ক নথি / প্রতিবেদন (PDF/DOC)'}
                </span>
                <input type="file" multiple onChange={handleDocumentUpload} className="sr-only" />
              </label>
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="h-10 px-4 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                বাতিল
              </button>
              <button
                type="submit"
                className="h-10 px-5 rounded-xl bg-[#0f172a] text-white text-xs sm:text-sm font-semibold cursor-pointer"
              >
                প্রতিবেদন জমা দিন
              </button>
            </div>
          </form>
        )}

        {/* Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <div className="flex items-center gap-1 bg-[#f2f4f6] p-1 rounded-xl">
            {(['সকল', 'জাতীয়', 'আঞ্চলিক', 'স্থানীয়'] as const).map((sc) => (
              <button
                key={sc}
                type="button"
                onClick={() => setSelectedScope(sc)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  selectedScope === sc ? 'bg-white text-[#0f172a] shadow-sm' : 'text-slate-600'
                }`}
              >
                {sc}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="জেলা ফিল্টার"
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              className="h-9 px-3 rounded-xl border border-slate-200 bg-[#f7f9fb] text-xs font-semibold"
            >
              {REGIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>

            <select
              aria-label="অবস্থা ফিল্টার"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value as 'all' | IssueStatus)}
              className="h-9 px-3 rounded-xl border border-slate-200 bg-[#f7f9fb] text-xs font-semibold"
            >
              <option value="all">সকল অবস্থা</option>
              {ALL_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {getIssueStatusMeta(st).label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Issues List */}
      {filteredIssues.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
          <AlertTriangle className="w-8 h-8 text-slate-400 mx-auto mb-2" />
          <p className="text-base font-bold text-[#0f172a]">এই ফিল্টারে কোনো সমস্যা পাওয়া যায়নি</p>
          <p className="text-sm text-slate-600 mt-1">অন্য জেলা বা অবস্থা নির্বাচন করে দেখুন।</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredIssues.map((issue) => {
            const reporter = memberMap.get(issue.reporterId) || currentUser;
            const statusMeta = getIssueStatusMeta(issue.status);

            return (
              <article
                key={issue.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-slate-500">
                      <strong className="text-[#0d9488]">{issue.scope}</strong> · {issue.category} ·{' '}
                      {issue.district}
                    </span>
                    <span className={`font-bold ${statusMeta.tone}`}>{statusMeta.label}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveIssueId(issue.id)}
                    className="text-left block w-full group cursor-pointer"
                  >
                    <h2 className="text-base sm:text-lg font-bold text-[#0f172a] group-hover:text-[#0d9488] transition-colors leading-snug">
                      {issue.title}
                    </h2>
                    <p className="text-sm text-slate-600 mt-2 line-clamp-3 leading-relaxed">
                      {issue.description}
                    </p>
                  </button>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    <span>প্রতিবেদক: {reporter.name}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {issue.locationDetail}
                    </span>
                  </div>
                </div>

                <div className="pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onToggleSupport(issue.id)}
                      className={`h-9 px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                        issue.isSupported
                          ? 'bg-[#0d9488] text-white'
                          : 'bg-[#f7f9fb] text-slate-700 hover:bg-[#f2f4f6]'
                      }`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${issue.isSupported ? 'fill-current' : ''}`} />
                      <span className="tabular-nums">{toBengaliNumber(issue.supportCount)}</span>
                      সমর্থন
                    </button>

                    <span className="text-xs text-slate-600 tabular-nums inline-flex items-center gap-1">
                      <Lightbulb className="w-3.5 h-3.5 text-[#0d9488]" />
                      {toBengaliNumber(issue.solutions.length)} সমাধান
                    </span>

                    <span className="text-xs text-slate-600 tabular-nums inline-flex items-center gap-1">
                      <MessageSquare className="w-3.5 h-3.5" />
                      {toBengaliNumber(issue.comments.length)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveIssueId(issue.id)}
                    className="text-xs font-semibold text-[#0d9488] hover:underline whitespace-nowrap cursor-pointer"
                  >
                    বিস্তারিত ও সমাধান
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
