import { AudienceType, IssueStatus, MemberRole, PermissionScope } from '../types';

const BENGALI_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function toBengaliNumber(value: number | string): string {
  return String(value).replace(/\d/g, (digit) => BENGALI_DIGITS[Number(digit)] ?? digit);
}

export function formatSecondsBn(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  const paddedSecs = secs < 10 ? `0${secs}` : `${secs}`;
  return `${toBengaliNumber(mins)}:${toBengaliNumber(paddedSecs)}`;
}

export function getAudienceLabel(audience: AudienceType): string {
  switch (audience) {
    case 'public':
      return 'সর্বজনীন (পাবলিক)';
    case 'all':
      return 'সকল সদস্যের জন্য';
    case 'professionals':
      return 'যাচাইকৃত পেশাজীবীদের জন্য';
    case 'regional':
      return 'আঞ্চলিক ফোরাম';
    case 'selected_groups':
      return 'নির্বাচিত গ্রুপসমূহ';
    case 'selected_members':
      return 'নির্বাচিত সদস্যবৃন্দ';
  }
}

export function getPermissionScopeLabel(scope: PermissionScope): string {
  switch (scope) {
    case 'public':
      return 'সর্বজনীন (পাবলিক)';
    case 'all_members':
      return 'সকল নিবন্ধিত সদস্য';
    case 'verified_only':
      return 'শুধুমাত্র যাচাইকৃত সদস্য';
    case 'selected_groups':
      return 'নির্বাচিত কমিউনিটি গ্রুপ';
    case 'selected_members':
      return 'নির্বাচিত সদস্যবৃন্দ';
    case 'author_only':
      return 'শুধুমাত্র লেখক';
    case 'none':
      return 'বন্ধ (কেউ নয়)';
  }
}

export function getIssueStatusMeta(status: IssueStatus): { label: string; tone: string } {
  switch (status) {
    case 'reported':
      return { label: 'প্রতিবেদিত', tone: 'text-slate-700' };
    case 'under_discussion':
      return { label: 'আলোচনাধীন', tone: 'text-amber-700' };
    case 'solution_proposed':
      return { label: 'সমাধান প্রস্তাবিত', tone: 'text-[#0d9488]' };
    case 'in_progress':
      return { label: 'কার্যক্রম চলমান', tone: 'text-blue-700' };
    case 'resolved':
      return { label: 'সমাধান হয়েছে', tone: 'text-emerald-700' };
    case 'closed':
      return { label: 'বন্ধ', tone: 'text-slate-500' };
  }
}

export function getMemberRoleLabel(role: MemberRole): string {
  switch (role) {
    case 'admin':
      return 'প্রধান প্রশাসক';
    case 'moderator':
      return 'কমিউনিটি মডারেটর';
    case 'issue_steward':
      return 'নাগরিক সমস্যা তত্ত্বাবধায়ক';
    case 'member':
      return 'সদস্য';
  }
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return 'স';
  if (parts.length === 1) return parts[0].slice(0, 2);
  return `${parts[0][0]}${parts[parts.length - 1][0]}`;
}
