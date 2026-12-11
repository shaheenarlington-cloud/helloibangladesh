import React, { createContext, useContext, useState } from 'react';
import { AppScreen } from '../types';

export type Language = 'bn' | 'en';

export type NavGroupId =
  | 'civic'
  | 'community'
  | 'opportunities'
  | 'intelligence'
  | 'governance';

interface TranslationBundle {
  brandName: string;
  shortBrandName: string;
  brandSubtitle: string;
  navGroups: Record<NavGroupId, { label: string; shortLabel: string; description: string }>;
  sections: Record<AppScreen, { label: string; shortLabel: string; description: string }>;
  common: {
    home: string;
    account: string;
    back: string;
    expandSidebar: string;
    collapseSidebar: string;
    notifications: string;
    noNotifications: string;
    markAllRead: string;
    signOut: string;
    profile: string;
    messagesAndRequests: string;
    guidelinesAndAppeals: string;
    adminDashboard: string;
    menu: string;
    close: string;
    searchPlaceholder: string;
    verifiedBadge: string;
    estimateLabel: string;
    aiInsightLabel: string;
    humanApprovalRequired: string;
    exportCsv: string;
    exportJson: string;
    languageLabel: string;
    quickWritePost: string;
    memberProfile: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationBundle> = {
  bn: {
    brandName: 'হ্যালো! সবার আগে বাংলাদেশ',
    shortBrandName: 'হ্যালো! বাংলাদেশ',
    brandSubtitle: 'নাগরিক ও পেশাজীবী নেটওয়ার্ক',
    navGroups: {
      civic: {
        label: 'নাগরিক কেন্দ্র',
        shortLabel: 'নাগরিক',
        description: 'মূল ফিড, নাগরিক সমস্যা, উন্নয়ন প্রকল্প ও জনসেবা',
      },
      community: {
        label: 'কমিউনিটি ও নেটওয়ার্ক',
        shortLabel: 'নেটওয়ার্ক',
        description: 'পেশাজীবী ডিরেক্টরি, গ্রুপ, জরিপ ও বার্তা',
      },
      opportunities: {
        label: 'সেবা ও সুযোগ',
        shortLabel: 'সুযোগ',
        description: 'ক্যারিয়ার, শিক্ষা, গবেষণা ও সামাজিক উদ্যোগ',
      },
      intelligence: {
        label: 'জ্ঞান, বিশ্বাস ও AI',
        shortLabel: 'জ্ঞান ও AI',
        description: 'ডিজিটাল ইন্টেলিজেন্স, জ্ঞান গ্রাফ, সনদ ও AI সহায়ক',
      },
      governance: {
        label: 'শাসন ও প্রশাসন',
        shortLabel: 'প্রশাসন',
        description: 'প্রশাসনিক ড্যাশবোর্ড, নীতিমালা ও আপিল ব্যবস্থা',
      },
    },
    sections: {
      auth: {
        label: 'লগইন ও নিবন্ধন',
        shortLabel: 'প্রবেশ',
        description: 'অ্যাকাউন্ট প্রবেশ ও যাচাইকরণ',
      },
      forgot_password: {
        label: 'পাসওয়ার্ড পুনরুদ্ধার',
        shortLabel: 'পাসওয়ার্ড',
        description: 'পাসওয়ার্ড রিসেট লিংক',
      },
      otp: {
        label: 'ওটিপি যাচাইকরণ',
        shortLabel: 'ওটিপি',
        description: '৬ সংখ্যার নিরাপত্তা কোড',
      },
      pending_approval: {
        label: 'অনুমোদনের অপেক্ষায়',
        shortLabel: 'অপেক্ষমাণ',
        description: 'প্রশাসনিক সদস্য যাচাইকরণ',
      },
      feed: {
        label: 'হোম ফিড',
        shortLabel: 'হোম',
        description: 'নাগরিক আলোচনা ও সাম্প্রতিক আপডেট',
      },
      post_detail: {
        label: 'পোস্ট বিস্তারিত',
        shortLabel: 'পোস্ট',
        description: 'সম্পূর্ণ আলোচনা, সমাধান ও মন্তব্য',
      },
      create_post: {
        label: 'পোস্ট লিখুন',
        shortLabel: 'লিখুন',
        description: 'দর্শক ও মন্তব্য নিয়ন্ত্রণসহ নতুন পোস্ট',
      },
      citizen_services: {
        label: 'নাগরিক সেবা',
        shortLabel: 'নাগরিক সেবা',
        description: 'জনসেবা সহায়িকা, প্রয়োজনীয় কাগজপত্র ও দিকনির্দেশনা',
      },
      civic_issues: {
        label: 'নাগরিক সমস্যা',
        shortLabel: 'সমস্যা',
        description: 'সমস্যা প্রতিবেদন, সমাধান প্রস্তাব ও অবস্থা ট্র্যাকিং',
      },
      development_projects: {
        label: 'উন্নয়ন প্রকল্প',
        shortLabel: 'প্রকল্প',
        description: 'প্রকাশিত প্রকল্প অগ্রগতি ও নাগরিক পর্যবেক্ষণ',
      },
      directory: {
        label: 'পেশাজীবী ডিরেক্টরি',
        shortLabel: 'ডিরেক্টরি',
        description: 'পেশা, দক্ষতা ও জেলা অনুযায়ী সদস্য অনুসন্ধান',
      },
      groups: {
        label: 'কমিউনিটি গ্রুপ',
        shortLabel: 'গ্রুপ',
        description: 'জেলা, পেশা, শিল্পখাত ও আগ্রহভিত্তিক গ্রুপ',
      },
      campaigns: {
        label: 'প্রচারাভিযান ও জরিপ',
        shortLabel: 'জরিপ',
        description: 'নাগরিক উদ্যোগ, জনমত পোল ও জরিপ',
      },
      messages: {
        label: 'বার্তা ও সংযোগ',
        shortLabel: 'বার্তা',
        description: 'ব্যক্তিগত বার্তা, সংযোগ অনুরোধ ও অনুসৃত বিষয়',
      },
      business_career: {
        label: 'ব্যবসা ও ক্যারিয়ার',
        shortLabel: 'ক্যারিয়ার',
        description: 'উদ্যোক্তা সংযোগ, ফেলোশিপ ও কর্মসংস্থান সুযোগ',
      },
      education_research: {
        label: 'শিক্ষা ও গবেষণা',
        shortLabel: 'শিক্ষা',
        description: 'বৃত্তি, প্রশিক্ষণ ও যৌথ গবেষণা সহযোগিতা',
      },
      social_services: {
        label: 'সামাজিক সেবা',
        shortLabel: 'সামাজিক সেবা',
        description: 'স্বেচ্ছাসেবী উদ্যোগ, ত্রাণ ও জনকল্যাণ কার্যক্রম',
      },
      intelligence: {
        label: 'জাতীয় ডিজিটাল ইন্টেলিজেন্স',
        shortLabel: 'ইন্টেলিজেন্স',
        description: 'বিভাগ, জেলা ও উপজেলা পর্যায়ের তথ্য বিশ্লেষণ',
      },
      knowledge_graph: {
        label: 'জ্ঞান গ্রাফ ও বিশেষজ্ঞ',
        shortLabel: 'জ্ঞান গ্রাফ',
        description: 'দক্ষতা, প্রতিষ্ঠান ও বিশেষজ্ঞ আবিষ্কার নেটওয়ার্ক',
      },
      trust_identity: {
        label: 'বিশ্বাস, পরিচয় ও গোপনীয়তা',
        shortLabel: 'বিশ্বাস ও সনদ',
        description: 'বহু-স্তর সনদ যাচাই, সুনাম ও গোপনীয়তা নিয়ন্ত্রণ',
      },
      ai_assistant: {
        label: 'AI নাগরিক সহায়ক',
        shortLabel: 'AI সহায়ক',
        description: 'দ্বিভাষিক সহায়তা, শ্রেণিবিন্যাস, অনুবাদ ও অনুসন্ধান',
      },
      analytics: {
        label: 'প্রভাব বিশ্লেষণ',
        shortLabel: 'প্রভাব',
        description: 'সামগ্রিক নাগরিক অংশগ্রহণ ও সমাধান প্রতিবেদন',
      },
      admin: {
        label: 'প্রশাসনিক ড্যাশবোর্ড',
        shortLabel: 'প্রশাসন',
        description: 'সদস্য অনুমোদন, মডারেশন, সনদ ও AI শাসন',
      },
      guidelines: {
        label: 'নীতিমালা ও আপিল',
        shortLabel: 'নীতিমালা',
        description: 'কমিউনিটি নির্দেশিকা, ব্লক তালিকা ও আপিল',
      },
      profile: {
        label: 'আমার প্রোফাইল',
        shortLabel: 'প্রোফাইল',
        description: 'পেশাগত পোর্টফোলিও, অভিজ্ঞতা ও সংরক্ষিত পোস্ট',
      },
      not_found: {
        label: 'পৃষ্ঠা পাওয়া যায়নি (৪০৪)',
        shortLabel: '৪০৪',
        description: 'অনুরোধকৃত ঠিকানাটি খুঁজে পাওয়া যায়নি',
      },
    },
    common: {
      home: 'হোম',
      account: 'অ্যাকাউন্ট',
      back: 'ফিরে যান',
      expandSidebar: 'সাইডবার প্রসারিত করুন',
      collapseSidebar: 'সাইডবার সংকুচিত করুন',
      notifications: 'নোটিফিকেশন',
      noNotifications: 'কোনো নতুন নোটিফিকেশন নেই।',
      markAllRead: 'সব পঠিত',
      signOut: 'লগআউট ও প্রবেশ পাতা',
      profile: 'আমার প্রোফাইল',
      messagesAndRequests: 'বার্তা ও সংযোগ',
      guidelinesAndAppeals: 'নীতিমালা ও আপিল',
      adminDashboard: 'প্রশাসনিক ড্যাশবোর্ড',
      menu: 'সকল মেনু',
      close: 'বন্ধ করুন',
      searchPlaceholder: 'অনুসন্ধান করুন...',
      verifiedBadge: 'যাচাইকৃত তথ্য',
      estimateLabel: 'পরিসংখ্যানগত অনুমান',
      aiInsightLabel: 'AI-সহায়তাপ্রাপ্ত বিশ্লেষণ (পরামর্শমূলক)',
      humanApprovalRequired: 'মানব প্রশাসকের চূড়ান্ত অনুমোদন আবশ্যক',
      exportCsv: 'CSV ডাউনলোড',
      exportJson: 'JSON ডাউনলোড',
      languageLabel: 'EN',
      quickWritePost: 'পোস্ট লিখুন',
      memberProfile: 'সদস্য প্রোফাইল',
    },
  },
  en: {
    brandName: 'Hello! Bangladesh First',
    shortBrandName: 'Hello! BD First',
    brandSubtitle: 'Civic & Professional Network',
    navGroups: {
      civic: {
        label: 'Civic Core',
        shortLabel: 'Civic',
        description: 'Home feed, civic issues, projects & public services',
      },
      community: {
        label: 'Community & Network',
        shortLabel: 'Network',
        description: 'Directory, groups, campaigns & messaging',
      },
      opportunities: {
        label: 'Services & Opportunities',
        shortLabel: 'Services',
        description: 'Careers, education, research & social drives',
      },
      intelligence: {
        label: 'Knowledge, Trust & AI',
        shortLabel: 'AI & Data',
        description: 'National intelligence, knowledge graph, trust & AI',
      },
      governance: {
        label: 'Governance & Admin',
        shortLabel: 'Admin',
        description: 'Admin oversight, guidelines & appeals',
      },
    },
    sections: {
      auth: {
        label: 'Sign In & Register',
        shortLabel: 'Sign In',
        description: 'Account access and verification',
      },
      forgot_password: {
        label: 'Reset Password',
        shortLabel: 'Reset',
        description: 'Password recovery link',
      },
      otp: {
        label: 'OTP Verification',
        shortLabel: 'OTP',
        description: '6-digit security verification',
      },
      pending_approval: {
        label: 'Approval Pending',
        shortLabel: 'Pending',
        description: 'Administrative review',
      },
      feed: {
        label: 'Home Feed',
        shortLabel: 'Home',
        description: 'Civic discussions & community updates',
      },
      post_detail: {
        label: 'Post Details',
        shortLabel: 'Post',
        description: 'Full thread, solutions & comments',
      },
      create_post: {
        label: 'Write Post',
        shortLabel: 'Write',
        description: 'Publish with granular audience controls',
      },
      citizen_services: {
        label: 'Citizen Services',
        shortLabel: 'Services',
        description: 'Public service guides, forms & guidance',
      },
      civic_issues: {
        label: 'Civic Issues',
        shortLabel: 'Issues',
        description: 'Report issues, propose solutions & track progress',
      },
      development_projects: {
        label: 'Development Projects',
        shortLabel: 'Projects',
        description: 'Public project milestones & citizen observations',
      },
      directory: {
        label: 'Member Directory',
        shortLabel: 'Directory',
        description: 'Search members by profession, skill & district',
      },
      groups: {
        label: 'Community Groups',
        shortLabel: 'Groups',
        description: 'District, industry & special-interest communities',
      },
      campaigns: {
        label: 'Campaigns & Polls',
        shortLabel: 'Polls',
        description: 'Public initiatives, consultations & surveys',
      },
      messages: {
        label: 'Messages & Requests',
        shortLabel: 'Messages',
        description: 'Direct chats, connection requests & subscriptions',
      },
      business_career: {
        label: 'Business & Career',
        shortLabel: 'Careers',
        description: 'Entrepreneurship, fellowships & jobs',
      },
      education_research: {
        label: 'Education & Research',
        shortLabel: 'Education',
        description: 'Scholarships, training & joint research',
      },
      social_services: {
        label: 'Social Services',
        shortLabel: 'Social Care',
        description: 'Volunteering, relief & community welfare',
      },
      intelligence: {
        label: 'National Intelligence',
        shortLabel: 'Intelligence',
        description: 'Division, district & upazila analytics',
      },
      knowledge_graph: {
        label: 'Knowledge Graph & Experts',
        shortLabel: 'Knowledge',
        description: 'Expertise graph & consent-based matching',
      },
      trust_identity: {
        label: 'Trust, Identity & Privacy',
        shortLabel: 'Trust',
        description: 'Multi-level verification, credibility & privacy controls',
      },
      ai_assistant: {
        label: 'AI Civic Assistant',
        shortLabel: 'AI Helper',
        description: 'Bilingual assistant, issue triage, translation & search',
      },
      analytics: {
        label: 'Impact Analytics',
        shortLabel: 'Impact',
        description: 'Community participation & resolution metrics',
      },
      admin: {
        label: 'Admin Dashboard',
        shortLabel: 'Admin',
        description: 'Member approval, moderation & AI governance',
      },
      guidelines: {
        label: 'Guidelines & Appeals',
        shortLabel: 'Guidelines',
        description: 'Community standards, blocked list & appeals',
      },
      profile: {
        label: 'My Profile',
        shortLabel: 'Profile',
        description: 'Portfolio, credentials & saved posts',
      },
      not_found: {
        label: 'Page Not Found (404)',
        shortLabel: '404',
        description: 'The requested page could not be found',
      },
    },
    common: {
      home: 'Home',
      account: 'Account',
      back: 'Back',
      expandSidebar: 'Expand sidebar',
      collapseSidebar: 'Collapse sidebar',
      notifications: 'Notifications',
      noNotifications: 'No new notifications.',
      markAllRead: 'Mark all read',
      signOut: 'Sign Out',
      profile: 'My Profile',
      messagesAndRequests: 'Messages & Requests',
      guidelinesAndAppeals: 'Guidelines & Appeals',
      adminDashboard: 'Admin Dashboard',
      menu: 'All Menus',
      close: 'Close',
      searchPlaceholder: 'Search...',
      verifiedBadge: 'Verified Record',
      estimateLabel: 'Statistical Estimate',
      aiInsightLabel: 'AI-Assisted Insight (Advisory)',
      humanApprovalRequired: 'Requires Human Admin Approval',
      exportCsv: 'Export CSV',
      exportJson: 'Export JSON',
      languageLabel: 'বাংলা',
      quickWritePost: 'Write Post',
      memberProfile: 'Member Profile',
    },
  },
};

interface LanguageContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: TranslationBundle;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'bn',
  setLang: () => {},
  toggleLang: () => {},
  t: TRANSLATIONS.bn,
});

export const LanguageProvider: React.FC<{
  lang: Language;
  onChangeLang: (next: Language) => void;
  children: React.ReactNode;
}> = ({ lang, onChangeLang, children }) => {
  const [internalLang, setInternalLang] = useState<Language>(lang);
  const effectiveLang = lang ?? internalLang;

  const handleSetLang = (next: Language) => {
    setInternalLang(next);
    onChangeLang(next);
  };

  return React.createElement(
    LanguageContext.Provider,
    {
      value: {
        lang: effectiveLang,
        setLang: handleSetLang,
        toggleLang: () => handleSetLang(effectiveLang === 'bn' ? 'en' : 'bn'),
        t: TRANSLATIONS[effectiveLang],
      },
    },
    children,
  );
};

export function useLanguage() {
  return useContext(LanguageContext);
}
