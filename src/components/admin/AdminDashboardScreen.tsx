import React, { useState } from 'react';
import {
  Check,
  Clock,
  FileText,
  MapPin,
  ShieldCheck,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { Member, ModerationLog, PendingRegistration, Post } from '../../types';
import { getInitials, toBengaliNumber } from '../../utils/formatters';
import { Avatar } from '../ui/MediaElements';

interface AdminDashboardScreenProps {
  members: Member[];
  posts: Post[];
  pendingRegistrations: PendingRegistration[];
  moderationLogs: ModerationLog[];
  onApproveRegistration: (id: string) => void;
  onRejectRegistration: (id: string) => void;
}

export const AdminDashboardScreen: React.FC<AdminDashboardScreenProps> = ({
  members,
  posts,
  pendingRegistrations,
  moderationLogs,
  onApproveRegistration,
  onRejectRegistration,
}) => {
  const [logFilter, setLogFilter] = useState<'all' | 'approved' | 'rejected' | 'post'>('all');

  const verifiedCount = members.filter((m) => m.status === 'approved').length;

  const filteredLogs = moderationLogs.filter((log) => {
    if (logFilter === 'all') return true;
    if (logFilter === 'approved') return log.actionType === 'approved';
    if (logFilter === 'rejected') return log.actionType === 'rejected';
    return log.actionType === 'post_pinned' || log.actionType === 'post_removed';
  });

  const getLogTypeLabel = (type: ModerationLog['actionType']) => {
    switch (type) {
      case 'approved':
        return { label: 'সদস্য অনুমোদন', color: 'text-emerald-700' };
      case 'rejected':
        return { label: 'আবেদন প্রত্যাখ্যান', color: 'text-rose-700' };
      case 'post_pinned':
        return { label: 'আলোচনা নির্বাচন', color: 'text-[#0d9488]' };
      case 'post_removed':
        return { label: 'পোস্ট অপসারণ', color: 'text-amber-700' };
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0f172a]">প্রশাসনিক ড্যাশবোর্ড</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            সদস্য যাচাইকরণ, আবেদন অনুমোদন এবং প্ল্যাটফর্ম মডারেশন তদারকি
          </p>
        </div>
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#0d9488]">
          <ShieldCheck className="w-4 h-4" />
          প্রশাসক ও মডারেশন প্যানেল
        </div>
      </div>

      {/* 4 KPI Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">যাচাইকৃত সদস্য</span>
            <Users className="w-4 h-4 text-[#0d9488]" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-[#0f172a] tabular-nums mt-2">
            {toBengaliNumber(verifiedCount)}
          </p>
          <p className="text-xs text-slate-500 mt-1">সক্রিয় নাগরিক ও পেশাজীবী</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">অপেক্ষমাণ আবেদন</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-[#0f172a] tabular-nums mt-2">
            {toBengaliNumber(pendingRegistrations.length)}
          </p>
          <p className="text-xs text-slate-500 mt-1">সিদ্ধান্তের অপেক্ষায়</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">প্রকাশিত আলোচনা</span>
            <FileText className="w-4 h-4 text-[#0d9488]" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-[#0f172a] tabular-nums mt-2">
            {toBengaliNumber(posts.length)}
          </p>
          <p className="text-xs text-slate-500 mt-1">সকল বিভাগে সক্রিয়</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">মডারেশন লগ</span>
            <UserCheck className="w-4 h-4 text-[#0f172a]" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-[#0f172a] tabular-nums mt-2">
            {toBengaliNumber(moderationLogs.length)}
          </p>
          <p className="text-xs text-slate-500 mt-1">নথিভুক্ত সিদ্ধান্ত</p>
        </div>
      </div>

      {/* Pending User Approval Queue */}
      <section className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#0f172a]">
              অনুমোদনের অপেক্ষায় থাকা আবেদনসমূহ ({toBengaliNumber(pendingRegistrations.length)})
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              নতুন নিবন্ধিত সদস্যদের তথ্য যাচাই করে অনুমোদন বা প্রত্যাখ্যান করুন
            </p>
          </div>
        </div>

        {pendingRegistrations.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-bold text-[#0f172a]">বর্তমানে কোনো অপেক্ষমাণ আবেদন নেই</p>
            <p className="text-xs text-slate-500 mt-1">
              নতুন কোনো সদস্য নিবন্ধন করলে এখানে যাচাইয়ের জন্য প্রদর্শিত হবে।
            </p>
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
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <h3 className="text-base font-bold text-[#0f172a]">{applicant.name}</h3>
                      <span className="text-xs text-slate-500">· {applicant.submittedAt}</span>
                    </div>
                    <p className="text-xs sm:text-sm font-semibold text-[#0d9488]">
                      {applicant.profession} · {applicant.organization}
                    </p>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {applicant.region}
                      </span>
                      <span>{applicant.mobile}</span>
                      <span>{applicant.email}</span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 pt-1 leading-relaxed max-w-2xl">
                      {applicant.bio}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onRejectRegistration(applicant.id)}
                    className="h-10 px-4 rounded-xl border border-rose-200 bg-white hover:bg-rose-50 text-rose-700 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                    প্রত্যাখ্যান করুন
                  </button>
                  <button
                    type="button"
                    onClick={() => onApproveRegistration(applicant.id)}
                    className="h-10 px-4 rounded-xl bg-[#0d9488] hover:bg-[#0f766e] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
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

      {/* Moderation Logs Table */}
      <section className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#0f172a]">মডারেশন ও কার্যক্রমের লগ</h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              সাম্প্রতিক সকল প্রশাসনিক পদক্ষেপের পূর্ণাঙ্গ বিবরণ
            </p>
          </div>

          <div className="flex items-center gap-1 bg-[#f2f4f6] p-1 rounded-xl overflow-x-auto no-scrollbar">
            {[
              { id: 'all', label: 'সকল লগ' },
              { id: 'approved', label: 'অনুমোদন' },
              { id: 'rejected', label: 'প্রত্যাখ্যান' },
              { id: 'post', label: 'পোস্ট মডারেশন' },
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
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-sm text-slate-500">
                    এই বিভাগে কোনো মডারেশন লগ নেই।
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => {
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
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
