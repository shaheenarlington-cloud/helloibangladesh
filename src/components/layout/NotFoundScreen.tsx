import React from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Bot,
  Compass,
  Home,
  Users,
} from 'lucide-react';
import { useLanguage } from '../../i18n/translations';
import { AppScreen } from '../../types';

interface NotFoundScreenProps {
  invalidPath?: string;
  isAuthenticated: boolean;
  onGoHome: () => void;
  onGoBack: () => void;
  onNavigate?: (screen: AppScreen) => void;
}

export const NotFoundScreen: React.FC<NotFoundScreenProps> = ({
  invalidPath,
  isAuthenticated,
  onGoHome,
  onGoBack,
  onNavigate,
}) => {
  const { lang } = useLanguage();

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-10 text-center space-y-6">
        <div className="w-14 h-14 rounded-2xl bg-[#f2f4f6] border border-slate-200 mx-auto flex items-center justify-center">
          <Compass className="w-7 h-7 text-[#0d9488]" />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold tracking-widest uppercase text-[#0d9488] tabular-nums">
            {lang === 'bn' ? 'ত্রুটি ৪০৪' : 'ERROR 404'}
          </p>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
            {lang === 'bn'
              ? 'অনুরোধকৃত পৃষ্ঠাটি পাওয়া যায়নি'
              : 'The requested page could not be found'}
          </h1>
          <p className="text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
            {lang === 'bn'
              ? 'আপনি যে ঠিকানায় প্রবেশের চেষ্টা করেছেন তা ভুল হতে পারে অথবা পৃষ্ঠাটি সরানো হয়েছে।'
              : 'The address you entered may be incorrect, outdated, or the requested record does not exist.'}
          </p>
          {invalidPath && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#f7f9fb] border border-slate-200 text-xs font-mono text-slate-600 mt-2 max-w-full overflow-x-auto">
              <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>{invalidPath}</span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={onGoBack}
            className="h-10 px-4 rounded-xl border border-slate-200 bg-[#f7f9fb] hover:bg-[#f2f4f6] text-xs sm:text-sm font-semibold text-[#0f172a] inline-flex items-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{lang === 'bn' ? 'পূর্ববর্তী পেজে ফিরুন' : 'Go Back'}</span>
          </button>
          <button
            type="button"
            onClick={onGoHome}
            className="h-10 px-5 rounded-xl bg-[#0d9488] hover:bg-[#0f766e] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>
              {isAuthenticated
                ? lang === 'bn'
                  ? 'হোম পেজে ফিরে যান'
                  : 'Back to Home'
                : lang === 'bn'
                  ? 'লগইন পেজে যান'
                  : 'Go to Sign In'}
            </span>
          </button>
        </div>

        {isAuthenticated && onNavigate && (
          <div className="pt-6 border-t border-slate-100">
            <p className="text-xs font-semibold text-slate-500 mb-3">
              {lang === 'bn' ? 'দ্রুত নেভিগেশন' : 'Quick Links'}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => onNavigate('civic_issues')}
                className="px-3 py-2 rounded-xl border border-slate-200 bg-[#f7f9fb] hover:bg-[#f2f4f6] text-xs font-semibold text-[#0f172a] cursor-pointer"
              >
                {lang === 'bn' ? 'নাগরিক সমস্যা' : 'Civic Issues'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('directory')}
                className="px-3 py-2 rounded-xl border border-slate-200 bg-[#f7f9fb] hover:bg-[#f2f4f6] text-xs font-semibold text-[#0f172a] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Users className="w-3.5 h-3.5 text-[#0d9488]" />
                {lang === 'bn' ? 'পেশাজীবী ডিরেক্টরি' : 'Member Directory'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('ai_assistant')}
                className="px-3 py-2 rounded-xl border border-slate-200 bg-[#f7f9fb] hover:bg-[#f2f4f6] text-xs font-semibold text-[#0f172a] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Bot className="w-3.5 h-3.5 text-[#0d9488]" />
                {lang === 'bn' ? 'AI সহায়ক' : 'AI Assistant'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
