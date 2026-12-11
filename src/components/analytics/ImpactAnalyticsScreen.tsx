import React from 'react';
import {
  AlertTriangle,
  BarChart3,
  Briefcase,
  CheckCircle2,
  Lightbulb,
  MapPin,
  Megaphone,
  Users,
} from 'lucide-react';
import { useLanguage } from '../../i18n/translations';
import { computeImpactAnalytics } from '../../services/apiContract';
import {
  CivicCampaign,
  CivicIssue,
  CommunityGroup,
  ContentReport,
  DirectMessage,
  Member,
  ModerationAppeal,
  Post,
} from '../../types';
import { toBengaliNumber } from '../../utils/formatters';

interface ImpactAnalyticsScreenProps {
  members: Member[];
  issues: CivicIssue[];
  campaigns: CivicCampaign[];
  groups: CommunityGroup[];
  posts: Post[];
  reports: ContentReport[];
  appeals: ModerationAppeal[];
  messages: DirectMessage[];
}

export const ImpactAnalyticsScreen: React.FC<ImpactAnalyticsScreenProps> = ({
  members,
  issues,
  campaigns,
  groups,
  posts,
  reports,
  appeals,
  messages,
}) => {
  const { lang } = useLanguage();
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

  const maxDistrictScore = Math.max(
    1,
    ...analytics.districtEngagement.map((d) => d.score),
  );
  const maxProfessionCount = Math.max(
    1,
    ...analytics.professionBreakdown.map((p) => p.count),
  );

  const resolutionRate =
    analytics.totalIssues > 0
      ? Math.round((analytics.resolvedIssues / analytics.totalIssues) * 100)
      : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-6 space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
            {lang === 'bn' ? 'সামগ্রিক কমিউনিটি প্রভাব বিশ্লেষণ' : 'Community Impact Analytics'}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {lang === 'bn'
              ? 'নাগরিক সমস্যা সমাধান, প্রচারাভিযান, আঞ্চলিক সক্রিয়তা ও পেশাজীবী অংশগ্রহণের বাস্তব পরিসংখ্যান'
              : 'Live metrics across civic issue resolution, campaigns, regional activity, and professional engagement'}
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0d9488] shrink-0">
          <BarChart3 className="w-4 h-4" />
          {lang === 'bn' ? 'সরাসরি তথ্য-ভিত্তিক প্রতিবেদন' : 'Live Data Report'}
        </span>
      </div>

      {/* 6 Primary Impact KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">মোট প্রতিবেদিত সমস্যা</span>
            <AlertTriangle className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-[#0f172a] tabular-nums mt-2">
            {toBengaliNumber(analytics.totalIssues)}
          </p>
          <p className="text-xs text-slate-500 mt-1">জাতীয়, আঞ্চলিক ও স্থানীয় পর্যায়ে</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">মোট প্রস্তাবিত সমাধান</span>
            <Lightbulb className="w-4 h-4 text-[#0d9488]" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-[#0f172a] tabular-nums mt-2">
            {toBengaliNumber(analytics.totalSolutions)}
          </p>
          <p className="text-xs text-slate-500 mt-1">নাগরিক ও বিশেষজ্ঞদের পরিকল্পনা</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">সমাধানকৃত সমস্যা</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-[#0f172a] tabular-nums mt-2">
            {toBengaliNumber(analytics.resolvedIssues)} ({toBengaliNumber(resolutionRate)}%)
          </p>
          <p className="text-xs text-slate-500 mt-1">সফলভাবে নিষ্পত্তিকৃত</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">সক্রিয় প্রচারাভিযান ও জরিপ</span>
            <Megaphone className="w-4 h-4 text-[#0d9488]" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-[#0f172a] tabular-nums mt-2">
            {toBengaliNumber(analytics.activeCampaigns)}
          </p>
          <p className="text-xs text-slate-500 mt-1">চলমান নাগরিক উদ্যোগ</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">কমিউনিটি অংশগ্রহণ</span>
            <Users className="w-4 h-4 text-[#0f172a]" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-[#0f172a] tabular-nums mt-2">
            {toBengaliNumber(analytics.totalParticipation)}
          </p>
          <p className="text-xs text-slate-500 mt-1">সমর্থন, ভোট, প্রস্তাব ও মতামত</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">পেশাজীবী সদস্য ও গ্রুপ</span>
            <Briefcase className="w-4 h-4 text-[#0d9488]" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-[#0f172a] tabular-nums mt-2">
            {toBengaliNumber(analytics.totalMembers)} / {toBengaliNumber(analytics.totalGroups)}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            যাচাইকৃত সদস্য: {toBengaliNumber(analytics.verifiedMembers)} জন
          </p>
        </div>
      </div>

      {/* District-wise & Profession-wise Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-[#0d9488]" />
            <h2 className="text-base sm:text-lg font-bold text-[#0f172a]">জেলাভিত্তিক নাগরিক অংশগ্রহণ</h2>
          </div>

          <div className="space-y-4">
            {analytics.districtEngagement.map((row) => {
              const pct = Math.round((row.score / maxDistrictScore) * 100);
              return (
                <div key={row.district} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs sm:text-sm">
                    <span className="font-bold text-[#0f172a]">{row.district}</span>
                    <span className="text-xs text-slate-500 tabular-nums">
                      সদস্য {toBengaliNumber(row.members)} · সমস্যা {toBengaliNumber(row.issues)} · উদ্যোগ{' '}
                      {toBengaliNumber(row.campaigns)}
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-[#f2f4f6] overflow-hidden">
                    <div
                      className="h-full bg-[#0d9488] rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
          <div className="flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-[#0f172a]" />
            <h2 className="text-base sm:text-lg font-bold text-[#0f172a]">পেশাভিত্তিক সদস্য পরিসংখ্যান</h2>
          </div>

          <div className="space-y-3.5">
            {analytics.professionBreakdown.map((item) => {
              const pct = Math.round((item.count / maxProfessionCount) * 100);
              return (
                <div key={item.profession} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#0f172a] truncate">{item.profession}</span>
                    <span className="font-bold text-[#0d9488] tabular-nums shrink-0">
                      {toBengaliNumber(item.count)} জন
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#f2f4f6] overflow-hidden">
                    <div
                      className="h-full bg-[#0f172a] rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
