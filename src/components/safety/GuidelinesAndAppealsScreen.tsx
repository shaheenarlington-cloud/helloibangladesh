import React, { useState } from 'react';
import { BookOpen, Scale, ShieldAlert, ShieldCheck, Unlock } from 'lucide-react';
import { useLanguage } from '../../i18n/translations';
import { Member, ModerationAppeal } from '../../types';
import { toBengaliNumber } from '../../utils/formatters';

interface GuidelinesAndAppealsScreenProps {
  currentUser: Member;
  members: Member[];
  appeals: ModerationAppeal[];
  blockedUserIds: string[];
  onSubmitAppeal: (subject: string, reason: string) => void;
  onUnblockMember: (memberId: string) => void;
}

export const GuidelinesAndAppealsScreen: React.FC<GuidelinesAndAppealsScreenProps> = ({
  currentUser,
  members,
  appeals,
  blockedUserIds,
  onSubmitAppeal,
  onUnblockMember,
}) => {
  const { lang } = useLanguage();
  const [subject, setSubject] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  const myAppeals = appeals.filter((a) => a.appellantId === currentUser.id || currentUser.role === 'admin');
  const blockedMembers = members.filter((m) => blockedUserIds.includes(m.id));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !reason.trim()) {
      setError('অনুগ্রহ করে আপিলের বিষয় এবং যুক্তিসঙ্গত কারণ লিখুন।');
      return;
    }
    setError('');
    onSubmitAppeal(subject.trim(), reason.trim());
    setSubject('');
    setReason('');
  };

  const getAppealStatusMeta = (st: ModerationAppeal['status']) => {
    if (st === 'reinstated') return { label: 'পুনর্বহাল হয়েছে', color: 'text-emerald-700' };
    if (st === 'upheld') return { label: 'পূর্বের সিদ্ধান্ত বহাল', color: 'text-rose-700' };
    return { label: 'পর্যালোচনাধীন', color: 'text-amber-700' };
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-6 space-y-6">
      {/* Community Guidelines & Platform Principles */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-2.5">
          <BookOpen className="w-5 h-5 text-[#0d9488]" />
          <h1 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
            {lang === 'bn'
              ? 'কমিউনিটি নীতিমালা, নিরপেক্ষতা ও নিরাপত্তা সনদ'
              : 'Community Guidelines, Neutrality & Safety Charter'}
          </h1>
        </div>

        <p className="text-sm text-slate-700 leading-relaxed">
          {lang === 'bn'
            ? '“হ্যালো! সবার আগে বাংলাদেশ” একটি সম্পূর্ণ নিরপেক্ষ, অন্তর্ভুক্তিমূলক ও নাগরিক-কেন্দ্রিক পেশাদার নেটওয়ার্ক। প্ল্যাটফর্মের সুস্থ ও গঠনমূলক পরিবেশ বজায় রাখতে সকল সদস্যের জন্য নিচের নীতিমালাসমূহ প্রযোজ্য:'
            : 'Hello! Bangladesh First is an impartial, inclusive, citizen-focused professional network. The following core standards apply equally to every member:'}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div className="p-4 rounded-xl bg-[#f7f9fb] border border-slate-200 space-y-1.5">
            <h2 className="text-sm font-bold text-[#0f172a]">১. দলনিরপেক্ষতা ও সমান অধিকার</h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              কোনো রাজনৈতিক দল বা গোষ্ঠী এখানে বিশেষ অগ্রাধিকার পায় না। সকল নাগরিকের গঠনমূলক প্রস্তাবনা ও পেশাগত মতামত সমান মর্যাদা পায়।
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#f7f9fb] border border-slate-200 space-y-1.5">
            <h2 className="text-sm font-bold text-[#0f172a]">২. তথ্যের গোপনীয়তা ও সুরক্ষা</h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              সদস্যদের ব্যক্তিগত মোবাইল নম্বর, ইমেইল বা গোপনীয় তথ্য অনুমোদন ছাড়া কখনোই প্রকাশ করা হয় না। পোস্টের দর্শক ও মন্তব্যের নিয়ন্ত্রণ সম্পূর্ণ লেখকের হাতে।
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#f7f9fb] border border-slate-200 space-y-1.5">
            <h2 className="text-sm font-bold text-[#0f172a]">৩. তথ্যনির্ভর ও শালীন আলোচনা</h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              ভিত্তিহীন গুজব, ব্যক্তিগত আক্রমণ বা বিদ্বেষমূলক ভাষা পরিহার করে বাস্তবসম্মত সমাধান ও প্রমাণভিত্তিক আলোচনাকে উৎসাহিত করা হয়।
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#f7f9fb] border border-slate-200 space-y-1.5">
            <h2 className="text-sm font-bold text-[#0f172a]">৪. স্বচ্ছ মডারেশন ও আপিলের সুযোগ</h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              প্রতিটি প্রশাসনিক বা মডারেশন সিদ্ধান্ত স্পষ্ট কারণসহ লগ করা হয় এবং যেকোনো সদস্য নির্ধারিত প্রক্রিয়ায় সিদ্ধান্ত পুনর্বিবেচনার জন্য আপিল করতে পারেন।
            </p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Appeal Submission & Status */}
        <section className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
          <div className="flex items-center gap-2">
            <Scale className="w-5 h-5 text-[#0d9488]" />
            <h2 className="text-lg font-bold text-[#0f172a]">মডারেশন সিদ্ধান্তের বিরুদ্ধে আপিল</h2>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label htmlFor="appeal-subject" className="block text-xs font-semibold text-[#0f172a] mb-1">
                আপিলের বিষয় *
              </label>
              <input
                id="appeal-subject"
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="যেমন: অপসারিত পোস্ট বা অ্যাকাউন্ট পুনর্বিবেচনার আবেদন"
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm"
              />
            </div>

            <div>
              <label htmlFor="appeal-reason" className="block text-xs font-semibold text-[#0f172a] mb-1">
                বিস্তারিত ব্যাখ্যা ও প্রমাণ *
              </label>
              <textarea
                id="appeal-reason"
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="কেন সিদ্ধান্তটি পুনর্বিবেচনা করা উচিত তা যুক্তিসহ লিখুন..."
                className="w-full p-3.5 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm"
              />
            </div>

            <button
              type="submit"
              className="h-10 px-5 rounded-xl bg-[#0f172a] hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold cursor-pointer"
            >
              আপিল জমা দিন
            </button>
          </form>

          <div className="pt-4 border-t border-slate-100 space-y-3">
            <h3 className="text-sm font-bold text-[#0f172a]">
              দাখিলকৃত আপিলসমূহ ({toBengaliNumber(myAppeals.length)})
            </h3>
            {myAppeals.length === 0 ? (
              <p className="text-xs text-slate-500">কোনো আপিল আবেদন নেই।</p>
            ) : (
              myAppeals.map((ap) => {
                const st = getAppealStatusMeta(ap.status);
                return (
                  <div key={ap.id} className="p-3.5 rounded-xl bg-[#f7f9fb] border border-slate-200 space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-[#0f172a]">{ap.subject}</span>
                      <span className={`font-bold shrink-0 ${st.color}`}>{st.label}</span>
                    </div>
                    <p className="text-xs text-slate-600">{ap.reason}</p>
                    {ap.adminResponse && (
                      <p className="text-xs text-[#0d9488] font-medium pt-1">
                        প্রশাসকের উত্তর: {ap.adminResponse}
                      </p>
                    )}
                    <p className="text-[11px] text-slate-400">{ap.createdAt}</p>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Blocked Users Management */}
        <section className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-slate-700" />
            <h2 className="text-lg font-bold text-[#0f172a]">ব্লক করা সদস্য তালিকা</h2>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            আপনি কোনো সদস্যকে ব্লক করলে তাঁর পোস্ট ও ব্যক্তিগত বার্তা আপনার ফিডে প্রদর্শিত হবে না।
          </p>

          {blockedMembers.length === 0 ? (
            <div className="p-6 rounded-xl bg-[#f7f9fb] border border-slate-200 text-center">
              <ShieldCheck className="w-6 h-6 text-[#0d9488] mx-auto mb-1.5" />
              <p className="text-xs font-semibold text-[#0f172a]">কোনো সদস্য ব্লক করা নেই</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {blockedMembers.map((mem) => (
                <div
                  key={mem.id}
                  className="p-3 rounded-xl bg-[#f7f9fb] border border-slate-200 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#0f172a] truncate">{mem.name}</p>
                    <p className="text-xs text-slate-500 truncate">{mem.profession}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onUnblockMember(mem.id)}
                    className="h-8 px-3 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-[#0f172a] hover:bg-[#f2f4f6] inline-flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    <Unlock className="w-3.5 h-3.5 text-[#0d9488]" />
                    আনব্লক
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
