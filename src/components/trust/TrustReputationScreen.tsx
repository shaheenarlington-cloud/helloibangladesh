import React, { useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Clock,
  Download,
  FileCheck2,
  Lock,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { useLanguage } from '../../i18n/translations';
import {
  FraudIdentityReport,
  Member,
  PrivacySettings,
  VerificationAppeal,
  VerificationAuditLog,
  VerificationCategory,
  VerificationLevel,
  VerificationRecord,
} from '../../types';
import { toBengaliNumber } from '../../utils/formatters';
import { Avatar } from '../ui/MediaElements';

interface TrustReputationScreenProps {
  currentUser: Member;
  members: Member[];
  verificationRecords: VerificationRecord[];
  verificationAppeals: VerificationAppeal[];
  fraudReports: FraudIdentityReport[];
  verificationAuditLogs: VerificationAuditLog[];
  privacySettings: PrivacySettings;
  onSubmitVerificationRequest: (input: {
    category: VerificationCategory;
    level: VerificationLevel;
    credentialTitle: string;
    issuingAuthority: string;
    documentRef: string;
  }) => void;
  onRenewVerification: (recordId: string) => void;
  onSubmitVerificationAppeal: (input: {
    category: VerificationCategory;
    reason: string;
    supportingRef: string;
  }) => void;
  onReportFraudIdentity: (input: {
    targetMemberId: string;
    reason: string;
    evidenceSummary: string;
  }) => void;
  onUpdatePrivacySettings: (next: PrivacySettings) => void;
  onExportPersonalData: () => void;
  onRequestAccountDeletion: (reason: string) => void;
}

const CATEGORY_LABELS: Record<VerificationCategory, string> = {
  identity: 'পরিচয় যাচাই (সুরক্ষিত)',
  professional: 'পেশাগত সনদ',
  education: 'শিক্ষাগত যোগ্যতা',
  organization: 'সংগঠন ও ব্যবসা',
  portfolio: 'পোর্টফোলিও বৈধতা',
};

export const TrustReputationScreen: React.FC<TrustReputationScreenProps> = ({
  currentUser,
  members,
  verificationRecords,
  verificationAppeals,
  fraudReports,
  verificationAuditLogs,
  privacySettings,
  onSubmitVerificationRequest,
  onRenewVerification,
  onSubmitVerificationAppeal,
  onReportFraudIdentity,
  onUpdatePrivacySettings,
  onExportPersonalData,
  onRequestAccountDeletion,
}) => {
  const { lang } = useLanguage();
  const [tab, setTab] = useState<'credentials' | 'credibility' | 'appeals_fraud' | 'privacy'>('credentials');

  // Verification submission form
  const [verCategory, setVerCategory] = useState<VerificationCategory>('professional');
  const [verLevel, setVerLevel] = useState<VerificationLevel>(3);
  const [verTitle, setVerTitle] = useState('');
  const [verAuthority, setVerAuthority] = useState('');
  const [verRef, setVerRef] = useState('');

  // Appeal form
  const [appealCat, setAppealCat] = useState<VerificationCategory>('professional');
  const [appealReason, setAppealReason] = useState('');
  const [appealRef, setAppealRef] = useState('');

  // Fraud report form
  const [fraudTargetId, setFraudTargetId] = useState(
    members.find((m) => m.id !== currentUser.id)?.id || currentUser.id,
  );
  const [fraudReason, setFraudReason] = useState('');
  const [fraudEvidence, setFraudEvidence] = useState('');

  // Deletion confirm
  const [deleteReason, setDeleteReason] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const fmt = (v: number | string) => (lang === 'bn' ? toBengaliNumber(v) : String(v));
  const memberMap = new Map(members.map((m) => [m.id, m]));

  const myRecords = verificationRecords.filter((r) => r.memberId === currentUser.id);
  const highestLevel = myRecords.reduce<number>(
    (max, r) => (r.status === 'verified' && r.level > max ? r.level : max),
    1,
  );

  const handleSubmitCredential = (e: React.FormEvent) => {
    e.preventDefault();
    if (!verTitle.trim() || !verAuthority.trim()) return;
    onSubmitVerificationRequest({
      category: verCategory,
      level: verLevel,
      credentialTitle: verTitle.trim(),
      issuingAuthority: verAuthority.trim(),
      documentRef: verRef.trim() || 'SUBMITTED-SECURE',
    });
    setVerTitle('');
    setVerAuthority('');
    setVerRef('');
  };

  const handleAppealSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!appealReason.trim()) return;
    onSubmitVerificationAppeal({
      category: appealCat,
      reason: appealReason.trim(),
      supportingRef: appealRef.trim() || 'সাপোর্টিং রেফারেন্স সংযুক্ত',
    });
    setAppealReason('');
    setAppealRef('');
  };

  const handleFraudSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fraudReason.trim() || !fraudEvidence.trim()) return;
    onReportFraudIdentity({
      targetMemberId: fraudTargetId,
      reason: fraudReason.trim(),
      evidenceSummary: fraudEvidence.trim(),
    });
    setFraudReason('');
    setFraudEvidence('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
              {lang === 'bn'
                ? 'ডিজিটাল বিশ্বাস, পরিচয়, সুনাম ও গোপনীয়তা অবকাঠামো'
                : 'Digital Trust, Identity, Reputation & Privacy Infrastructure'}
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              {lang === 'bn'
                ? 'স্তর-ভিত্তিক সনদ যাচাই, স্বচ্ছ অবদান ভিত্তি এবং গোপনীয় নথি সুরক্ষা — সংবেদনশীল পরিচয় নথি কখনোই সর্বসাধারণ্যে প্রদর্শিত হয় না।'
                : 'Multi-level verification and transparent credibility basis without arbitrary popularity scores or raw document exposure.'}
            </p>
          </div>
          <div className="flex items-center gap-3 bg-[#f7f9fb] border border-slate-200 rounded-xl px-4 py-2.5 shrink-0">
            <ShieldCheck className="w-5 h-5 text-[#0d9488]" />
            <div>
              <p className="text-xs font-bold text-[#0f172a]">
                {lang === 'bn' ? `যাচাই স্তর ${fmt(highestLevel)} / ৪` : `Verification Level ${highestLevel} / 4`}
              </p>
              <p className="text-[11px] text-slate-500">{currentUser.name}</p>
            </div>
          </div>
        </div>

        {/* Sub-tabs */}
        <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-1 bg-[#f2f4f6] p-1 rounded-xl">
          {[
            { id: 'credentials', label: lang === 'bn' ? 'বহু-স্তর যাচাই ও নবায়ন' : 'Multi-Level Verification' },
            { id: 'credibility', label: lang === 'bn' ? 'স্বচ্ছ সুনাম ও অবদান ভিত্তি' : 'Transparent Credibility' },
            { id: 'appeals_fraud', label: lang === 'bn' ? 'আপিল, জালিয়াতি রিপোর্ট ও লগ' : 'Appeals, Fraud & Audit Logs' },
            { id: 'privacy', label: lang === 'bn' ? 'সম্মতি, গোপনীয়তা ও ডেটা নিয়ন্ত্রণ' : 'Privacy, Consent & Data Export' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as typeof tab)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                tab === item.id ? 'bg-white text-[#0f172a] shadow-sm' : 'text-slate-600 hover:text-[#0f172a]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: Multi-Level Verification & Renewal */}
      {tab === 'credentials' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-4">
            {/* 4-Level Framework Overview */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
              <h2 className="text-sm font-bold text-[#0f172a]">
                {lang === 'bn' ? '৪-স্তর যাচাইকরণ কাঠামো' : '4-Tier Verification Framework'}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                {[
                  { lvl: 1, title: 'স্তর ১: মৌলিক নিবন্ধন ও মোবাইল যাচাই', desc: 'ইমেইল/ওটিপি এবং প্রশাসনিক প্রাথমিক অনুমোদন' },
                  { lvl: 2, title: 'স্তর ২: শিক্ষাগত যোগ্যতা যাচাই', desc: 'বিশ্ববিদ্যালয় বা কারিগরি বোর্ডের সনদ বৈধতা' },
                  { lvl: 3, title: 'স্তর ৩: সুরক্ষিত পরিচয় ও সংগঠন যাচাই', desc: 'সংবেদনশীল নথি গোপন রেখে নিরাপদ গেটওয়ে যাচাই' },
                  { lvl: 4, title: 'স্তর ৪: পেশাগত লাইসেন্স ও পোর্টফোলিও', desc: 'BMDC, BIP, IEB বা নিরীক্ষিত প্রকল্প সনদ' },
                ].map((tier) => (
                  <div
                    key={tier.lvl}
                    className={`p-3 rounded-xl border ${
                      highestLevel >= tier.lvl ? 'bg-teal-50/40 border-teal-200' : 'bg-[#f7f9fb] border-slate-200'
                    }`}
                  >
                    <p className="font-bold text-[#0f172a]">{tier.title}</p>
                    <p className="text-slate-600 mt-0.5">{tier.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Active Verification Records */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#0f172a]">
                  {lang === 'bn' ? 'যাচাইকৃত সনদ ও নবায়ন অবস্থা' : 'Verification Records & Expiration'}
                </h2>
                <span className="text-xs text-slate-500 inline-flex items-center gap-1">
                  <Lock className="w-3.5 h-3.5 text-[#0d9488]" />
                  নথি কেবল মাস্কড অবস্থায় প্রদর্শিত
                </span>
              </div>

              <div className="space-y-3">
                {verificationRecords.map((rec) => {
                  const owner = memberMap.get(rec.memberId);
                  return (
                    <div key={rec.id} className="p-4 rounded-xl bg-[#f7f9fb] border border-slate-200 space-y-2">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2 text-xs text-slate-500">
                            <span className="font-bold text-[#0d9488]">স্তর {fmt(rec.level)}</span>
                            <span>·</span>
                            <span>{CATEGORY_LABELS[rec.category]}</span>
                            <span>·</span>
                            <span>{owner?.name || 'সদস্য'}</span>
                          </div>
                          <p className="text-sm font-bold text-[#0f172a] mt-0.5">{rec.credentialTitle}</p>
                          <p className="text-xs text-slate-600 mt-0.5">
                            {rec.issuingAuthority} · রেফারেন্স: <span className="font-mono">{rec.maskedDocumentRef}</span>
                          </p>
                        </div>
                        <span
                          className={`text-xs font-bold ${
                            rec.status === 'verified'
                              ? 'text-emerald-700'
                              : rec.status === 'expiring_soon'
                                ? 'text-amber-700'
                                : rec.status === 'pending'
                                  ? 'text-blue-700'
                                  : 'text-rose-700'
                          }`}
                        >
                          {rec.status === 'verified'
                            ? 'যাচাইকৃত'
                            : rec.status === 'expiring_soon'
                              ? 'নবায়ন আসন্ন'
                              : rec.status === 'pending'
                                ? 'পর্যালোচনাধীন'
                                : 'মেয়াদোত্তীর্ণ'}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/70 text-xs text-slate-500">
                        <span>
                          যাচাই: {rec.verifiedAt} · মেয়াদ: {rec.expiresAt}
                        </span>
                        {(rec.status === 'expiring_soon' || rec.status === 'expired') && (
                          <button
                            type="button"
                            onClick={() => onRenewVerification(rec.id)}
                            className="h-8 px-3 rounded-lg bg-[#0d9488] hover:bg-teal-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                            নবায়ন আবেদন করুন
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Submit New Verification Workflow */}
          <form
            onSubmit={handleSubmitCredential}
            className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-4"
          >
            <div className="flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-[#0d9488]" />
              <h2 className="text-sm font-bold text-[#0f172a]">
                {lang === 'bn' ? 'নতুন পরিচয় / সনদ যাচাই জমা দিন' : 'Submit Credential Verification'}
              </h2>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">যাচাইয়ের ধরন</label>
                <select
                  value={verCategory}
                  onChange={(e) => setVerCategory(e.target.value as VerificationCategory)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-[#f7f9fb] text-xs font-semibold"
                >
                  {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">প্রত্যাশিত স্তর</label>
                <select
                  value={verLevel}
                  onChange={(e) => setVerLevel(Number(e.target.value) as VerificationLevel)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-[#f7f9fb] text-xs font-semibold"
                >
                  <option value={2}>স্তর ২ — শিক্ষাগত সনদ</option>
                  <option value={3}>স্তর ৩ — পরিচয় ও সংগঠন যাচাই</option>
                  <option value={4}>স্তর ৪ — পেশাগত লাইসেন্স ও পোর্টফোলিও</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">সনদ বা যোগ্যতার শিরোনাম</label>
                <input
                  type="text"
                  required
                  value={verTitle}
                  onChange={(e) => setVerTitle(e.target.value)}
                  placeholder="যেমন: IEB নিবন্ধিত সিভিল ইঞ্জিনিয়ার"
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-[#f7f9fb] text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">প্রদানকারী প্রতিষ্ঠান / কর্তৃপক্ষ</label>
                <input
                  type="text"
                  required
                  value={verAuthority}
                  onChange={(e) => setVerAuthority(e.target.value)}
                  placeholder="যেমন: ইঞ্জিনিয়ার্স ইনস্টিটিউশন, বাংলাদেশ (IEB)"
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-[#f7f9fb] text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  নথি রেফারেন্স নম্বর (সর্বসাধারণ্যে গোপন থাকবে)
                </label>
                <input
                  type="text"
                  value={verRef}
                  onChange={(e) => setVerRef(e.target.value)}
                  placeholder="শেষ ৪টি অঙ্ক বা সনদ রেফারেন্স লিখুন"
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-[#f7f9fb] text-xs font-mono"
                />
              </div>
            </div>

            <p className="text-[11px] text-slate-500 leading-relaxed">
              গোপনীয়তা নীতি: মূল পরিচয়পত্র বা ব্যক্তিগত নথি কেবল সুরক্ষিত প্রশাসনিক যাচাই সেলে সীমাবদ্ধ থাকবে এবং কোনো পাবলিক প্রোফাইলে প্রদর্শিত হবে না।
            </p>

            <button
              type="submit"
              className="w-full h-10 rounded-xl bg-[#0f172a] hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
            >
              যাচাইয়ের জন্য জমা দিন
            </button>
          </form>
        </div>
      )}

      {/* TAB 2: Transparent Credibility & Reputation (No Arbitrary Popularity Scores) */}
      {tab === 'credibility' && (
        <div className="space-y-5">
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <h2 className="text-base font-bold text-[#0f172a]">
              {lang === 'bn'
                ? 'স্বচ্ছ বিশ্বাসযোগ্যতা ও যাচাইকৃত অবদান সূচক'
                : 'Transparent Credibility & Contribution Record'}
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              {lang === 'bn'
                ? 'আমাদের নীতিমালা অনুযায়ী কোনো কাল্পনিক পয়েন্ট বা জনপ্রিয়তা র‍্যাংকিং তৈরি করা হয় না। অনুসারীর সংখ্যা নয়, বরং প্রকৃত যাচাইকৃত সনদ, নথিভুক্ত পোর্টফোলিও এবং পেশাগত অনুমোদন (Endorsement) প্রদর্শিত হয়।'
                : 'No arbitrary popularity points are generated. Follower count is never treated as credibility; only actual verified credentials, portfolio outcomes, and peer endorsements are displayed.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {members
              .filter((m) => m.status === 'approved')
              .map((m) => {
                const mVerifications = verificationRecords.filter(
                  (r) => r.memberId === m.id && r.status === 'verified',
                );
                return (
                  <div key={m.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                    <div className="flex items-center gap-3">
                      <Avatar src={m.avatar} name={m.name} initials={m.initials} size="md" />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h3 className="text-sm font-bold text-[#0f172a] truncate">{m.name}</h3>
                          {m.verified && <CheckCircle2 className="w-4 h-4 text-[#0d9488] shrink-0" />}
                        </div>
                        <p className="text-xs text-slate-600 truncate">{m.profession}</p>
                        <p className="text-[11px] text-slate-500">{m.organization}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-center bg-[#f7f9fb] rounded-xl p-2.5 border border-slate-200">
                      <div>
                        <p className="text-sm font-bold text-[#0f172a] tabular-nums">{fmt(mVerifications.length)}</p>
                        <p className="text-[10px] text-slate-500">যাচাইকৃত সনদ</p>
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#0f172a] tabular-nums">{fmt(m.portfolio.length)}</p>
                        <p className="text-[10px] text-slate-500">নথিভুক্ত প্রকল্প</p>
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#0d9488] tabular-nums">{fmt(m.endorsementsCount)}</p>
                        <p className="text-[10px] text-slate-500">সহকর্মী স্বীকৃতি</p>
                      </div>
                    </div>

                    <div className="text-xs text-slate-600 space-y-1">
                      <p className="font-semibold text-[#0f172a] flex items-center gap-1.5">
                        <Award className="w-3.5 h-3.5 text-[#0d9488]" />
                        বিশ্বাসযোগ্যতার প্রকৃত ভিত্তি:
                      </p>
                      <p className="text-slate-600 leading-relaxed">
                        {m.credentialSummary || 'সদস্যের প্রাতিষ্ঠানিক পরিচয় যাচাই সম্পন্ন হয়েছে।'}
                      </p>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* TAB 3: Verification Appeals, Fraud Reporting & Audit Logs */}
      {tab === 'appeals_fraud' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 space-y-5">
            {/* Verification Appeal Form */}
            <form onSubmit={handleAppealSubmit} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
              <h2 className="text-sm font-bold text-[#0f172a] flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-[#0d9488]" />
                যাচাইকরণ পুনর্বিবেচনা / আপিল আবেদন
              </h2>
              <select
                value={appealCat}
                onChange={(e) => setAppealCat(e.target.value as VerificationCategory)}
                className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-[#f7f9fb] text-xs font-semibold"
              >
                {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
              <textarea
                rows={3}
                required
                value={appealReason}
                onChange={(e) => setAppealReason(e.target.value)}
                placeholder="কেন যাচাইকরণ পুনর্বিবেচনা প্রয়োজন তা স্পষ্টভাবে লিখুন..."
                className="w-full p-3 rounded-xl border border-slate-200 bg-[#f7f9fb] text-xs"
              />
              <input
                type="text"
                value={appealRef}
                onChange={(e) => setAppealRef(e.target.value)}
                placeholder="সহায়ক সনদ বা প্রতিষ্ঠানের রেফারেন্স (ঐচ্ছিক)"
                className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-[#f7f9fb] text-xs"
              />
              <button
                type="submit"
                className="h-9 px-4 rounded-xl bg-[#0d9488] hover:bg-teal-700 text-white text-xs font-semibold cursor-pointer"
              >
                আপিল জমা দিন
              </button>

              {verificationAppeals.length > 0 && (
                <div className="pt-3 border-t border-slate-100 space-y-2">
                  <p className="text-xs font-bold text-slate-500">সাম্প্রতিক আপিলসমূহ</p>
                  {verificationAppeals.map((ap) => (
                    <div key={ap.id} className="p-2.5 rounded-xl bg-[#f7f9fb] border border-slate-200 text-xs">
                      <div className="flex justify-between font-semibold text-[#0f172a]">
                        <span>{CATEGORY_LABELS[ap.category]}</span>
                        <span className="text-[#0d9488]">
                          {ap.status === 'pending' ? 'পর্যালোচনাধীন' : ap.status === 'approved' ? 'গৃহীত' : 'খারিজ'}
                        </span>
                      </div>
                      <p className="text-slate-600 mt-1">{ap.reason}</p>
                    </div>
                  ))}
                </div>
              )}
            </form>

            {/* Fraudulent Identity Report */}
            <form onSubmit={handleFraudSubmit} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
              <h2 className="text-sm font-bold text-[#0f172a] flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-rose-600" />
                ভুয়া পরিচয় বা তথ্য জালিয়াতি প্রতিবেদন
              </h2>
              <select
                value={fraudTargetId}
                onChange={(e) => setFraudTargetId(e.target.value)}
                className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-[#f7f9fb] text-xs font-semibold"
              >
                {members
                  .filter((m) => m.id !== currentUser.id)
                  .map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.profession})
                    </option>
                  ))}
              </select>
              <input
                type="text"
                required
                value={fraudReason}
                onChange={(e) => setFraudReason(e.target.value)}
                placeholder="অভিযোগের সংক্ষিপ্ত কারণ (যেমন: ভুল প্রাতিষ্ঠানিক পদবি)"
                className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-[#f7f9fb] text-xs"
              />
              <textarea
                rows={2}
                required
                value={fraudEvidence}
                onChange={(e) => setFraudEvidence(e.target.value)}
                placeholder="তথ্যগত অসঙ্গতির বিবরণ বা প্রমাণ সূত্র..."
                className="w-full p-3 rounded-xl border border-slate-200 bg-[#f7f9fb] text-xs"
              />
              <button
                type="submit"
                className="h-9 px-4 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold cursor-pointer"
              >
                গোপনীয় তদন্তের জন্য প্রতিবেদন পাঠান
              </button>

              {fraudReports.length > 0 && (
                <div className="pt-2 space-y-1.5 text-xs text-slate-600">
                  <p className="font-bold text-slate-500">চলমান তদন্ত ({fmt(fraudReports.length)})</p>
                  {fraudReports.map((fr) => (
                    <div key={fr.id} className="p-2.5 rounded-xl bg-rose-50/40 border border-rose-200">
                      <span className="font-semibold text-[#0f172a]">{fr.reason}</span> ·{' '}
                      <span className="text-rose-700">{fr.status === 'investigating' ? 'তদন্তাধীন' : fr.status}</span>
                    </div>
                  ))}
                </div>
              )}
            </form>
          </div>

          {/* Immutable Verification Audit Log */}
          <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#0f172a] flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#0d9488]" />
                যাচাইকরণ ও সনদ অডিট লগ
              </h2>
              <span className="text-xs text-slate-500">{fmt(verificationAuditLogs.length)} টি নথি</span>
            </div>
            <div className="divide-y divide-slate-100">
              {verificationAuditLogs.map((log) => (
                <div key={log.id} className="py-3 space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#0f172a]">{log.targetName}</span>
                    <span className="text-slate-400">{log.timestamp}</span>
                  </div>
                  <p className="text-slate-600">{log.note}</p>
                  <p className="text-[11px] text-slate-500">
                    যাচাইকারী: {log.actorName} · বিভাগ: {CATEGORY_LABELS[log.category]}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Privacy, Consent Management, Data Export & Account Deletion */}
      {tab === 'privacy' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
            <h2 className="text-base font-bold text-[#0f172a]">
              {lang === 'bn' ? 'প্রোফাইল দৃশ্যমানতা ও সম্মতি ব্যবস্থাপনা' : 'Profile Visibility & Consent Management'}
            </h2>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-[#0f172a] mb-1.5">প্রোফাইল কারা দেখতে পারবেন</label>
                <select
                  value={privacySettings.profileVisibility}
                  onChange={(e) =>
                    onUpdatePrivacySettings({
                      ...privacySettings,
                      profileVisibility: e.target.value as PrivacySettings['profileVisibility'],
                    })
                  }
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-[#f7f9fb] font-semibold"
                >
                  <option value="public">সর্বজনীন (নাম ও পেশাগত পরিচয় দৃশ্যমান)</option>
                  <option value="members_only">শুধুমাত্র অনুমোদিত সদস্যবৃন্দ</option>
                  <option value="connections_only">কেবল সংযুক্ত সহকর্মীরা</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-[#0f172a] mb-1.5">ব্যক্তিগত বার্তা কে পাঠাতে পারবেন</label>
                <select
                  value={privacySettings.allowDirectMessages}
                  onChange={(e) =>
                    onUpdatePrivacySettings({
                      ...privacySettings,
                      allowDirectMessages: e.target.value as PrivacySettings['allowDirectMessages'],
                    })
                  }
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-[#f7f9fb] font-semibold"
                >
                  <option value="everyone">সকল অনুমোদিত সদস্য</option>
                  <option value="connections_only">শুধুমাত্র সংযুক্ত সদস্যবৃন্দ</option>
                  <option value="nobody">বার্তা গ্রহণ সাময়িক বন্ধ</option>
                </select>
              </div>

              <label className="flex items-start gap-3 p-3.5 rounded-xl bg-[#f7f9fb] border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={privacySettings.showCredentialsPublicly}
                  onChange={(e) =>
                    onUpdatePrivacySettings({
                      ...privacySettings,
                      showCredentialsPublicly: e.target.checked,
                    })
                  }
                  className="mt-0.5 accent-[#0d9488]"
                />
                <div>
                  <span className="font-bold text-[#0f172a] block">যাচাইকৃত পেশাগত সনদের সারসংক্ষেপ প্রদর্শন করুন</span>
                  <span className="text-slate-600 mt-0.5 block">
                    মূল নথি নয়, কেবল যাচাইয়ের স্তর ও পেশাগত বোর্ড অনুমোদন দৃশ্যমান থাকবে।
                  </span>
                </div>
              </label>

              <label className="flex items-start gap-3 p-3.5 rounded-xl bg-[#f7f9fb] border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={privacySettings.consentToExpertMatching}
                  onChange={(e) =>
                    onUpdatePrivacySettings({
                      ...privacySettings,
                      consentToExpertMatching: e.target.checked,
                    })
                  }
                  className="mt-0.5 accent-[#0d9488]"
                />
                <div>
                  <span className="font-bold text-[#0f172a] block">
                    জ্ঞান গ্রাফ ও নাগরিক সমস্যায় বিশেষজ্ঞ ম্যাচিংয়ের সম্মতি
                  </span>
                  <span className="text-slate-600 mt-0.5 block">
                    আপনার ঘোষিত দক্ষতার সাথে প্রাসঙ্গিক নাগরিক সমস্যায় পরামর্শের জন্য সুপারিশ করা হতে পারে।
                  </span>
                </div>
              </label>

              <label className="flex items-start gap-3 p-3.5 rounded-xl bg-[#f7f9fb] border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={privacySettings.consentToAnonymizedAnalytics}
                  onChange={(e) =>
                    onUpdatePrivacySettings({
                      ...privacySettings,
                      consentToAnonymizedAnalytics: e.target.checked,
                    })
                  }
                  className="mt-0.5 accent-[#0d9488]"
                />
                <div>
                  <span className="font-bold text-[#0f172a] block">
                    সামষ্টিক ও নামহীন আঞ্চলিক ইন্টেলিজেন্স বিশ্লেষণে অন্তর্ভুক্তি
                  </span>
                  <span className="text-slate-600 mt-0.5 block">
                    আপনার নাম, ইমেইল বা ফোন নম্বর কখনোই কোনো বিশ্লেষণ প্রতিবেদনে অন্তর্ভুক্ত হবে না।
                  </span>
                </div>
              </label>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
              <h2 className="text-sm font-bold text-[#0f172a]">আপনার ব্যক্তিগত ডেটা ডাউনলোড</h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                আপনার প্রোফাইল, পোস্ট, যাচাইকরণ রেকর্ড এবং গোপনীয়তা সেটিংসের একটি পূর্ণাঙ্গ JSON কপি ডাউনলোড করুন।
              </p>
              <button
                type="button"
                onClick={onExportPersonalData}
                className="w-full h-10 rounded-xl bg-[#0f172a] hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4 text-[#5eead4]" />
                আমার সব ডেটা ডাউনলোড করুন (JSON)
              </button>
            </div>

            <div className="bg-white rounded-2xl border border-rose-200 p-5 space-y-3">
              <h2 className="text-sm font-bold text-rose-700 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" />
                অ্যাকাউন্ট মুছে ফেলার অনুরোধ
              </h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                অ্যাকাউন্ট মুছে ফেলার আবেদন করলে আপনার ব্যক্তিগত পরিচয় তথ্য ও সক্রিয় প্রোফাইল স্থানীয় স্টোরেজ থেকে অপসারণ বা নিষ্ক্রিয় করা হবে।
              </p>
              <input
                type="text"
                value={deleteReason}
                onChange={(e) => setDeleteReason(e.target.value)}
                placeholder="কারণ লিখুন (ঐচ্ছিক)"
                className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-[#f7f9fb] text-xs"
              />
              {!confirmDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="w-full h-9 rounded-xl border border-rose-300 text-rose-700 hover:bg-rose-50 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  অ্যাকাউন্ট অপসারণ প্রক্রিয়া শুরু করুন
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onRequestAccountDeletion(deleteReason || 'ব্যবহারকারীর অনুরোধ');
                      setConfirmDelete(false);
                    }}
                    className="flex-1 h-9 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold cursor-pointer"
                  >
                    নিশ্চিতভাবে মুছে ফেলুন
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="h-9 px-3 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 cursor-pointer"
                  >
                    বাতিল
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
