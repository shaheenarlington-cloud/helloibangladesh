import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  BarChart3,
  Bot,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Filter,
  Loader2,
  MapPin,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { useLanguage } from '../../i18n/translations';
import { requestAiIntelligenceInsights } from '../../services/apiContract';
import {
  AiIntelligenceResult,
  CivicCampaign,
  CivicIssue,
  DivisionAnalyticsRow,
  HistoricalTrendPoint,
  Member,
} from '../../types';
import { toBengaliNumber } from '../../utils/formatters';

interface IntelligenceDashboardScreenProps {
  divisions: DivisionAnalyticsRow[];
  historicalTrends: HistoricalTrendPoint[];
  issues: CivicIssue[];
  members: Member[];
  campaigns: CivicCampaign[];
  currentUser: Member;
  aiInsightsEnabled: boolean;
  onLogAiActivity: (
    feature: 'insights',
    inputSummary: string,
    outputSummary: string,
  ) => void;
}

export const IntelligenceDashboardScreen: React.FC<IntelligenceDashboardScreenProps> = ({
  divisions,
  historicalTrends,
  issues,
  members,
  campaigns,
  currentUser,
  aiInsightsEnabled,
  onLogAiActivity,
}) => {
  const { lang } = useLanguage();
  const [selectedDivisionName, setSelectedDivisionName] = useState<string>(divisions[0]?.division || 'ঢাকা');
  const [selectedDistrictName, setSelectedDistrictName] = useState<string>('all');
  const [reportCategoryFilter, setReportCategoryFilter] = useState<string>('all');
  const [aiResult, setAiResult] = useState<AiIntelligenceResult | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  const fmt = (v: number | string) => (lang === 'bn' ? toBengaliNumber(v) : String(v));

  const selectedDivision = useMemo(
    () => divisions.find((d) => d.division === selectedDivisionName) || divisions[0],
    [divisions, selectedDivisionName],
  );

  const selectedDistrictObj = useMemo(() => {
    if (!selectedDivision || selectedDistrictName === 'all') return null;
    return selectedDivision.districts.find((dist) => dist.district === selectedDistrictName) || null;
  }, [selectedDivision, selectedDistrictName]);

  const nationalTotals = useMemo(() => {
    const reported = divisions.reduce((s, d) => s + d.reportedIssues, 0);
    const resolved = divisions.reduce((s, d) => s + d.resolvedIssues, 0);
    const citizens = divisions.reduce((s, d) => s + d.activeCitizens, 0);
    const resolutionRate = reported > 0 ? Math.round((resolved / reported) * 100) : 0;
    return { reported, resolved, citizens, resolutionRate };
  }, [divisions]);

  const categoryBreakdown = useMemo(() => {
    const map = new Map<string, { total: number; resolved: number }>();
    for (const iss of issues) {
      if (reportCategoryFilter !== 'all' && iss.category !== reportCategoryFilter) continue;
      const cur = map.get(iss.category) || { total: 0, resolved: 0 };
      cur.total += 1;
      if (iss.status === 'resolved' || iss.status === 'closed') cur.resolved += 1;
      map.set(iss.category, cur);
    }
    return Array.from(map.entries()).map(([category, counts]) => ({
      category,
      ...counts,
      rate: counts.total > 0 ? Math.round((counts.resolved / counts.total) * 100) : 0,
    }));
  }, [issues, reportCategoryFilter]);

  const professionStats = useMemo(() => {
    const map = new Map<string, number>();
    for (const m of members.filter((x) => x.status === 'approved')) {
      map.set(m.profession, (map.get(m.profession) || 0) + 1);
    }
    return Array.from(map.entries()).map(([profession, count]) => ({ profession, count }));
  }, [members]);

  const canExport =
    currentUser.role === 'admin' ||
    currentUser.role === 'moderator' ||
    currentUser.role === 'issue_steward';

  const handleExport = (format: 'csv' | 'json') => {
    const rows = divisions.map((d) => ({
      division: d.division,
      reportedIssues: d.reportedIssues,
      resolvedIssues: d.resolvedIssues,
      resolutionRatePct: Math.round((d.resolvedIssues / Math.max(1, d.reportedIssues)) * 100),
      activeCitizensAnonymizedCount: d.activeCitizens,
      topCategory: d.topCategory,
      monthlyTrendDeltaPct: d.monthlyTrendDeltaPct,
    }));

    const content =
      format === 'json'
        ? JSON.stringify(
            {
              generatedAt: new Date().toISOString(),
              privacyNote: 'Aggregated & anonymized community data only; zero PII included.',
              divisionAnalytics: rows,
              historicalTrends,
            },
            null,
            2,
          )
        : [
            'Division,ReportedIssues,ResolvedIssues,ResolutionRatePct,ActiveCitizensCount,TopCategory,MonthlyTrendPct',
            ...rows.map(
              (r) =>
                `"${r.division}",${r.reportedIssues},${r.resolvedIssues},${r.resolutionRatePct},${r.activeCitizensAnonymizedCount},"${r.topCategory}",${r.monthlyTrendDeltaPct}`,
            ),
          ].join('\n');

    const blob = new Blob([content], {
      type: format === 'json' ? 'application/json;charset=utf-8' : 'text/csv;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `bangladesh-civic-intelligence-report.${format}`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleGenerateAiInsights = async () => {
    setAiError('');
    setAiLoading(true);
    try {
      const aggregatedMetrics = {
        scope: selectedDivision.division,
        nationalTotals,
        divisionBreakdown: divisions.map((d) => ({
          division: d.division,
          reported: d.reportedIssues,
          resolved: d.resolvedIssues,
          topCategory: d.topCategory,
          trendDeltaPct: d.monthlyTrendDeltaPct,
        })),
        campaignsTotal: campaigns.length,
        historicalTrends,
      };
      const result = await requestAiIntelligenceInsights({
        aggregatedMetrics,
        language: lang,
      });
      setAiResult(result);
      onLogAiActivity(
        'insights',
        `বিভাগভিত্তিক সামষ্টিক বিশ্লেষণ (${selectedDivision.division})`,
        result.summary.slice(0, 120),
      );
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'AI বিশ্লেষণ তৈরি করা যায়নি।');
    } finally {
      setAiLoading(false);
    }
  };

  const maxTrendValue = Math.max(...historicalTrends.map((t) => t.reportedIssues), 1);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Header + Data Transparency Notice */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
              {lang === 'bn'
                ? 'জাতীয় ডিজিটাল ইন্টেলিজেন্স ও সিদ্ধান্ত সহায়তা ব্যবস্থা'
                : 'National Digital Intelligence & Decision Support System'}
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              {lang === 'bn'
                ? 'বিভাগ, জেলা ও উপজেলা পর্যায়ের সামষ্টিক এবং নামহীন নাগরিক অংশগ্রহণ তথ্য — ব্যক্তিগত কোনো তথ্য এখানে প্রদর্শিত হয় না।'
                : 'Aggregated and anonymized division, district, and upazila civic intelligence with zero exposure of private member data.'}
            </p>
          </div>
          {canExport && (
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleExport('csv')}
                className="h-9 px-3.5 rounded-xl border border-slate-200 bg-[#f7f9fb] hover:bg-[#f2f4f6] text-xs font-semibold text-[#0f172a] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-[#0d9488]" />
                {lang === 'bn' ? 'CSV প্রতিবেদন ডাউনলোড' : 'Export CSV Report'}
              </button>
              <button
                type="button"
                onClick={() => handleExport('json')}
                className="h-9 px-3.5 rounded-xl bg-[#0f172a] hover:bg-slate-800 text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[#5eead4]" />
                {lang === 'bn' ? 'JSON রপ্তানি' : 'Export JSON'}
              </button>
            </div>
          )}
        </div>

        {/* Evidence Distinction Legend (Zero-pill clean legend) */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-3 border-t border-slate-100 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
            <CheckCircle2 className="w-3.5 h-3.5" />
            {lang === 'bn' ? 'যাচাইকৃত সামষ্টিক তথ্য (Observed)' : 'Verified Aggregated Data'}
          </span>
          <span className="text-slate-300">·</span>
          <span className="inline-flex items-center gap-1.5 font-semibold text-amber-700">
            <Activity className="w-3.5 h-3.5" />
            {lang === 'bn' ? 'পরিসংখ্যানগত বেসলাইন অনুমান (Estimate)' : 'Statistical Baseline Estimate'}
          </span>
          <span className="text-slate-300">·</span>
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#0d9488]">
            <Sparkles className="w-3.5 h-3.5" />
            {lang === 'bn' ? 'AI-সহায়তাপ্রাপ্ত পরামর্শ (প্রতিষ্ঠিত সত্য নয়)' : 'AI-Assisted Advisory Insight'}
          </span>
        </div>
      </div>

      {/* National KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <p className="text-xs font-semibold text-slate-500">
            {lang === 'bn' ? 'সক্রিয় নাগরিক (সামষ্টিক, নামহীন)' : 'Active Citizens (Anonymized)'}
          </p>
          <p className="text-3xl font-bold text-[#0f172a] mt-2 tabular-nums">
            {fmt(nationalTotals.citizens)}
          </p>
          <p className="text-xs text-emerald-700 mt-1 font-medium">
            {lang === 'bn' ? '৮টি বিভাগ জুড়ে নথিভুক্ত' : 'Across all 8 divisions'}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <p className="text-xs font-semibold text-slate-500">
            {lang === 'bn' ? 'মোট নাগরিক সমস্যা (অবকাঠামো ও সেবা)' : 'Reported Civic Issues'}
          </p>
          <p className="text-3xl font-bold text-[#0f172a] mt-2 tabular-nums">
            {fmt(nationalTotals.reported)}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {lang === 'bn' ? 'যাচাইকৃত প্ল্যাটফর্ম রেকর্ড' : 'Observed platform records'}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <p className="text-xs font-semibold text-slate-500">
            {lang === 'bn' ? 'সমাধান ও নিষ্পত্তি হার' : 'Problem Resolution Rate'}
          </p>
          <p className="text-3xl font-bold text-[#0d9488] mt-2 tabular-nums">
            {fmt(nationalTotals.resolutionRate)}%
          </p>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            {fmt(nationalTotals.resolved)} / {fmt(nationalTotals.reported)}{' '}
            {lang === 'bn' ? 'টি সমস্যা নিষ্পন্ন' : 'resolved'}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <p className="text-xs font-semibold text-slate-500">
            {lang === 'bn' ? 'চলমান জনপরামর্শ ও জরিপ' : 'Public Consultations'}
          </p>
          <p className="text-3xl font-bold text-[#0f172a] mt-2 tabular-nums">
            {fmt(campaigns.length)}
          </p>
          <p className="text-xs text-[#0d9488] mt-1 font-medium tabular-nums">
            {fmt(campaigns.reduce((s, c) => s + c.participantsCount, 0))}{' '}
            {lang === 'bn' ? 'জন অংশগ্রহণকারী' : 'participants'}
          </p>
        </div>
      </div>

      {/* Geographic Visualization + Division/District/Upazila Drill-down */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Stylized SVG Bangladesh Division Map */}
        <section className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#0f172a]">
                {lang === 'bn' ? 'ভৌগোলিক বিভাগীয় মানচিত্র' : 'Geographic Division Visualizer'}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {lang === 'bn'
                  ? 'উপজেলা পর্যায়ের বিশ্লেষণ দেখতে একটি বিভাগ নির্বাচন করুন'
                  : 'Select a division node to inspect district and upazila metrics'}
              </p>
            </div>
            <MapPin className="w-4 h-4 text-[#0d9488]" />
          </div>

          <div className="relative bg-[#f7f9fb] rounded-2xl border border-slate-200 p-3">
            <svg viewBox="0 0 100 95" className="w-full h-72 select-none" role="img" aria-label="বাংলাদেশ বিভাগীয় মানচিত্র">
              {/* Stylized national boundary silhouette */}
              <path
                d="M24,10 L42,12 L52,22 L76,25 L88,36 L78,52 L84,78 L72,88 L64,68 L48,82 L30,78 L20,58 L18,32 Z"
                fill="#e2e8f0"
                stroke="#cbd5e1"
                strokeWidth="1.2"
              />
              {divisions.map((div) => {
                const isSelected = div.division === selectedDivision.division;
                const radius = Math.min(8, Math.max(4.5, Math.sqrt(div.reportedIssues) * 0.55));
                return (
                  <g
                    key={div.division}
                    onClick={() => {
                      setSelectedDivisionName(div.division);
                      setSelectedDistrictName('all');
                    }}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={div.mapX}
                      cy={div.mapY}
                      r={radius + (isSelected ? 1.8 : 0)}
                      fill={isSelected ? '#0f172a' : '#0d9488'}
                      fillOpacity={isSelected ? 0.95 : 0.8}
                      stroke="#ffffff"
                      strokeWidth="1.4"
                    />
                    <text
                      x={div.mapX}
                      y={div.mapY + radius + 4.5}
                      textAnchor="middle"
                      fontSize="3.8"
                      fontWeight={isSelected ? '700' : '600'}
                      fill="#0f172a"
                    >
                      {lang === 'bn' ? div.division : div.divisionEn}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2">
            {divisions.map((d) => {
              const active = d.division === selectedDivision.division;
              return (
                <button
                  key={d.division}
                  type="button"
                  onClick={() => {
                    setSelectedDivisionName(d.division);
                    setSelectedDistrictName('all');
                  }}
                  className={`px-3 py-2 rounded-xl text-left text-xs transition-colors cursor-pointer border ${
                    active
                      ? 'bg-[#0f172a] text-white border-[#0f172a]'
                      : 'bg-[#f7f9fb] text-[#0f172a] border-slate-200 hover:bg-[#f2f4f6]'
                  }`}
                >
                  <div className="font-bold">{lang === 'bn' ? d.division : d.divisionEn}</div>
                  <div className={`text-[11px] tabular-nums mt-0.5 ${active ? 'text-slate-300' : 'text-slate-500'}`}>
                    {fmt(d.reportedIssues)} {lang === 'bn' ? 'সমস্যা' : 'issues'} · +{fmt(d.monthlyTrendDeltaPct)}%
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Drill-Down Panel: Division -> District -> Upazila */}
        <section className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-[#0f172a]">
                {lang === 'bn'
                  ? `${selectedDivision.division} বিভাগ — জেলা ও উপজেলা বিশ্লেষণ`
                  : `${selectedDivision.divisionEn} Division — District & Upazila Drill-down`}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {lang === 'bn' ? 'প্রধান খাত:' : 'Top category:'}{' '}
                <span className="font-semibold text-[#0d9488]">{selectedDivision.topCategory}</span>
              </p>
            </div>
            <select
              value={selectedDistrictName}
              onChange={(e) => setSelectedDistrictName(e.target.value)}
              aria-label="জেলা নির্বাচন করুন"
              className="h-9 px-3 rounded-xl border border-slate-200 bg-[#f7f9fb] text-xs font-semibold text-[#0f172a] focus:outline-none focus:border-[#0d9488]"
            >
              <option value="all">{lang === 'bn' ? 'সকল জেলা দেখুন' : 'All Districts'}</option>
              {selectedDivision.districts.map((dist) => (
                <option key={dist.district} value={dist.district}>
                  {dist.district}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-4">
            {(selectedDistrictObj ? [selectedDistrictObj] : selectedDivision.districts).map((dist) => {
              const rate = dist.reportedIssues > 0 ? Math.round((dist.resolvedIssues / dist.reportedIssues) * 100) : 0;
              return (
                <div key={dist.district} className="rounded-xl border border-slate-200 bg-[#f7f9fb] p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-[#0f172a]">{dist.district}</h3>
                      <p className="text-xs text-slate-500 tabular-nums">
                        {lang === 'bn' ? 'গড় নিষ্পত্তি সময়:' : 'Avg resolution:'} {fmt(dist.avgResolutionDays)}{' '}
                        {lang === 'bn' ? 'দিন' : 'days'} · {lang === 'bn' ? 'পেশাজীবী অংশগ্রহণ:' : 'Professionals:'}{' '}
                        {fmt(dist.activeProfessionals)}
                      </p>
                    </div>
                    <div className="text-right tabular-nums">
                      <span className="text-sm font-bold text-[#0d9488]">{fmt(rate)}%</span>
                      <p className="text-[11px] text-slate-500">
                        {fmt(dist.resolvedIssues)}/{fmt(dist.reportedIssues)}{' '}
                        {lang === 'bn' ? 'সমাধান' : 'resolved'}
                      </p>
                    </div>
                  </div>

                  {/* Upazila table */}
                  <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                    <div className="grid grid-cols-12 px-3 py-2 text-[11px] font-bold text-slate-500 bg-slate-50 border-b border-slate-200">
                      <span className="col-span-5">{lang === 'bn' ? 'উপজেলা / এলাকা' : 'Upazila / Area'}</span>
                      <span className="col-span-2 text-right">{lang === 'bn' ? 'সমস্যা' : 'Issues'}</span>
                      <span className="col-span-2 text-right">{lang === 'bn' ? 'সমাধান' : 'Resolved'}</span>
                      <span className="col-span-3 text-right">{lang === 'bn' ? 'সক্রিয় সদস্য' : 'Members'}</span>
                    </div>
                    <div className="divide-y divide-slate-100">
                      {dist.upazilas.map((up) => (
                        <div key={up.name} className="grid grid-cols-12 px-3 py-2 text-xs items-center">
                          <span className="col-span-5 font-semibold text-[#0f172a]">{up.name}</span>
                          <span className="col-span-2 text-right tabular-nums text-slate-700">{fmt(up.reportedIssues)}</span>
                          <span className="col-span-2 text-right tabular-nums font-semibold text-[#0d9488]">{fmt(up.resolvedIssues)}</span>
                          <span className="col-span-3 text-right tabular-nums text-slate-600">{fmt(up.activeMembers)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Historical Trends + Category & Industry Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#0f172a] flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#0d9488]" />
                {lang === 'bn' ? 'ঐতিহাসিক প্রবণতা তুলনা (জুলাই – ডিসেম্বর ২০২৬)' : 'Historical Trend Comparison'}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {lang === 'bn'
                  ? 'পর্যবেক্ষিত সমস্যা ও সমাধানের বিপরীতে পরিসংখ্যানগত বেসলাইন অনুমান'
                  : 'Observed reports & resolutions compared against statistical baseline estimates'}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {historicalTrends.map((pt) => {
              const repWidth = Math.round((pt.reportedIssues / maxTrendValue) * 100);
              const resWidth = Math.round((pt.resolvedIssues / maxTrendValue) * 100);
              const estWidth = pt.estimatedBaseline
                ? Math.round((pt.estimatedBaseline / maxTrendValue) * 100)
                : 0;
              return (
                <div key={pt.period} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#0f172a]">{pt.period}</span>
                    <span className="text-slate-600 tabular-nums">
                      {lang === 'bn' ? 'প্রতিবেদিত:' : 'Reported:'} <strong>{fmt(pt.reportedIssues)}</strong> ·{' '}
                      {lang === 'bn' ? 'সমাধান:' : 'Resolved:'}{' '}
                      <strong className="text-[#0d9488]">{fmt(pt.resolvedIssues)}</strong> ·{' '}
                      <span className="text-amber-700">
                        {lang === 'bn' ? 'অনুমান:' : 'Est:'} {fmt(pt.estimatedBaseline || 0)}
                      </span>
                    </span>
                  </div>
                  <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden relative">
                    <div
                      className="h-full bg-[#0f172a] rounded-full"
                      style={{ width: `${repWidth}%` }}
                    />
                    <div
                      className="h-full bg-[#0d9488] rounded-full absolute top-0 left-0"
                      style={{ width: `${resWidth}%` }}
                    />
                    {estWidth > 0 && (
                      <div
                        title="পরিসংখ্যানগত অনুমান"
                        className="w-0.5 h-full bg-amber-500 absolute top-0"
                        style={{ left: `${Math.min(98, estWidth)}%` }}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Custom Category Filter & Industry Participation */}
        <section className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#0f172a] flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#0d9488]" />
              {lang === 'bn' ? 'খাতভিত্তিক ও পেশাজীবী বিশ্লেষণ' : 'Category & Industry Participation'}
            </h2>
            <Filter className="w-4 h-4 text-slate-400" />
          </div>

          <select
            value={reportCategoryFilter}
            onChange={(e) => setReportCategoryFilter(e.target.value)}
            aria-label="খাত অনুযায়ী ফিল্টার"
            className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-[#f7f9fb] text-xs font-semibold text-[#0f172a]"
          >
            <option value="all">{lang === 'bn' ? 'সকল অবকাঠামো ও সেবা খাত' : 'All Infrastructure Categories'}</option>
            {Array.from(new Set(issues.map((i) => i.category))).map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <div className="space-y-2.5">
            {categoryBreakdown.map((item) => (
              <div key={item.category} className="p-3 rounded-xl bg-[#f7f9fb] border border-slate-200 flex items-center justify-between text-xs">
                <div>
                  <p className="font-bold text-[#0f172a]">{item.category}</p>
                  <p className="text-slate-500 mt-0.5 tabular-nums">
                    {fmt(item.total)} {lang === 'bn' ? 'প্রতিবেদন' : 'reports'} · {fmt(item.resolved)}{' '}
                    {lang === 'bn' ? 'সমাধান' : 'resolved'}
                  </p>
                </div>
                <span className="font-bold text-[#0d9488] tabular-nums">{fmt(item.rate)}%</span>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-100">
            <p className="text-xs font-bold text-slate-500 mb-2.5">
              {lang === 'bn' ? 'পেশা ও শিল্পখাত ভিত্তিক সক্রিয় অবদানকারী' : 'Active Professional Participation'}
            </p>
            <div className="space-y-1.5">
              {professionStats.map((p) => (
                <div key={p.profession} className="flex items-center justify-between text-xs">
                  <span className="text-slate-700">{p.profession}</span>
                  <span className="font-bold text-[#0f172a] tabular-nums">{fmt(p.count)}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* AI-Assisted Insight Generation & Early Emerging Concerns */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#0f172a] flex items-center gap-2">
              <Bot className="w-4 h-4 text-[#0d9488]" />
              {lang === 'bn'
                ? 'AI-সহায়তাপ্রাপ্ত প্রবণতা বিশ্লেষণ ও আগাম ঝুঁকি শনাক্তকরণ'
                : 'AI-Assisted Insight & Emerging Concern Detection'}
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              {lang === 'bn'
                ? 'কেবল সামষ্টিক পরিসংখ্যান বিশ্লেষণ করে। AI প্রদত্ত অনুমানকে কখনোই চূড়ান্ত প্রতিষ্ঠিত সত্য হিসেবে ধরা হয় না।'
                : 'Analyzes anonymized aggregates only. AI projections are advisory estimates, not established facts.'}
            </p>
          </div>
          <button
            type="button"
            disabled={!aiInsightsEnabled || aiLoading}
            onClick={handleGenerateAiInsights}
            className="h-10 px-4 rounded-xl bg-[#0d9488] hover:bg-teal-700 disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer shrink-0"
          >
            {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {aiLoading
              ? lang === 'bn'
                ? 'বিশ্লেষণ চলছে...'
                : 'Analyzing...'
              : lang === 'bn'
                ? 'AI বিশ্লেষণ তৈরি করুন'
                : 'Generate AI Insights'}
          </button>
        </div>

        {!aiInsightsEnabled && (
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
            প্রশাসনিক AI গভর্নেন্স সেটিংস থেকে বর্তমানে ইন্টেলিজেন্স AI বিশ্লেষণ সাময়িক বন্ধ রাখা হয়েছে।
          </div>
        )}

        {aiError && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{aiError}</span>
          </div>
        )}

        {aiResult && (
          <div className="rounded-2xl bg-[#f7f9fb] border border-slate-200 p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span className="font-bold text-[#0d9488]">
                AI-সহায়তাপ্রাপ্ত বিশ্লেষণ (পরামর্শমূলক)
              </span>
              <span>{aiResult.generatedAt}</span>
            </div>
            <p className="text-sm text-[#0f172a] leading-relaxed">{aiResult.summary}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-2">
                <p className="text-xs font-bold text-amber-700">
                  {lang === 'bn' ? 'আগাম উদ্ভাসিত নাগরিক উদ্বেগ' : 'Early Emerging Concerns'}
                </p>
                <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-4">
                  {aiResult.emergingConcerns.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
              <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-2">
                <p className="text-xs font-bold text-[#0d9488]">
                  {lang === 'bn' ? 'সিদ্ধান্ত সহায়তা সুপারিশ' : 'Decision Support Recommendations'}
                </p>
                <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-4">
                  {aiResult.recommendations.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
            <p className="text-[11px] text-slate-500 border-t border-slate-200 pt-2.5">
              {aiResult.methodologyNote}
            </p>
          </div>
        )}
      </section>
    </div>
  );
};
