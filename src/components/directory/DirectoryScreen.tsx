import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  MapPin,
  Search,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { REGIONS } from '../../data/mockData';
import { useLanguage } from '../../i18n/translations';
import { Member } from '../../types';
import { toBengaliNumber } from '../../utils/formatters';
import { Avatar } from '../ui/MediaElements';

interface DirectoryScreenProps {
  members: Member[];
  currentUserId: string;
  blockedUserIds: string[];
  pendingSentToIds: string[];
  onSelectMember: (memberId: string) => void;
  onSendConnectionRequest: (memberId: string) => void;
  onToggleFollow: (memberId: string) => void;
  onToggleEndorse: (memberId: string) => void;
}

export const DirectoryScreen: React.FC<DirectoryScreenProps> = ({
  members,
  currentUserId,
  blockedUserIds,
  pendingSentToIds,
  onSelectMember,
  onSendConnectionRequest,
  onToggleFollow,
  onToggleEndorse,
}) => {
  const { lang } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('সকল অঞ্চল');
  const [selectedSkill, setSelectedSkill] = useState('সকল দক্ষতা');
  const [onlyVerified, setOnlyVerified] = useState(false);
  const fmt = (v: number) => (lang === 'bn' ? toBengaliNumber(v) : String(v));

  const approvedMembers = members.filter(
    (m) => m.status === 'approved' && !blockedUserIds.includes(m.id),
  );

  const allSkills = Array.from(
    new Set(approvedMembers.flatMap((m) => m.skills || [])),
  );

  const filteredMembers = approvedMembers.filter((member) => {
    if (selectedRegion !== 'সকল অঞ্চল' && member.region !== selectedRegion) return false;
    if (selectedSkill !== 'সকল দক্ষতা' && !(member.skills || []).includes(selectedSkill)) return false;
    if (onlyVerified && !member.verified) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      const match =
        member.name.toLowerCase().includes(q) ||
        member.profession.toLowerCase().includes(q) ||
        member.organization.toLowerCase().includes(q) ||
        member.region.toLowerCase().includes(q) ||
        (member.credentialSummary || '').toLowerCase().includes(q) ||
        (member.skills || []).some((s) => s.toLowerCase().includes(q)) ||
        (member.affiliations || []).some(
          (a) => a.title.toLowerCase().includes(q) || a.organization.toLowerCase().includes(q),
        );
      if (!match) return false;
    }
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-6 space-y-6">
      {/* Header & Search Toolbar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
              {lang === 'bn'
                ? 'সর্বজনীন পেশাদার ও নাগরিক ডিরেক্টরি'
                : 'Universal Professional & Civic Directory'}
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              {lang === 'bn'
                ? 'পেশা, দক্ষতা, বিশেষজ্ঞতা, জেলা ও প্রতিষ্ঠানের ভিত্তিতে বাংলাদেশের পেশাজীবীদের খুঁজুন'
                : 'Find Bangladeshi professionals by profession, skill, expertise, district, and organization'}
            </p>
          </div>
          <p className="text-sm font-semibold text-[#0f172a] tabular-nums">
            {lang === 'bn' ? `মোট ${fmt(filteredMembers.length)} জন সদস্য` : `${fmt(filteredMembers.length)} members`}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="relative md:col-span-6">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                lang === 'bn'
                  ? 'নাম, পেশা, দক্ষতা, বিশেষজ্ঞতা, জেলা বা প্রতিষ্ঠান দিয়ে খুঁজুন...'
                  : 'Search by name, profession, skill, district, or organization...'
              }
              className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm focus:outline-none focus:ring-2 focus:ring-[#0d9488]/30 focus:border-[#0d9488] focus:bg-white"
            />
          </div>

          <div className="md:col-span-3">
            <select
              aria-label={lang === 'bn' ? 'দক্ষতা ও বিশেষজ্ঞতা ফিল্টার' : 'Filter by skill'}
              value={selectedSkill}
              onChange={(e) => setSelectedSkill(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm font-medium"
            >
              <option value="সকল দক্ষতা">
                {lang === 'bn' ? 'সকল দক্ষতা ও বিশেষজ্ঞতা' : 'All Skills & Expertise'}
              </option>
              {allSkills.map((sk) => (
                <option key={sk} value={sk}>
                  {sk}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <button
              type="button"
              onClick={() => setOnlyVerified((prev) => !prev)}
              className={`w-full h-11 px-4 rounded-xl border text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
                onlyVerified
                  ? 'bg-[#0f172a] text-white border-[#0f172a]'
                  : 'bg-[#f7f9fb] text-slate-700 border-slate-200 hover:bg-[#f2f4f6]'
              }`}
            >
              <CheckCircle2 className={`w-4 h-4 ${onlyVerified ? 'text-[#5eead4]' : 'text-[#0d9488]'}`} />
              {lang === 'bn' ? 'যাচাইকৃত সদস্য' : 'Verified Only'}
            </button>
          </div>
        </div>

        {/* Region Interactive Filter Controls */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {REGIONS.map((region) => {
            const active = selectedRegion === region;
            return (
              <button
                key={region}
                type="button"
                onClick={() => setSelectedRegion(region)}
                className={`h-9 px-3.5 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#0d9488] text-white border-[#0d9488]'
                    : 'bg-[#f7f9fb] text-slate-700 border-slate-200 hover:bg-[#f2f4f6]'
                }`}
              >
                {region}
              </button>
            );
          })}
        </div>
      </div>

      {/* Member Cards Grid */}
      {filteredMembers.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <p className="text-base font-bold text-[#0f172a]">কোনো সদস্য পাওয়া যায়নি</p>
          <p className="text-sm text-slate-600 mt-1 mb-5">
            অনুসন্ধানের শব্দ, দক্ষতা বা অঞ্চল ফিল্টার পরিবর্তন করে পুনরায় চেষ্টা করুন।
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedRegion('সকল অঞ্চল');
              setSelectedSkill('সকল দক্ষতা');
              setOnlyVerified(false);
            }}
            className="h-10 px-4 rounded-xl bg-[#0f172a] text-white text-sm font-semibold cursor-pointer"
          >
            ফিল্টার রিসেট করুন
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredMembers.map((member) => {
            const isSelf = member.id === currentUserId;
            const requestSent = pendingSentToIds.includes(member.id);

            return (
              <div
                key={member.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start gap-3.5">
                    <button
                      type="button"
                      onClick={() => onSelectMember(member.id)}
                      className="shrink-0 cursor-pointer"
                    >
                      <Avatar src={member.avatar} name={member.name} initials={member.initials} size="lg" />
                    </button>

                    <div className="min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => onSelectMember(member.id)}
                        className="flex items-center gap-1.5 text-left group cursor-pointer"
                      >
                        <h2 className="text-base font-bold text-[#0f172a] truncate group-hover:text-[#0d9488] transition-colors">
                          {member.name}
                        </h2>
                        {member.verified && (
                          <CheckCircle2 aria-label="যাচাইকৃত" className="w-4 h-4 text-[#0d9488] shrink-0" />
                        )}
                      </button>
                      <p className="text-xs font-semibold text-[#0d9488] mt-0.5 truncate">
                        {member.profession}
                      </p>
                      <p className="text-xs text-slate-600 mt-0.5 truncate">{member.organization}</p>
                      <p className="text-xs text-slate-500 mt-1 inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {member.region}
                        {(member.affiliations?.length || 0) > 1 && (
                          <span> · {toBengaliNumber(member.affiliations.length)}টি সংযুক্তি</span>
                        )}
                      </p>
                    </div>
                  </div>

                  {member.credentialSummary && (
                    <p className="text-xs font-medium text-slate-700 bg-[#f7f9fb] px-3 py-2 rounded-xl border border-slate-200/70">
                      {member.credentialSummary}
                    </p>
                  )}

                  <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">
                    {member.bio}
                  </p>

                  {/* Clean unboxed skills list with middot separators */}
                  {member.skills && member.skills.length > 0 && (
                    <p className="text-xs text-slate-500 truncate">
                      <strong className="text-slate-700">দক্ষতা: </strong>
                      {member.skills.join(' · ')}
                    </p>
                  )}
                </div>

                <div className="pt-3.5 border-t border-slate-100 space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums">
                    <span>
                      <strong className="text-[#0f172a]">{toBengaliNumber(member.followersCount)}</strong> অনুসারী
                    </span>
                    <span>
                      <strong className="text-[#0f172a]">{toBengaliNumber(member.endorsementsCount)}</strong> সমর্থন
                    </span>
                    <span>
                      <strong className="text-[#0f172a]">{toBengaliNumber(member.postsCount)}</strong> পোস্ট
                    </span>
                  </div>

                  {isSelf ? (
                    <button
                      type="button"
                      onClick={() => onSelectMember(member.id)}
                      className="w-full h-9 px-3.5 rounded-xl bg-[#f2f4f6] text-xs font-semibold text-[#0f172a] hover:bg-slate-200 transition-colors cursor-pointer"
                    >
                      আমার প্রোফাইল দেখুন
                    </button>
                  ) : (
                    <div className="grid grid-cols-3 gap-1.5">
                      <button
                        type="button"
                        onClick={() => onToggleFollow(member.id)}
                        className={`h-9 px-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                          member.isFollowing
                            ? 'bg-[#f2f4f6] border-slate-200 text-[#0f172a]'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-[#f7f9fb]'
                        }`}
                      >
                        {member.isFollowing ? 'অনুসৃত' : 'অনুসরণ'}
                      </button>

                      <button
                        type="button"
                        onClick={() => onSendConnectionRequest(member.id)}
                        className={`h-9 px-2 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                          member.isConnected
                            ? 'bg-[#0d9488]/10 text-[#0d9488] border border-[#0d9488]/30'
                            : requestSent
                              ? 'bg-[#f2f4f6] text-slate-600 border border-slate-200'
                              : 'bg-[#0f172a] text-white hover:bg-slate-800'
                        }`}
                      >
                        {member.isConnected ? (
                          <>
                            <UserCheck className="w-3.5 h-3.5" />
                            সংযুক্ত
                          </>
                        ) : requestSent ? (
                          'অনুরোধ প্রেরিত'
                        ) : (
                          <>
                            <UserPlus className="w-3.5 h-3.5" />
                            সংযোগ
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleEndorse(member.id)}
                        className={`h-9 px-2 rounded-xl text-xs font-semibold border inline-flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                          member.isEndorsed
                            ? 'border-[#0d9488] bg-teal-50/60 text-[#0d9488]'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-[#f7f9fb]'
                        }`}
                      >
                        <Award className="w-3.5 h-3.5" />
                        {member.isEndorsed ? 'সমর্থিত' : 'সমর্থন'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
