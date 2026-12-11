import React, { useMemo, useState } from 'react';
import {
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  Info,
  MapPin,
  MessageSquarePlus,
  ShieldCheck,
} from 'lucide-react';
import { useLanguage } from '../../i18n/translations';
import { DevelopmentProject, Member, ProjectObservation, ProjectStatus } from '../../types';
import { toBengaliNumber } from '../../utils/formatters';

interface DevelopmentProjectsScreenProps {
  projects: DevelopmentProject[];
  members: Member[];
  currentUser: Member;
  onAddObservation: (
    projectId: string,
    observation: {
      observationType: ProjectObservation['observationType'];
      summary: string;
      evidenceRef?: string;
    },
  ) => void;
  onAddOfficialResponse: (projectId: string, observationId: string, responseText: string) => void;
  onVerifyProjectRecord: (projectId: string) => void;
}

const STATUS_META: Record<ProjectStatus, { labelBn: string; labelEn: string; tone: string }> = {
  planned: { labelBn: 'পরিকল্পনাধীন', labelEn: 'Planned', tone: 'text-slate-600' },
  on_track: { labelBn: 'নির্ধারিত সময় অনুযায়ী চলমান', labelEn: 'On Track', tone: 'text-[#0d9488]' },
  delayed: { labelBn: 'সময়সূচিতে বিলম্বিত', labelEn: 'Delayed', tone: 'text-amber-700' },
  completed: { labelBn: 'সমাপ্ত / চূড়ান্ত ধাপ', labelEn: 'Completed', tone: 'text-emerald-700' },
  under_review: { labelBn: 'তথ্য পর্যালোচনাধীন', labelEn: 'Under Review', tone: 'text-blue-700' },
};

