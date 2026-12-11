import React, { useState } from 'react';
import {
  Briefcase,
  Calendar,
  CheckCircle2,
  FlaskConical,
  GraduationCap,
  HeartHandshake,
  Info,
  Landmark,
  MapPin,
  Search,
  Users,
} from 'lucide-react';
import { useLanguage } from '../../i18n/translations';
import {
  AppScreen,
  CareerOpportunity,
  CitizenServiceItem,
  ResearchCollaborationItem,
  ScholarshipItem,
  SocialInitiative,
} from '../../types';
import { toBengaliNumber } from '../../utils/formatters';

interface CitizenServicesHubScreenProps {
  activeHub: 'citizen_services' | 'business_career' | 'education_research' | 'social_services';
  services: CitizenServiceItem[];
  careers: CareerOpportunity[];
  scholarships: ScholarshipItem[];
  researchCollaborations: ResearchCollaborationItem[];
  socialInitiatives: SocialInitiative[];
  onNavigate: (screen: AppScreen) => void;
  onToggleJoinInitiative: (id: string) => void;
  onExpressInterest: (label: string) => void;
}

export const CitizenServicesHubScreen: React.FC<CitizenServicesHubScreenProps> = ({
  activeHub,
  services,
  careers,
  scholarships,
  researchCollaborations,
  socialInitiatives,
  onNavigate,
  onToggleJoinInitiative,
  onExpressInterest,
}) => {
  const { lang } = useLanguage();
  const [query, setQuery] = useState('');

  const fmt = (v: number | string) => (lang === 'bn' ? toBengaliNumber(v) : String(v));
  const q = query.trim().toLowerCase();

  const hubTabs: Array<{ id: typeof activeHub; label: string; icon: React.ReactNode }> = [
    { id: 'citizen_services', label: lang === 'bn' ? 'নাগরিক সেবা' : 'Citizen Services', icon: <Landmark className="w-4 h-4" /> },
    { id: 'business_career', label: lang === 'bn' ? 'ব্যবসা ও ক্যারিয়ার' : 'Business & Career', icon: <Briefcase className="w-4 h-4" /> },
    { id: 'education_research', label: lang === 'bn' ? 'শিক্ষা ও গবেষণা' : 'Education & Research', icon: <GraduationCap className="w-4 h-4" /> },
    { id: 'social_services', label: lang === 'bn' ? 'সামাজিক সেবা' : 'Social Services', icon: <HeartHandshake className="w-4 h-4" /> },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-6 space-y-6">
      {/* Header + Hub Switcher */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
              {activeHub === 'citizen_services'
                ? lang === 'bn'
                  ? 'নাগরিক সেবা সহায়িকা ও তথ্য কেন্দ্র'
                  : 'Citizen Services Guide & Information Hub'
                : activeHub === 'business_career'
                  ? lang === 'bn'
                    ? 'ব্যবসা, উদ্যোক্তা ও ক্যারিয়ার সুযোগ হাব'
                    : 'Business, Entrepreneurship & Career Hub'
                  : activeHub === 'education_research'
                    ? lang === 'bn'
                      ? 'শিক্ষা, বৃত্তি ও গবেষণা সহযোগিতা কেন্দ্র'
                      : 'Education, Scholarships & Research Collaboration'
                    : lang === 'bn'
                      ? 'সামাজিক সেবা ও স্বেচ্ছাসেবী উদ্যোগ'
                      : 'Social Services & Volunteering Initiatives'}
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              {activeHub === 'citizen_services'
                ? lang === 'bn'
                  ? 'সাধারণ নাগরিক সেবার ধাপ, প্রয়োজনীয় কাগজপত্র ও দিকনির্দেশনা'
                  : 'Step-by-step civic service checklists, required documents, and guidance'
                : activeHub === 'business_career'
                  ? lang === 'bn'
                    ? 'ফেলোশিপ, ক্ষুদ্র উদ্যোক্তা তহবিল এবং দক্ষতাভিত্তিক কর্মসংস্থান'
                    : 'Fellowships, MSME funding pathways, and skill-based career opportunities'
                  : activeHub === 'education_research'
                    ? lang === 'bn'
                      ? 'উচ্চশিক্ষা বৃত্তি, শিক্ষক প্রশিক্ষণ এবং যৌথ গবেষণা প্রকল্প'
                      : 'Higher-education scholarships, educator training, and joint research'
                    : lang === 'bn'
                      ? 'জেলাভিত্তিক স্বেচ্ছাসেবী স্বাস্থ্য, পরিবেশ ও মানবিক সহায়তা কার্যক্রম'
                      : 'District-based volunteering, environmental, and welfare initiatives'}
            </p>
          </div>
          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={lang === 'bn' ? 'বিষয় বা জেলা খুঁজুন...' : 'Search topic or district...'}
              className="w-full h-10 pl-10 pr-4 rounded-xl border border-slate-200 bg-[#f7f9fb] text-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-1 bg-[#f2f4f6] p-1 rounded-xl">
          {hubTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onNavigate(tab.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                activeHub === tab.id ? 'bg-white text-[#0f172a] shadow-sm' : 'text-slate-600 hover:text-[#0f172a]'
              }`}
            >
              <span className="text-[#0d9488]">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* HUB 1: Citizen Services */}
      {activeHub === 'citizen_services' && (
        <div className="space-y-4">
          <div className="p-3.5 rounded-xl bg-white border border-slate-200 flex items-start gap-2.5 text-xs text-slate-700">
            <Info className="w-4 h-4 text-[#0d9488] shrink-0 mt-0.5" />
            <span>
              {lang === 'bn'
                ? 'এটি নাগরিক তথ্য সহায়িকা মডিউল (সরকারি কোনো দপ্তরের বিকল্প নয়)। প্রয়োজনীয় কাগজপত্র প্রস্তুত করে সংশ্লিষ্ট দপ্তরের অনুমোদিত সেবাকেন্দ্রে আবেদন করুন।'
                : 'This is an informational citizen guide (not an official government portal). Prepare the required documents and apply through the authorized office.'}
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {services
              .filter(
                (s) =>
                  !q ||
                  s.title.toLowerCase().includes(q) ||
                  s.category.toLowerCase().includes(q) ||
                  s.department.toLowerCase().includes(q),
              )
              .map((srv) => (
                <div key={srv.id} className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-2.5">
                    <span className="text-[11px] font-bold text-[#0d9488]">{srv.category}</span>
                    <h2 className="text-base font-bold text-[#0f172a] leading-snug">{srv.title}</h2>
                    <p className="text-xs text-slate-500">{srv.department}</p>
                    <p className="text-xs text-slate-700 leading-relaxed">{srv.stepsSummary}</p>
                    <div className="pt-2 border-t border-slate-100">
                      <p className="text-[11px] font-bold text-[#0f172a] mb-1">প্রয়োজনীয় কাগজপত্র:</p>
                      <ul className="text-xs text-slate-600 list-disc pl-4 space-y-0.5">
                        {srv.requiredDocs.map((doc) => (
                          <li key={doc}>{doc}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <div className="pt-3 border-t border-slate-100 space-y-2">
                    <p className="text-[11px] text-slate-500">সম্ভাব্য সময়: {srv.processingTime}</p>
                    <button
                      type="button"
                      onClick={() => onNavigate('ai_assistant')}
                      className="w-full h-9 rounded-xl border border-slate-200 bg-[#f7f9fb] hover:bg-[#f2f4f6] text-xs font-semibold text-[#0f172a] cursor-pointer"
                    >
                      AI সহায়কের কাছে বিস্তারিত জানুন
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* HUB 2: Business & Career */}
      {activeHub === 'business_career' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {careers
            .filter(
              (c) =>
                !q ||
                c.title.toLowerCase().includes(q) ||
                c.district.toLowerCase().includes(q) ||
                c.skillsRequired.some((sk) => sk.toLowerCase().includes(q)),
            )
            .map((item) => (
              <div key={item.id} className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-bold text-[#0d9488]">
                      {item.type === 'fellowship'
                        ? 'ফেলোশিপ'
                        : item.type === 'entrepreneurship'
                          ? 'উদ্যোক্তা সহায়তা'
                          : 'চাকরি'}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {item.district}
                    </span>
                  </div>
                  <h2 className="text-base font-bold text-[#0f172a]">{item.title}</h2>
                  <p className="text-xs text-slate-600">{item.organization}</p>
                  <p className="text-xs font-semibold text-[#0f172a] pt-1">{item.compensationOrGrant}</p>
                  <p className="text-[11px] text-slate-500">দক্ষতা: {item.skillsRequired.join(' · ')}</p>
                </div>
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-500 flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    শেষ তারিখ: {item.deadline}
                  </span>
                  <button
                    type="button"
                    onClick={() => onExpressInterest(item.title)}
                    className="h-8 px-3 rounded-lg bg-[#0f172a] hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
                  >
                    আগ্রহ জানান
                  </button>
                </div>
              </div>
            ))}
        </div>
      )}

      {/* HUB 3: Education & Research */}
      {activeHub === 'education_research' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 space-y-4">
            <h2 className="text-base font-bold text-[#0f172a] flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-[#0d9488]" />
              বৃত্তি ও প্রশিক্ষণ ফেলোশিপ
            </h2>
            {scholarships
              .filter((s) => !q || s.title.toLowerCase().includes(q) || s.field.toLowerCase().includes(q))
              .map((sc) => (
                <div key={sc.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2.5">
                  <p className="text-xs font-bold text-[#0d9488]">{sc.field}</p>
                  <h3 className="text-base font-bold text-[#0f172a]">{sc.title}</h3>
                  <p className="text-xs text-slate-600">{sc.provider}</p>
                  <p className="text-xs text-slate-700 leading-relaxed">{sc.eligibility}</p>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                    <span className="text-slate-500">আবেদনের শেষ সময়: {sc.deadline}</span>
                    <button
                      type="button"
                      onClick={() => onExpressInterest(sc.title)}
                      className="h-8 px-3 rounded-lg bg-[#0d9488] text-white font-semibold cursor-pointer"
                    >
                      আবেদন তথ্য সংরক্ষণ
                    </button>
                  </div>
                </div>
              ))}
          </div>

          <div className="lg:col-span-6 space-y-4">
            <h2 className="text-base font-bold text-[#0f172a] flex items-center gap-2">
              <FlaskConical className="w-4 h-4 text-[#0d9488]" />
              চলমান গবেষণা সহযোগিতা প্রকল্প
            </h2>
            {researchCollaborations.map((col) => (
              <div key={col.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2.5">
                <p className="text-xs font-bold text-[#0d9488]">{col.domain}</p>
                <h3 className="text-base font-bold text-[#0f172a]">{col.title}</h3>
                <p className="text-xs text-slate-600">{col.leadInstitution}</p>
                <p className="text-xs text-slate-700 leading-relaxed">{col.summary}</p>
                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                  <span className="text-slate-500 tabular-nums">
                    অংশগ্রহণকারী: {fmt(col.participantsCount)} জন · {col.region}
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigate('knowledge_graph')}
                    className="font-semibold text-[#0d9488] hover:underline cursor-pointer"
                  >
                    জ্ঞান গ্রাফে দেখুন
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* HUB 4: Social Services */}
      {activeHub === 'social_services' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {socialInitiatives
            .filter(
              (si) =>
                !q ||
                si.title.toLowerCase().includes(q) ||
                si.district.toLowerCase().includes(q) ||
                si.category.toLowerCase().includes(q),
            )
            .map((si) => {
              const pct = Math.min(100, Math.round((si.volunteersJoined / si.volunteersNeeded) * 100));
              return (
                <div key={si.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-bold text-[#0d9488]">{si.category}</span>
                    <span>{si.district}</span>
                  </div>
                  <h2 className="text-base font-bold text-[#0f172a]">{si.title}</h2>
                  <p className="text-xs text-slate-600">{si.organizer} · সময়সূচি: {si.schedule}</p>
                  <p className="text-xs text-slate-700 leading-relaxed">{si.description}</p>
                  <div className="space-y-1.5 pt-1">
                    <div className="flex items-center justify-between text-xs tabular-nums">
                      <span className="text-slate-600 flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-[#0d9488]" />
                        স্বেচ্ছাসেবক যুক্ত হয়েছেন: {fmt(si.volunteersJoined)} / {fmt(si.volunteersNeeded)} জন
                      </span>
                      <span className="font-bold text-[#0f172a]">{fmt(pct)}%</span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-[#0d9488] rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleJoinInitiative(si.id)}
                    className={`w-full h-9 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                      si.isJoined
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-[#0f172a] hover:bg-slate-800 text-white'
                    }`}
                  >
                    {si.isJoined ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        স্বেচ্ছাসেবক হিসেবে যুক্ত আছেন
                      </>
                    ) : (
                      'স্বেচ্ছাসেবক হিসেবে যোগ দিন'
                    )}
                  </button>
                </div>
              );
            })}
        </div>
      )}
    </div>
  );
};
