import React, { useState } from 'react';
import { Flag, X } from 'lucide-react';

interface SafetyReportModalProps {
  targetType: 'post' | 'issue' | 'comment' | 'member';
  targetTitle: string;
  onClose: () => void;
  onSubmit: (reason: string, details: string) => void;
}

const REPORT_REASONS = [
  'ভ্রান্ত বা যাচাইবিহীন তথ্য',
  'অশালীন ভাষা বা ব্যক্তিগত আক্রমণ',
  'স্প্যাম বা অনাকাঙ্ক্ষিত প্রচারণা',
  'ব্যক্তিগত তথ্যের গোপনীয়তা লঙ্ঘন',
  'কমিউনিটি নিরপেক্ষতা নীতিমালা ভঙ্গ',
];

export const SafetyReportModal: React.FC<SafetyReportModalProps> = ({
  targetTitle,
  onClose,
  onSubmit,
}) => {
  const [reason, setReason] = useState(REPORT_REASONS[0]);
  const [details, setDetails] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!details.trim()) {
      setError('অনুগ্রহ করে রিপোর্টের কারণ সংক্ষেপে উল্লেখ করুন।');
      return;
    }
    onSubmit(reason, details.trim());
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-modal-title"
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 bg-[#f7f9fb] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Flag className="w-4 h-4 text-rose-700" />
            <h2 id="report-modal-title" className="text-base font-bold text-[#0f172a]">
              বিষয়বস্তু বা আচরণ রিপোর্ট করুন
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="w-8 h-8 rounded-lg hover:bg-slate-200/70 flex items-center justify-center text-slate-500 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="p-3 rounded-xl bg-[#f7f9fb] border border-slate-200">
            <p className="text-xs text-slate-500">রিপোর্টকৃত বিষয়</p>
            <p className="text-sm font-semibold text-[#0f172a] mt-0.5 line-clamp-2">{targetTitle}</p>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="report-reason" className="block text-xs font-semibold text-[#0f172a] mb-1.5">
              রিপোর্টের ধরন
            </label>
            <select
              id="report-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm"
            >
              {REPORT_REASONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="report-details" className="block text-xs font-semibold text-[#0f172a] mb-1.5">
              বিস্তারিত বিবরণ *
            </label>
            <textarea
              id="report-details"
              rows={3}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="কোন অংশটি নীতিমালার পরিপন্থী বলে মনে হচ্ছে তা স্পষ্টভাবে লিখুন..."
              className="w-full p-3 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm focus:outline-none focus:ring-2 focus:ring-[#0d9488]/30 focus:border-[#0d9488] focus:bg-white"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-4 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-[#f2f4f6] cursor-pointer"
            >
              বাতিল
            </button>
            <button
              type="submit"
              className="h-10 px-5 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold cursor-pointer"
            >
              রিপোর্ট জমা দিন
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