export const DevelopmentProjectsScreen: React.FC<DevelopmentProjectsScreenProps> = ({
  projects,
  members,
  currentUser,
  onAddObservation,
  onAddOfficialResponse,
  onVerifyProjectRecord,
}) => {
  const { lang } = useLanguage();
  const [divisionFilter, setDivisionFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | ProjectStatus>('all');
  const [selectedProjectId, setSelectedProjectId] = useState<string>(projects[0]?.id || 'dp1');

  // Observation form
  const [obsType, setObsType] = useState<ProjectObservation['observationType']>('progress_update');
  const [obsSummary, setObsSummary] = useState('');
  const [obsEvidence, setObsEvidence] = useState('');
  const [officialDrafts, setOfficialDrafts] = useState<Record<string, string>>({});

  const fmt = (v: number | string) => (lang === 'bn' ? toBengaliNumber(v) : String(v));
  const memberMap = useMemo(() => new Map(members.map((m) => [m.id, m])), [members]);

  const filteredProjects = useMemo(
    () =>
      projects.filter((p) => {
        if (divisionFilter !== 'all' && p.division !== divisionFilter) return false;
        if (statusFilter !== 'all' && p.status !== statusFilter) return false;
        return true;
      }),
    [projects, divisionFilter, statusFilter],
  );

  const activeProject =
    projects.find((p) => p.id === selectedProjectId) || filteredProjects[0] || projects[0];

  const isStewardOrAdmin = currentUser.role === 'admin' || currentUser.role === 'issue_steward';

  const handleObservationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProject || !obsSummary.trim()) return;
    onAddObservation(activeProject.id, {
      observationType: obsType,
      summary: obsSummary.trim(),
      evidenceRef: obsEvidence.trim() || undefined,
    });
    setObsSummary('');
    setObsEvidence('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Header & Neutrality / Non-Affiliation Disclaimer */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
            {lang === 'bn'
              ? 'জাতীয় উন্নয়ন প্রকল্প ও নাগরিক জবাবদিহিতা ড্যাশবোর্ড'
              : 'National Development Projects & Accountability Intelligence'}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {lang === 'bn'
              ? 'প্রকাশিত সরকারি প্রকল্প তথ্য, বাজেট, মাইলফলক এবং নাগরিকদের মাঠ-পর্যায়ের পর্যবেক্ষণ পৃথকভাবে উপস্থাপন।'
              : 'Transparent tracking of publicly disclosed project milestones alongside clearly separated community observations.'}
          </p>
        </div>

        <div className="p-3.5 rounded-xl bg-[#f7f9fb] border border-slate-200 flex items-start gap-2.5 text-xs text-slate-700">
          <Info className="w-4 h-4 text-[#0d9488] shrink-0 mt-0.5" />
          <span>
            {lang === 'bn'
              ? 'অস্বীকৃতি ও তথ্য নীতি: এটি কোনো সরকারি দপ্তরের দাপ্তরিক পোর্টাল নয়। প্রকাশিত সরকারি তথ্যসূত্র এবং নাগরিকদের মাঠ পর্যবেক্ষণ এখানে আলাদাভাবে দেখানো হয়েছে; যাচাইকৃত প্রমাণ ব্যতীত কোনো ব্যক্তি বা প্রতিষ্ঠানকে দোষী সাব্যস্ত করা হয় না।'
              : 'Disclaimer: This platform is an independent civic portal, not an official government entity. Disclosed official records and community observations are strictly separated; unverified allegations are never presented as proven misconduct.'}
          </span>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={divisionFilter}
            onChange={(e) => setDivisionFilter(e.target.value)}
            aria-label="বিভাগ ফিল্টার"
            className="h-9 px-3 rounded-xl border border-slate-200 bg-[#f7f9fb] text-xs font-semibold"
          >
            <option value="all">{lang === 'bn' ? 'সকল বিভাগ' : 'All Divisions'}</option>
            {Array.from(new Set(projects.map((p) => p.division))).map((div) => (
              <option key={div} value={div}>
                {div}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | ProjectStatus)}
            aria-label="অবস্থা ফিল্টার"
            className="h-9 px-3 rounded-xl border border-slate-200 bg-[#f7f9fb] text-xs font-semibold"
          >
            <option value="all">{lang === 'bn' ? 'সকল অবস্থা' : 'All Statuses'}</option>
            {Object.entries(STATUS_META).map(([k, v]) => (
              <option key={k} value={k}>
                {lang === 'bn' ? v.labelBn : v.labelEn}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Layout: Project List + Detailed Accountability View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left List */}
        <div className="lg:col-span-5 space-y-3">
          {filteredProjects.map((proj) => {
            const active = activeProject?.id === proj.id;
            const meta = STATUS_META[proj.status];
            return (
              <button
                key={proj.id}
                type="button"
                onClick={() => setSelectedProjectId(proj.id)}
                className={`w-full text-left bg-white rounded-2xl border p-4 sm:p-5 transition-colors cursor-pointer space-y-2.5 ${
                  active ? 'border-[#0d9488] ring-1 ring-[#0d9488]/30' : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-500">
                    {proj.division} · {proj.sector}
                  </span>
                  <span className={`font-bold ${meta.tone}`}>
                    {lang === 'bn' ? meta.labelBn : meta.labelEn}
                  </span>
                </div>
                <h2 className="text-sm sm:text-base font-bold text-[#0f172a] leading-snug">{proj.title}</h2>
                <div className="flex items-center justify-between text-xs text-slate-600 pt-1 tabular-nums">
                  <span>বাজেট: {fmt(proj.publishedBudgetCrBdt)} কোটি টাকা</span>
                  <span className="font-bold text-[#0f172a]">{fmt(proj.officialProgressPct)}% অগ্রগতি</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      proj.status === 'delayed' ? 'bg-amber-500' : 'bg-[#0d9488]'
                    }`}
                    style={{ width: `${proj.officialProgressPct}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>

        {/* Right Detail Panel */}
        {activeProject && (
          <div className="lg:col-span-7 space-y-5">
            {/* Section 1: Official Publicly Documented Project Record */}
            <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-bold text-[#0d9488]">প্রকাশিত সরকারি / প্রাতিষ্ঠানিক নথি</span>
                    <span>·</span>
                    <span>সূত্র: {activeProject.sourceReference}</span>
                  </div>
                  <h2 className="text-lg sm:text-xl font-bold text-[#0f172a] mt-1">{activeProject.title}</h2>
                </div>
                {isStewardOrAdmin && !activeProject.adminVerified && (
                  <button
                    type="button"
                    onClick={() => onVerifyProjectRecord(activeProject.id)}
                    className="h-8 px-3 rounded-lg bg-[#0d9488] text-white text-xs font-semibold cursor-pointer"
                  >
                    নথি যাচাই চিহ্নিত করুন
                  </button>
                )}
                {activeProject.adminVerified && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                    <ShieldCheck className="w-4 h-4" />
                    তথ্যসূত্র যাচাইকৃত
                  </span>
                )}
              </div>

              <p className="text-sm text-slate-700 leading-relaxed">{activeProject.objective}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-[#f7f9fb] border border-slate-200">
                  <span className="text-slate-500 block">অবস্থান ও এলাকা</span>
                  <span className="font-bold text-[#0f172a] flex items-center gap-1 mt-1">
                    <MapPin className="w-3.5 h-3.5 text-[#0d9488]" />
                    {activeProject.locationDetail} ({activeProject.district})
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-[#f7f9fb] border border-slate-200">
                  <span className="text-slate-500 block">প্রকাশিত বাজেট ও সময়সীমা</span>
                  <span className="font-bold text-[#0f172a] flex items-center gap-1 mt-1 tabular-nums">
                    <Calendar className="w-3.5 h-3.5 text-[#0d9488]" />
                    {fmt(activeProject.publishedBudgetCrBdt)} কোটি টাকা · {activeProject.timeline}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-[#f7f9fb] border border-slate-200">
                  <span className="text-slate-500 block">বাস্তবায়নকারী সংস্থা</span>
                  <span className="font-bold text-[#0f172a] flex items-center gap-1 mt-1">
                    <Building2 className="w-3.5 h-3.5 text-[#0d9488]" />
                    {activeProject.implementingOrg}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-[#f7f9fb] border border-slate-200">
                  <span className="text-slate-500 block">নিযুক্ত ঠিকাদার প্রতিষ্ঠান</span>
                  <span className="font-bold text-[#0f172a] flex items-center gap-1 mt-1">
                    <FileText className="w-3.5 h-3.5 text-[#0d9488]" />
                    {activeProject.contractorName}
                  </span>
                </div>
              </div>

              {/* Milestones */}
              <div className="pt-2 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#0f172a]">মাইলফলক ও নথিবদ্ধ অগ্রগতি</h3>
                  <span className="text-[11px] text-slate-500">
                    সর্বশেষ হালনাগাদ: {activeProject.lastOfficialRecordDate}
                  </span>
                </div>
                {activeProject.milestones.map((ms) => (
                  <div key={ms.id} className="p-3.5 rounded-xl border border-slate-200 bg-[#f7f9fb] space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-[#0f172a]">{ms.title}</span>
                      <span
                        className={`font-bold tabular-nums ${
                          ms.status === 'completed'
                            ? 'text-emerald-700'
                            : ms.status === 'delayed'
                              ? 'text-amber-700'
                              : 'text-[#0d9488]'
                        }`}
                      >
                        {fmt(ms.completionPct)}% · {ms.dueDate}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">{ms.officialNote}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Section 2: Community Observations & Official Clarification */}
            <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-[#0f172a]">
                    নাগরিক পর্যবেক্ষণ ও আনুষ্ঠানিক স্পষ্টীকরণ
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    এটি নাগরিকদের প্রদত্ত মাঠ-পর্যায়ের পর্যবেক্ষণ; প্রশাসনিক ও দাপ্তরিক উত্তর নিচে সংযুক্ত হয়।
                  </p>
                </div>
                <span className="text-xs font-bold text-[#0d9488] tabular-nums">
                  {fmt(activeProject.observations.length)} টি পর্যবেক্ষণ
                </span>
              </div>

              {/* Submit observation */}
              <form onSubmit={handleObservationSubmit} className="p-4 rounded-xl bg-[#f7f9fb] border border-slate-200 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <select
                    value={obsType}
                    onChange={(e) => setObsType(e.target.value as ProjectObservation['observationType'])}
                    className="h-9 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold"
                  >
                    <option value="progress_update">মাঠ পর্যায়ের অগ্রগতি তথ্য</option>
                    <option value="evidence">প্রমাণ / নথি সূত্র সংযোজন</option>
                    <option value="concern">নিরাপত্তা বা বিলম্ব সংক্রান্ত উদ্বেগ</option>
                    <option value="question">তথ্য ও স্পষ্টীকরণ প্রশ্ন</option>
                  </select>
                  <input
                    type="text"
                    value={obsEvidence}
                    onChange={(e) => setObsEvidence(e.target.value)}
                    placeholder="প্রমাণ সূত্র বা এলাকার অবস্থান (ঐচ্ছিক)"
                    className="h-9 px-3 rounded-xl border border-slate-200 bg-white text-xs"
                  />
                </div>
                <textarea
                  rows={2}
                  required
                  value={obsSummary}
                  onChange={(e) => setObsSummary(e.target.value)}
                  placeholder="তথ্যভিত্তিক ও গঠনমূলক নাগরিক পর্যবেক্ষণ লিখুন..."
                  className="w-full p-3 rounded-xl border border-slate-200 bg-white text-xs"
                />
                <button
                  type="submit"
                  className="h-9 px-4 rounded-xl bg-[#0d9488] hover:bg-teal-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <MessageSquarePlus className="w-3.5 h-3.5" />
                  পর্যবেক্ষণ যুক্ত করুন
                </button>
              </form>

              <div className="space-y-3">
                {activeProject.observations.map((obs) => {
                  const author = memberMap.get(obs.authorId);
                  return (
                    <div key={obs.id} className="p-4 rounded-xl border border-slate-200 space-y-2.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-[#0f172a]">
                          {author?.name || 'নাগরিক সদস্য'} ·{' '}
                          <span className="text-[#0d9488]">
                            {obs.observationType === 'progress_update'
                              ? 'মাঠ অগ্রগতি'
                              : obs.observationType === 'evidence'
                                ? 'প্রমাণ সংযুক্ত'
                                : obs.observationType === 'concern'
                                  ? 'সতর্কতা / উদ্বেগ'
                                  : 'প্রশ্ন'}
                          </span>
                        </span>
                        <span className="text-slate-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {obs.createdAt}
                        </span>
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed">{obs.summary}</p>
                      {obs.evidenceRef && (
                        <p className="text-[11px] text-slate-500">তথ্যসূত্র: {obs.evidenceRef}</p>
                      )}

                      {obs.officialResponse ? (
                        <div className="p-3 rounded-xl bg-teal-50/50 border border-teal-200 text-xs space-y-1">
                          <div className="flex items-center gap-1.5 font-bold text-[#0d9488]">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            দাপ্তরিক / তদারকি উত্তর ({obs.officialResponse.responderOrg})
                          </div>
                          <p className="text-slate-700">{obs.officialResponse.text}</p>
                        </div>
                      ) : (
                        isStewardOrAdmin && (
                          <div className="flex gap-2 pt-1">
                            <input
                              type="text"
                              value={officialDrafts[obs.id] || ''}
                              onChange={(e) =>
                                setOfficialDrafts((p) => ({ ...p, [obs.id]: e.target.value }))
                              }
                              placeholder="তদারকি/সংশোধন উত্তর লিখুন..."
                              className="flex-1 h-8 px-3 rounded-lg border border-slate-200 bg-[#f7f9fb] text-xs"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const text = officialDrafts[obs.id]?.trim();
                                if (!text) return;
                                onAddOfficialResponse(activeProject.id, obs.id, text);
                                setOfficialDrafts((p) => ({ ...p, [obs.id]: '' }));
                              }}
                              className="h-8 px-3 rounded-lg bg-[#0f172a] text-white text-xs font-semibold cursor-pointer"
                            >
                              উত্তর দিন
                            </button>
                          </div>
                        )
                      )}
                    </div>
                  );
                })}
                {activeProject.observations.length === 0 && (
                  <p className="text-xs text-slate-500 py-3 text-center">
                    এই প্রকল্পে এখনো কোনো নাগরিক পর্যবেক্ষণ যুক্ত হয়নি।
                  </p>
                )}
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
};
