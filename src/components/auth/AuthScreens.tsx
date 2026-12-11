import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Upload,
  User,
  Briefcase,
} from 'lucide-react';
import { HERO_BANNER_IMAGE, REGIONS } from '../../data/mockData';
import { AppScreen, AuthTab, PendingRegistration } from '../../types';
import { formatSecondsBn } from '../../utils/formatters';
import { BrandMark } from '../ui/MediaElements';

interface AuthScreensProps {
  screen: 'auth' | 'forgot_password' | 'otp' | 'pending_approval';
  authTab: AuthTab;
  setAuthTab: (tab: AuthTab) => void;
  setScreen: (screen: AppScreen) => void;
  onLoginSuccess: (role: 'member' | 'admin', email?: string) => void;
  onRegisterSubmit: (registration: Omit<PendingRegistration, 'id' | 'submittedAt'>) => void;
  lastSubmittedRegistration: PendingRegistration | null;
  otpPurpose: 'register' | 'reset';
  setOtpPurpose: (purpose: 'register' | 'reset') => void;
}

export const AuthScreens: React.FC<AuthScreensProps> = ({
  screen,
  authTab,
  setAuthTab,
  setScreen,
  onLoginSuccess,
  onRegisterSubmit,
  lastSubmittedRegistration,
  otpPurpose,
  setOtpPurpose,
}) => {
  // Login state
  const [loginEmail, setLoginEmail] = useState('tanvir.urban@bdcivic.org');
  const [loginPassword, setLoginPassword] = useState('Bangladesh@2026');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loginError, setLoginError] = useState('');

  // Registration state
  const [fullName, setFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regMobile, setRegMobile] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [profession, setProfession] = useState('');
  const [organization, setOrganization] = useState('');
  const [region, setRegion] = useState('ঢাকা');
  const [bio, setBio] = useState('');
  const [avatarPreview, setAvatarPreview] = useState<string | undefined>(undefined);
  const [regError, setRegError] = useState('');

  // Forgot Password state
  const [forgotContact, setForgotContact] = useState('');
  const [forgotError, setForgotError] = useState('');

  // OTP state
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [otpCountdown, setOtpCountdown] = useState(45);
  const [otpError, setOtpError] = useState('');
  const [otpSuccessBanner, setOtpSuccessBanner] = useState('');
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (screen !== 'otp') return;
    setOtpCountdown(45);
    setOtpDigits(['', '', '', '', '', '']);
    setOtpError('');
    setOtpSuccessBanner('');
  }, [screen]);

  useEffect(() => {
    if (screen !== 'otp' || otpCountdown <= 0) return;
    const timer = window.setInterval(() => {
      setOtpCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [screen, otpCountdown]);

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatarPreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail.trim() || !loginPassword.trim()) {
      setLoginError('অনুগ্রহ করে ইমেইল বা মোবাইল নম্বর এবং পাসওয়ার্ড লিখুন।');
      return;
    }
    setLoginError('');
    const isAdminEmail = loginEmail.toLowerCase().includes('tanvir') || loginEmail.toLowerCase().includes('admin');
    onLoginSuccess(isAdminEmail ? 'admin' : 'member', loginEmail);
  };

  const handleRegisterFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !regEmail.trim() || !regMobile.trim() || !regPassword.trim() || !profession.trim()) {
      setRegError('অনুগ্রহ করে সকল আবশ্যকীয় তথ্য (নাম, ইমেইল, মোবাইল, পাসওয়ার্ড ও পেশা) পূরণ করুন।');
      return;
    }
    setRegError('');
    onRegisterSubmit({
      name: fullName.trim(),
      email: regEmail.trim(),
      mobile: regMobile.trim(),
      profession: profession.trim(),
      organization: organization.trim() || 'স্বতন্ত্র পেশাজীবী',
      region,
      bio: bio.trim() || 'বাংলাদেশের ইতিবাচক নাগরিক ও পেশাদার উন্নয়নে সক্রিয় সদস্য।',
      avatar: avatarPreview,
    });
    setOtpPurpose('register');
    setScreen('otp');
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotContact.trim()) {
      setForgotError('আপনার নিবন্ধিত ইমেইল বা মোবাইল নম্বর লিখুন।');
      return;
    }
    setForgotError('');
    setOtpPurpose('reset');
    setScreen('otp');
  };

  const handleOtpChange = (index: number, rawValue: string) => {
    const clean = rawValue.replace(/[^\d০-৯]/g, '').slice(-1);
    const updated = [...otpDigits];
    updated[index] = clean;
    setOtpDigits(updated);
    setOtpError('');
    if (clean && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpVerify = (e: React.FormEvent) => {
    e.preventDefault();
    const code = otpDigits.join('');
    if (code.length < 6) {
      setOtpError('অনুগ্রহ করে ৬ অঙ্কের সম্পূর্ণ যাচাইকরণ কোডটি লিখুন।');
      return;
    }
    if (otpPurpose === 'register') {
      setAuthTab('pending');
      setScreen('pending_approval');
    } else {
      setOtpSuccessBanner('পাসওয়ার্ড রিসেট যাচাইকরণ সম্পন্ন হয়েছে। এখন নতুন পাসওয়ার্ড দিয়ে লগইন করতে পারেন।');
      window.setTimeout(() => {
        setAuthTab('login');
        setScreen('auth');
      }, 1200);
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f9fb] flex flex-col lg:grid lg:grid-cols-12">
      {/* Left Brand Panel (Desktop prominent navy editorial showcase, compact header on mobile) */}
      <aside className="lg:col-span-5 xl:col-span-6 relative bg-[#0f172a] text-white flex flex-col justify-between overflow-hidden">
        <img
          src={HERO_BANNER_IMAGE}
          alt="ঢাকার হাতিরঝিল এবং আধুনিক নাগরিক অবকাঠামো"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a] via-[#0f172a]/80 to-[#0f172a]/70" />

        <div className="relative z-10 p-6 sm:p-10 lg:p-14 flex flex-col justify-between h-full gap-8">
          <div className="flex items-center gap-3">
            <BrandMark size={34} />
            <span className="text-lg sm:text-xl font-bold tracking-tight text-white">
              হ্যালো! সবার আগে বাংলাদেশ
            </span>
          </div>

          <div className="max-w-xl space-y-5 my-auto py-4">
            <p className="text-sm font-medium text-[#5eead4] tracking-wide">
              নাগরিক দায়িত্ববোধ · পেশাদার সংযোগ · জাতীয় অগ্রগতি
            </p>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold leading-snug text-white">
              বাংলাদেশের নাগরিক, পেশাজীবী ও নেতৃত্বস্থানীয় মানুষদের সম্মিলিত মঞ্চ
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              নগর উন্নয়ন, জনস্বাস্থ্য, কারিগরি শিক্ষা এবং টেকসই অর্থনীতির বাস্তবভিত্তিক আলোচনায় যুক্ত হোন। যাচাইকৃত সদস্যদের সাথে অভিজ্ঞতা বিনিময় করে গড়ে তুলুন আগামীর বাংলাদেশ।
            </p>

            <div className="hidden sm:grid grid-cols-3 gap-4 pt-4 border-t border-white/15">
              <div>
                <p className="text-xl font-bold tabular-nums text-white">১২,৪০০+</p>
                <p className="text-xs text-slate-300 mt-1">যাচাইকৃত পেশাজীবী</p>
              </div>
              <div>
                <p className="text-xl font-bold tabular-nums text-white">৬৪ জেলা</p>
                <p className="text-xs text-slate-300 mt-1">আঞ্চলিক সংযোগ</p>
              </div>
              <div>
                <p className="text-xl font-bold tabular-nums text-white">১০০%</p>
                <p className="text-xs text-slate-300 mt-1">নিরাপদ ও যাচাইকৃত</p>
              </div>
            </div>
          </div>

          <p className="hidden lg:block text-xs text-slate-400">
            © ২০২৬ হ্যালো! সবার আগে বাংলাদেশ — নাগরিক ও পেশাদার নেটওয়ার্ক
          </p>
        </div>
      </aside>

      {/* Right Interactive Auth Panel */}
      <main className="lg:col-span-7 xl:col-span-6 flex items-center justify-center p-4 sm:p-8 lg:p-12">
        <div className="w-full max-w-xl bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
          {screen === 'auth' && (
            <>
              {/* Segmented Tabs: Login / Register / Pending */}
              <div
                role="tablist"
                aria-label="প্রবেশ ও নিবন্ধন মাধ্যম"
                className="grid grid-cols-3 gap-1 p-1 bg-[#f2f4f6] rounded-xl mb-6 border border-slate-200"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={authTab === 'login'}
                  onClick={() => setAuthTab('login')}
                  className={`py-2.5 px-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap ${
                    authTab === 'login'
                      ? 'bg-white text-[#0f172a] shadow-sm'
                      : 'text-slate-600 hover:text-[#0f172a]'
                  }`}
                >
                  লগইন
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={authTab === 'register'}
                  onClick={() => setAuthTab('register')}
                  className={`py-2.5 px-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap ${
                    authTab === 'register'
                      ? 'bg-white text-[#0f172a] shadow-sm'
                      : 'text-slate-600 hover:text-[#0f172a]'
                  }`}
                >
                  নিবন্ধন
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={authTab === 'pending'}
                  onClick={() => setAuthTab('pending')}
                  className={`py-2.5 px-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap ${
                    authTab === 'pending'
                      ? 'bg-white text-[#0f172a] shadow-sm'
                      : 'text-slate-600 hover:text-[#0f172a]'
                  }`}
                >
                  অনুমোদনের অপেক্ষায়
                </button>
              </div>

              {authTab === 'login' && (
                <div>
                  <div className="mb-6">
                    <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">আপনার অ্যাকাউন্টে প্রবেশ করুন</h2>
                    <p className="text-sm text-slate-600 mt-1">
                      নাগরিক ফোরাম ও পেশাদার ডিরেক্টরিতে যুক্ত হতে লগইন করুন।
                    </p>
                  </div>

                  {loginError && (
                    <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm">
                      {loginError}
                    </div>
                  )}

                  <form onSubmit={handleLoginSubmit} className="space-y-4">
                    <div>
                      <label htmlFor="login-email" className="block text-sm font-medium text-[#0f172a] mb-1.5">
                        ইমেইল ঠিকানা বা মোবাইল নম্বর
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          id="login-email"
                          type="text"
                          value={loginEmail}
                          onChange={(e) => setLoginEmail(e.target.value)}
                          placeholder="example@domain.com বা ০১৭XXXXXXXX"
                          className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm text-[#0f172a] focus:outline-none focus:ring-2 focus:ring-[#0d9488]/30 focus:border-[#0d9488] focus:bg-white transition-colors"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="login-password" className="block text-sm font-medium text-[#0f172a] mb-1.5">
                        পাসওয়ার্ড
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          id="login-password"
                          type={showLoginPassword ? 'text' : 'password'}
                          value={loginPassword}
                          onChange={(e) => setLoginPassword(e.target.value)}
                          placeholder="আপনার পাসওয়ার্ড লিখুন"
                          className="w-full h-11 pl-10 pr-11 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm text-[#0f172a] focus:outline-none focus:ring-2 focus:ring-[#0d9488]/30 focus:border-[#0d9488] focus:bg-white transition-colors"
                        />
                        <button
                          type="button"
                          onClick={() => setShowLoginPassword((prev) => !prev)}
                          aria-label={showLoginPassword ? 'পাসওয়ার্ড লুকান' : 'পাসওয়ার্ড দেখুন'}
                          className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center text-slate-500 hover:text-[#0f172a] rounded-lg"
                        >
                          {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(e.target.checked)}
                          className="w-4 h-4 rounded border-slate-300 text-[#0d9488] focus:ring-[#0d9488]"
                        />
                        আমাকে মনে রাখুন
                      </label>
                      <button
                        type="button"
                        onClick={() => setScreen('forgot_password')}
                        className="text-sm font-medium text-[#0d9488] hover:text-[#0f766e] hover:underline whitespace-nowrap"
                      >
                        পাসওয়ার্ড ভুলে গেছেন?
                      </button>
                    </div>

                    <button
                      type="submit"
                      className="w-full h-11 rounded-xl bg-[#0f172a] hover:bg-slate-800 text-white font-semibold text-sm transition-colors cursor-pointer"
                    >
                      লগইন করুন
                    </button>
                  </form>

                  {/* Quick role access for seamless review */}
                  <div className="mt-6 pt-5 border-t border-slate-200">
                    <p className="text-xs font-medium text-slate-500 mb-3">
                      দ্রুত ডেমো প্রবেশ (সরাসরি অভিজ্ঞতা যাচাইয়ের জন্য):
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => onLoginSuccess('member', 'nusrat.fintech@bdcivic.org')}
                        className="h-10 px-3 rounded-xl border border-slate-200 bg-[#f7f9fb] hover:bg-[#f2f4f6] text-xs font-semibold text-[#0f172a] transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
                      >
                        <User className="w-3.5 h-3.5 text-[#0d9488]" />
                        সদস্য হিসেবে প্রবেশ
                      </button>
                      <button
                        type="button"
                        onClick={() => onLoginSuccess('admin', 'tanvir.urban@bdcivic.org')}
                        className="h-10 px-3 rounded-xl border border-slate-200 bg-[#f7f9fb] hover:bg-[#f2f4f6] text-xs font-semibold text-[#0f172a] transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
                      >
                        <ShieldCheck className="w-3.5 h-3.5 text-[#0d9488]" />
                        প্রশাসক হিসেবে প্রবেশ
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {authTab === 'register' && (
                <div>
                  <div className="mb-5">
                    <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">নতুন সদস্য নিবন্ধন</h2>
                    <p className="text-sm text-slate-600 mt-1">
                      আপনার সঠিক তথ্য দিয়ে আবেদন করুন। ওটিপি ও প্রশাসনিক যাচাই শেষে অ্যাকাউন্ট সক্রিয় হবে।
                    </p>
                  </div>

                  {regError && (
                    <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm">
                      {regError}
                    </div>
                  )}

                  <form onSubmit={handleRegisterFormSubmit} className="space-y-4">
                    {/* Profile Image Upload */}
                    <div className="flex items-center gap-4 p-3 rounded-xl bg-[#f7f9fb] border border-slate-200">
                      <div className="w-14 h-14 rounded-full bg-[#0f172a] text-white flex items-center justify-center overflow-hidden shrink-0 border border-slate-200">
                        {avatarPreview ? (
                          <img src={avatarPreview} alt="প্রোফাইল ছবি প্রিভিউ" className="w-full h-full object-cover" />
                        ) : (
                          <User className="w-6 h-6 text-slate-300" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-[#0f172a]">প্রোফাইল ছবি আপলোড</p>
                        <p className="text-xs text-slate-500 truncate">স্পষ্ট মুখাবয়বের ছবি যুক্ত করুন (JPG/PNG)</p>
                      </div>
                      <label className="h-9 px-3 rounded-lg border border-slate-200 bg-white hover:bg-[#f2f4f6] text-xs font-semibold text-[#0f172a] inline-flex items-center gap-1.5 cursor-pointer shrink-0">
                        <Upload className="w-3.5 h-3.5 text-[#0d9488]" />
                        ছবি বাছাই
                        <input type="file" accept="image/*" onChange={handleAvatarUpload} className="sr-only" />
                      </label>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label htmlFor="reg-name" className="block text-xs font-semibold text-[#0f172a] mb-1">
                          পূর্ণ নাম *
                        </label>
                        <input
                          id="reg-name"
                          type="text"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="যেমন: আরিফুল ইসলাম"
                          className="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm focus:outline-none focus:ring-2 focus:ring-[#0d9488]/30 focus:border-[#0d9488] focus:bg-white"
                        />
                      </div>
                      <div>
                        <label htmlFor="reg-mobile" className="block text-xs font-semibold text-[#0f172a] mb-1">
                          মোবাইল নম্বর *
                        </label>
                        <div className="relative">
                          <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            id="reg-mobile"
                            type="tel"
                            value={regMobile}
                            onChange={(e) => setRegMobile(e.target.value)}
                            placeholder="০১৭XXXXXXXX"
                            className="w-full h-10 pl-9 pr-3.5 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm focus:outline-none focus:ring-2 focus:ring-[#0d9488]/30 focus:border-[#0d9488] focus:bg-white"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label htmlFor="reg-email" className="block text-xs font-semibold text-[#0f172a] mb-1">
                          ইমেইল ঠিকানা *
                        </label>
                        <input
                          id="reg-email"
                          type="email"
                          value={regEmail}
                          onChange={(e) => setRegEmail(e.target.value)}
                          placeholder="name@example.com"
                          className="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm focus:outline-none focus:ring-2 focus:ring-[#0d9488]/30 focus:border-[#0d9488] focus:bg-white"
                        />
                      </div>
                      <div>
                        <label htmlFor="reg-password" className="block text-xs font-semibold text-[#0f172a] mb-1">
                          পাসওয়ার্ড *
                        </label>
                        <div className="relative">
                          <input
                            id="reg-password"
                            type={showRegPassword ? 'text' : 'password'}
                            value={regPassword}
                            onChange={(e) => setRegPassword(e.target.value)}
                            placeholder="কমপক্ষে ৮ অক্ষর"
                            className="w-full h-10 pl-3.5 pr-10 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm focus:outline-none focus:ring-2 focus:ring-[#0d9488]/30 focus:border-[#0d9488] focus:bg-white"
                          />
                          <button
                            type="button"
                            onClick={() => setShowRegPassword((p) => !p)}
                            aria-label="পাসওয়ার্ড দেখুন বা লুকান"
                            className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-slate-500"
                          >
                            {showRegPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label htmlFor="reg-profession" className="block text-xs font-semibold text-[#0f172a] mb-1">
                          পেশা *
                        </label>
                        <div className="relative">
                          <Briefcase className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            id="reg-profession"
                            type="text"
                            value={profession}
                            onChange={(e) => setProfession(e.target.value)}
                            placeholder="যেমন: সিভিল ইঞ্জিনিয়ার"
                            className="w-full h-10 pl-9 pr-3.5 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm focus:outline-none focus:ring-2 focus:ring-[#0d9488]/30 focus:border-[#0d9488] focus:bg-white"
                          />
                        </div>
                      </div>
                      <div>
                        <label htmlFor="reg-region" className="block text-xs font-semibold text-[#0f172a] mb-1">
                          জেলা / অঞ্চল
                        </label>
                        <div className="relative">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                          <select
                            id="reg-region"
                            value={region}
                            onChange={(e) => setRegion(e.target.value)}
                            className="w-full h-10 pl-9 pr-3.5 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm focus:outline-none focus:ring-2 focus:ring-[#0d9488]/30 focus:border-[#0d9488] focus:bg-white"
                          >
                            {REGIONS.filter((r) => r !== 'সকল অঞ্চল').map((r) => (
                              <option key={r} value={r}>
                                {r}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="reg-org" className="block text-xs font-semibold text-[#0f172a] mb-1">
                        প্রতিষ্ঠান / কর্মক্ষেত্র
                      </label>
                      <input
                        id="reg-org"
                        type="text"
                        value={organization}
                        onChange={(e) => setOrganization(e.target.value)}
                        placeholder="আপনার বর্তমান প্রতিষ্ঠান বা উদ্যোগের নাম"
                        className="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm focus:outline-none focus:ring-2 focus:ring-[#0d9488]/30 focus:border-[#0d9488] focus:bg-white"
                      />
                    </div>

                    <div>
                      <label htmlFor="reg-bio" className="block text-xs font-semibold text-[#0f172a] mb-1">
                        সংক্ষিপ্ত পরিচিতি
                      </label>
                      <textarea
                        id="reg-bio"
                        rows={2}
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        placeholder="আপনার কর্মক্ষেত্র ও নাগরিক আগ্রহ সম্পর্কে ২-৩ লাইনে লিখুন..."
                        className="w-full p-3 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm focus:outline-none focus:ring-2 focus:ring-[#0d9488]/30 focus:border-[#0d9488] focus:bg-white resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full h-11 rounded-xl bg-[#0d9488] hover:bg-[#0f766e] text-white font-semibold text-sm transition-colors cursor-pointer"
                    >
                      নিবন্ধন সম্পন্ন ও ওটিপি যাচাই করুন
                    </button>
                  </form>
                </div>
              )}

              {authTab === 'pending' && (
                <PendingApprovalView
                  registration={lastSubmittedRegistration}
                  onBackToLogin={() => {
                    setAuthTab('login');
                    setScreen('auth');
                  }}
                />
              )}
            </>
          )}

          {screen === 'pending_approval' && (
            <PendingApprovalView
              registration={lastSubmittedRegistration}
              onBackToLogin={() => {
                setAuthTab('login');
                setScreen('auth');
              }}
            />
          )}

          {screen === 'forgot_password' && (
            <div>
              <button
                type="button"
                onClick={() => {
                  setAuthTab('login');
                  setScreen('auth');
                }}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0f172a] mb-5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                লগইন পাতায় ফিরে যান
              </button>

              <div className="w-12 h-12 rounded-2xl bg-[#f2f4f6] border border-slate-200 flex items-center justify-center mb-4">
                <KeyRound className="w-6 h-6 text-[#0d9488]" />
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">পাসওয়ার্ড ভুলে গেছেন?</h2>
              <p className="text-sm text-slate-600 mt-1.5 mb-6 leading-relaxed">
                চিন্তার কারণ নেই। আপনার নিবন্ধিত ইমেইল ঠিকানা বা মোবাইল নম্বর দিন—আমরা যাচাইকরণ কোড ও রিসেট লিংক পাঠিয়ে দেব।
              </p>

              {forgotError && (
                <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm">
                  {forgotError}
                </div>
              )}

              <form onSubmit={handleForgotSubmit} className="space-y-4">
                <div>
                  <label htmlFor="forgot-contact" className="block text-sm font-medium text-[#0f172a] mb-1.5">
                    ইমেইল ঠিকানা বা মোবাইল নম্বর
                  </label>
                  <input
                    id="forgot-contact"
                    type="text"
                    value={forgotContact}
                    onChange={(e) => setForgotContact(e.target.value)}
                    placeholder="example@domain.com বা ০১৭XXXXXXXX"
                    className="w-full h-11 px-4 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm focus:outline-none focus:ring-2 focus:ring-[#0d9488]/30 focus:border-[#0d9488] focus:bg-white"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full h-11 rounded-xl bg-[#0f172a] hover:bg-slate-800 text-white font-semibold text-sm transition-colors cursor-pointer"
                >
                  রিসেট লিংক পাঠান
                </button>
              </form>

              <div className="mt-6 pt-5 border-t border-slate-200 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab('login');
                    setScreen('auth');
                  }}
                  className="text-sm font-medium text-[#0d9488] hover:underline cursor-pointer"
                >
                  পাসওয়ার্ড মনে পড়েছে? লগইন করুন
                </button>
              </div>
            </div>
          )}

          {screen === 'otp' && (
            <div>
              <button
                type="button"
                onClick={() => setScreen(otpPurpose === 'register' ? 'auth' : 'forgot_password')}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0f172a] mb-5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                পিছনে যান
              </button>

              <div className="w-12 h-12 rounded-2xl bg-[#f2f4f6] border border-slate-200 flex items-center justify-center mb-4">
                <ShieldCheck className="w-6 h-6 text-[#0d9488]" />
              </div>

              <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">ওটিপি যাচাইকরণ</h2>
              <p className="text-sm text-slate-600 mt-1.5 mb-6 leading-relaxed">
                আপনার প্রদত্ত মোবাইল নম্বর ও ইমেইলে ৬ অঙ্কের একটি নিরাপত্তা কোড পাঠানো হয়েছে। নিচের ঘরে কোডটি লিখুন।
              </p>

              {otpError && (
                <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm">
                  {otpError}
                </div>
              )}

              {otpSuccessBanner && (
                <div className="mb-4 p-3 rounded-xl bg-teal-50 border border-teal-200 text-teal-900 text-sm flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#0d9488] shrink-0" />
                  <span>{otpSuccessBanner}</span>
                </div>
              )}

              <form onSubmit={handleOtpVerify} className="space-y-6">
                <div className="grid grid-cols-6 gap-2 sm:gap-3" dir="ltr">
                  {otpDigits.map((digit, index) => (
                    <input
                      key={index}
                      ref={(el) => {
                        otpRefs.current[index] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(index, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(index, e)}
                      aria-label={`কোডের ${index + 1} নম্বর অঙ্ক`}
                      className="h-12 sm:h-14 text-center text-lg sm:text-xl font-bold tabular-nums rounded-xl border border-slate-200 bg-[#f7f9fb] text-[#0f172a] focus:outline-none focus:ring-2 focus:ring-[#0d9488]/30 focus:border-[#0d9488] focus:bg-white"
                    />
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <button
                    type="button"
                    disabled={otpCountdown > 0}
                    onClick={() => setOtpCountdown(45)}
                    className={`font-medium transition-colors ${
                      otpCountdown > 0
                        ? 'text-slate-400 cursor-not-allowed'
                        : 'text-[#0d9488] hover:underline cursor-pointer'
                    }`}
                  >
                    {otpCountdown > 0
                      ? `পুনরায় কোড পাঠান (${formatSecondsBn(otpCountdown)})`
                      : 'পুনরায় কোড পাঠান'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setOtpDigits(['১', '২', '৩', '৪', '৫', '৬'])}
                    className="text-xs font-medium text-slate-500 hover:text-[#0f172a] underline cursor-pointer"
                  >
                    ডেমো কোড বসান
                  </button>
                </div>

                <button
                  type="submit"
                  className="w-full h-11 rounded-xl bg-[#0d9488] hover:bg-[#0f766e] text-white font-semibold text-sm transition-colors cursor-pointer"
                >
                  যাচাই করুন
                </button>
              </form>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

interface PendingApprovalViewProps {
  registration: PendingRegistration | null;
  onBackToLogin: () => void;
}

const PendingApprovalView: React.FC<PendingApprovalViewProps> = ({ registration, onBackToLogin }) => (
  <div className="text-center py-4">
    <div className="w-16 h-16 rounded-2xl bg-[#f2f4f6] border border-slate-200 flex items-center justify-center mx-auto mb-5">
      <Clock className="w-8 h-8 text-[#0d9488]" />
    </div>

    <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">অনুমোদনের অপেক্ষায়</h2>
    <p className="text-sm text-slate-600 mt-2.5 max-w-md mx-auto leading-relaxed">
      নিবন্ধনের পর প্রশাসকের অনুমোদন প্রয়োজন। আমাদের মডারেশন দল আপনার পেশাগত ও নাগরিক তথ্য যাচাই করে শীঘ্রই অ্যাকাউন্টটি সক্রিয় করে দেবে।
    </p>

    <div className="mt-6 p-4 rounded-xl bg-[#f7f9fb] border border-slate-200 text-left space-y-2">
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>আবেদনের অবস্থা</span>
        <span className="font-semibold text-amber-700">যাচাইকরণ চলমান</span>
      </div>
      <div className="pt-2 border-t border-slate-200 space-y-1 text-sm">
        <p className="font-semibold text-[#0f172a]">
          {registration ? registration.name : 'শামসুল আরেফিন ভূঁইয়া'}
        </p>
        <p className="text-xs text-slate-600">
          {registration ? `${registration.profession} · ${registration.region}` : 'আইনজীবী ও নাগরিক অধিকার কর্মী · ঢাকা'}
        </p>
        <p className="text-xs text-slate-500">
          {registration ? registration.email : 'shamsul.law@bdmail.com'}
        </p>
      </div>
    </div>

    <p className="text-xs text-slate-500 mt-4">
      ইঙ্গিত: প্রশাসক হিসেবে লগইন করে আপনি &ldquo;প্রশাসনিক ড্যাশবোর্ড&rdquo; থেকে এই আবেদনটি সাথে সাথে অনুমোদন করতে পারবেন।
    </p>

    <button
      type="button"
      onClick={onBackToLogin}
      className="mt-6 w-full h-11 rounded-xl bg-[#0f172a] hover:bg-slate-800 text-white font-semibold text-sm transition-colors cursor-pointer"
    >
      লগইন পাতায় ফিরে যান
    </button>
  </div>
);
