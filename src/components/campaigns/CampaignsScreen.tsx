import React, { useState } from 'react';
import {
  BarChart2,
  Calendar,
  CheckCircle2,
  MapPin,
  Megaphone,
  Plus,
  Send,
  Users,
  X,
} from 'lucide-react';
import { REGIONS } from '../../data/mockData';
import { useLanguage } from '../../i18n/translations';
import { CivicCampaign, Member } from '../../types';
import { toBengaliNumber } from '../../utils/formatters';
import { Avatar } from '../ui/MediaElements';

interface CampaignsScreenProps {
  campaigns: CivicCampaign[];
  members: Member[];
  currentUser: Member;
  onCreateCampaign: (campaign: {
    kind: 'campaign' | 'poll' | 'survey';
    title: string;
    description: string;
    district: string;
    targetParticipants: number;
    deadline: string;
    options?: string[];
  }) => void;
  onToggleJoinCampaign: (campaignId: string) => void;
  onVotePoll: (campaignId: string, optionId: string) => void;
  onAddSuggestion: (campaignId: string, text: string) => void;
}

export const CampaignsScreen: React.FC<CampaignsScreenProps> = ({
  campaigns,
  members,
  currentUser,
  onCreateCampaign,
  onToggleJoinCampaign,
  onVotePoll,
  onAddSuggestion,
}) => {
  const { lang } = useLanguage();
  const [kindFilter, setKindFilter] = useState<'all' | 'campaign' | 'poll' | 'survey'>('all');
  const [showCreateForm, setShowCreateForm] = useState(false);

  // Create form state
  const [kind, setKind] = useState<'campaign' | 'poll' | 'survey'>('campaign');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [district, setDistrict] = useState('সারা বাংলাদেশ');
  const [target, setTarget] = useState('500');
  const [deadline, setDeadline] = useState('৩১ ডিসেম্বর ২০২৬');
  const [optionInputs, setOptionInputs] = useState<string[]>(['', '']);
  const [formError, setFormError] = useState('');

  // Suggestion input per campaign
  const [suggestionDrafts, setSuggestionDrafts] = useState<Record<string, string>>({});

  const memberMap = new Map(members.map((m) => [m.id, m]));
  const canCreate = currentUser.verified || currentUser.role === 'admin' || currentUser.role === 'moderator';

  const filtered = campaigns.filter((c) => kindFilter === 'all' || c.kind === kindFilter);

  const getKindLabel = (k: CivicCampaign['kind']) => {
    if (k === 'campaign') return 'নাগরিক প্রচারাভিযান';
    if (k === 'poll') return 'জনমত পোল';
    return 'নাগরিক জরিপ';
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      setFormError('অনুগ্রহ করে শিরোনাম এবং উদ্দেশ্য ও বিবরণ লিখুন।');
      return;
    }
    const cleanOptions = optionInputs.map((o) => o.trim()).filter(Boolean);
    if ((kind === 'poll' || kind === 'survey') && cleanOptions.length < 2) {
      setFormError('পোল বা জরিপের জন্য কমপক্ষে ২টি বিকল্প উত্তর লিখুন।');
      return;
    }
    setFormError('');
    onCreateCampaign({
      kind,
      title: title.trim(),
      description: description.trim(),
      district,
      targetParticipants: Math.max(50, Number(target) || 500),
      deadline: deadline.trim() || '৩১ ডিসেম্বর ২০২৬',
      options: kind === 'campaign' ? undefined : cleanOptions,
    });
    setTitle('');
    setDescription('');
    setOptionInputs(['', '']);
    setShowCreateForm(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-6 space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
              {lang === 'bn'
                ? 'প্রচারাভিযান, নাগরিক উদ্যোগ ও জনমত জরিপ'
                : 'Campaigns, Civic Initiatives & Public Polls'}
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              {lang === 'bn'
                ? 'জনকল্যাণমূলক নাগরিক উদ্যোগে অংশ নিন, পরামর্শ দিন এবং উন্মুক্ত জনমত জরিপে মতামত প্রকাশ করুন'
                : 'Participate in public welfare initiatives, submit ideas, and vote in open civic polls'}
            </p>
          </div>
          {canCreate && (
            <button
              type="button"
              onClick={() => setShowCreateForm((p) => !p)}
              className="h-11 px-5 rounded-xl bg-[#0d9488] hover:bg-[#0f766e] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {showCreateForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              {showCreateForm
                ? lang === 'bn'
                  ? 'ফর্ম বন্ধ করুন'
                  : 'Close Form'
                : lang === 'bn'
                  ? 'নতুন উদ্যোগ / পোল তৈরি করুন'
                  : 'Create Initiative / Poll'}
            </button>
          )}
        </div>

        {showCreateForm && (
          <form onSubmit={handleCreateSubmit} className="pt-5 border-t border-slate-200 space-y-4">
            <h2 className="text-base font-bold text-[#0f172a]">নতুন প্রচারাভিযান বা জরিপ</h2>
            {formError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs">
                {formError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#0f172a] mb-1">ধরন</label>
                <select
                  value={kind}
                  onChange={(e) => setKind(e.target.value as 'campaign' | 'poll' | 'survey')}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm"
                >
                  <option value="campaign">নাগরিক প্রচারাভিযান</option>
                  <option value="poll">জনমত পোল</option>
                  <option value="survey">নাগরিক জরিপ</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0f172a] mb-1">অঞ্চল / জেলা</label>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm"
                >
                  <option value="সারা বাংলাদেশ">সারা বাংলাদেশ</option>
                  {REGIONS.filter((r) => r !== 'সকল অঞ্চল').map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0f172a] mb-1">লক্ষ্যমাত্রা (অংশগ্রহণ)</label>
                <input
                  type="number"
                  min={50}
                  value={target}
                  onChange={(e) => setTarget(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#0f172a] mb-1">শিরোনাম *</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="প্রচারাভিযান বা জরিপের স্পষ্ট শিরোনাম..."
                  className="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0f172a] mb-1">সময়সীমা</label>
                <input
                  type="text"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0f172a] mb-1">উদ্দেশ্য ও বিস্তারিত *</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="এই উদ্যোগের লক্ষ্য ও নাগরিক অংশগ্রহণের গুরুত্ব লিখুন..."
                className="w-full p-3.5 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm"
              />
            </div>

            {(kind === 'poll' || kind === 'survey') && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#0f172a]">বিকল্প উত্তরসমূহ *</span>
                  <button
                    type="button"
                    onClick={() => setOptionInputs((prev) => [...prev, ''])}
                    className="text-xs font-semibold text-[#0d9488] hover:underline cursor-pointer"
                  >
                    + আরও বিকল্প যোগ করুন
                  </button>
                </div>
                {optionInputs.map((opt, idx) => (
                  <input
                    key={idx}
                    type="text"
                    value={opt}
                    onChange={(e) => {
                      const next = [...optionInputs];
                      next[idx] = e.target.value;
                      setOptionInputs(next);
                    }}
                    placeholder={`বিকল্প ${toBengaliNumber(idx + 1)}`}
                    className="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm"
                  />
                ))}
              </div>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="h-10 px-4 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                বাতিল
              </button>
              <button
                type="submit"
                className="h-10 px-5 rounded-xl bg-[#0f172a] text-white text-xs font-semibold cursor-pointer"
              >
                প্রকাশ করুন
              </button>
            </div>
          </form>
        )}

        {/* Filter Tabs */}
        <div className="grid grid-cols-2 sm:inline-flex sm:flex-wrap items-center gap-1 bg-[#f2f4f6] p-1 rounded-xl w-full sm:w-fit">
          {[
            { id: 'all', label: lang === 'bn' ? 'সকল উদ্যোগ' : 'All' },
            { id: 'campaign', label: lang === 'bn' ? 'প্রচারাভিযান' : 'Campaigns' },
            { id: 'poll', label: lang === 'bn' ? 'জনমত পোল' : 'Polls' },
            { id: 'survey', label: lang === 'bn' ? 'জরিপ' : 'Surveys' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setKindFilter(tab.id as typeof kindFilter)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                kindFilter === tab.id ? 'bg-white text-[#0f172a] shadow-sm' : 'text-slate-600'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Campaigns & Polls Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filtered.map((camp) => {
          const creator = memberMap.get(camp.creatorId) || currentUser;
          const progressPct = Math.min(
            100,
            Math.round((camp.participantsCount / camp.targetParticipants) * 100),
          );
          const totalPollVotes = (camp.options || []).reduce((sum, o) => sum + o.votes, 0);

          return (
            <article
              key={camp.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1.5 font-bold text-[#0d9488]">
                    {camp.kind === 'campaign' ? (
                      <Megaphone className="w-3.5 h-3.5" />
                    ) : (
                      <BarChart2 className="w-3.5 h-3.5" />
                    )}
                    {getKindLabel(camp.kind)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    সময়সীমা: {camp.deadline}
                  </span>
                </div>

                <div>
                  <h2 className="text-lg font-bold text-[#0f172a] leading-snug">{camp.title}</h2>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">{camp.description}</p>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Avatar src={creator.avatar} name={creator.name} initials={creator.initials} size="xs" />
                  <span className="font-semibold text-[#0f172a]">{creator.name}</span>
                  {creator.verified && <CheckCircle2 className="w-3.5 h-3.5 text-[#0d9488]" />}
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {camp.district}
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="p-3.5 rounded-xl bg-[#f7f9fb] border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#0f172a] inline-flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-[#0d9488]" />
                      অংশগ্রহণ: <span className="tabular-nums">{toBengaliNumber(camp.participantsCount)}</span> /{' '}
                      <span className="tabular-nums">{toBengaliNumber(camp.targetParticipants)}</span>
                    </span>
                    <span className="font-bold text-[#0d9488] tabular-nums">
                      {toBengaliNumber(progressPct)}%
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className="h-full bg-[#0d9488] rounded-full transition-all"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>

                {/* Poll / Survey Options */}
                {camp.options && camp.options.length > 0 && (
                  <div className="space-y-2">
                    {camp.options.map((opt) => {
                      const pct =
                        totalPollVotes > 0 ? Math.round((opt.votes / totalPollVotes) * 100) : 0;
                      const isVoted = camp.votedOptionId === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => onVotePoll(camp.id, opt.id)}
                          className={`w-full text-left p-3 rounded-xl border transition-colors relative overflow-hidden cursor-pointer ${
                            isVoted
                              ? 'border-[#0d9488] bg-teal-50/40'
                              : 'border-slate-200 bg-[#f7f9fb] hover:bg-[#f2f4f6]'
                          }`}
                        >
                          <div className="relative z-10 flex items-center justify-between gap-2 text-xs sm:text-sm">
                            <span className={`font-medium ${isVoted ? 'font-bold text-[#0f172a]' : 'text-slate-800'}`}>
                              {opt.label}
                            </span>
                            <span className="font-bold text-[#0f172a] tabular-nums shrink-0">
                              {toBengaliNumber(pct)}% ({toBengaliNumber(opt.votes)})
                            </span>
                          </div>
                          <div className="mt-2 h-1.5 rounded-full bg-slate-200 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${isVoted ? 'bg-[#0d9488]' : 'bg-slate-400'}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Community Suggestions */}
                <div className="pt-3 border-t border-slate-100 space-y-2.5">
                  <p className="text-xs font-bold text-slate-600">
                    কমিউনিটি পরামর্শ ({toBengaliNumber(camp.suggestions.length)})
                  </p>
                  {camp.suggestions.map((sug) => {
                    const sAuthor = memberMap.get(sug.authorId) || currentUser;
                    return (
                      <div key={sug.id} className="p-2.5 rounded-xl bg-[#f7f9fb] text-xs text-slate-700">
                        <span className="font-bold text-[#0f172a]">{sAuthor.name}: </span>
                        {sug.text}
                      </div>
                    );
                  })}

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const text = (suggestionDrafts[camp.id] || '').trim();
                      if (!text) return;
                      onAddSuggestion(camp.id, text);
                      setSuggestionDrafts((prev) => ({ ...prev, [camp.id]: '' }));
                    }}
                    className="flex items-center gap-2"
                  >
                    <input
                      type="text"
                      value={suggestionDrafts[camp.id] || ''}
                      onChange={(e) =>
                        setSuggestionDrafts((prev) => ({ ...prev, [camp.id]: e.target.value }))
                      }
                      placeholder="আপনার পরামর্শ যোগ করুন..."
                      className="flex-1 h-9 px-3 rounded-xl border border-slate-200 bg-[#f7f9fb] text-xs"
                    />
                    <button
                      type="submit"
                      aria-label="পরামর্শ পাঠান"
                      className="w-9 h-9 rounded-xl bg-[#0f172a] text-white flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </form>
                </div>
              </div>

              {camp.kind === 'campaign' && (
                <button
                  type="button"
                  onClick={() => onToggleJoinCampaign(camp.id)}
                  className={`w-full h-10 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                    camp.isParticipating
                      ? 'bg-[#f2f4f6] text-[#0f172a] border border-slate-200'
                      : 'bg-[#0f172a] hover:bg-slate-800 text-white'
                  }`}
                >
                  {camp.isParticipating ? 'আপনি এই উদ্যোগে অংশ নিয়েছেন' : 'প্রচারাভিযানে অংশ নিন'}
                </button>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
};
