import React, { useState } from 'react';
import { CheckCircle2, MapPin, Search, UserCheck, UserPlus } from 'lucide-react';
import { REGIONS } from '../../data/mockData';
import { Member } from '../../types';
import { toBengaliNumber } from '../../utils/formatters';
import { Avatar } from '../ui/MediaElements';

interface DirectoryScreenProps {
  members: Member[];
  currentUserId: string;
  onSelectMember: (memberId: string) => void;
  onToggleConnect: (memberId: string) => void;
}

export const DirectoryScreen: React.FC<DirectoryScreenProps> = ({
  members,
  currentUserId,
  onSelectMember,
  onToggleConnect,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('সকল অঞ্চল');
  const [onlyVerified, setOnlyVerified] = useState(false);

  const approvedMembers = members.filter((m) => m.status === 'approved');

  const filteredMembers = approvedMembers.filter((member) => {
    if (selectedRegion !== 'সকল অঞ্চল' && member.region !== selectedRegion) return false;
    if (onlyVerified && !member.verified) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      const match =
        member.name.toLowerCase().includes(q) ||
        member.profession.toLowerCase().includes(q) ||
        member.organization.toLowerCase().includes(q) ||
        member.region.toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Header & Search Toolbar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#0f172a]">সদস্য ডিরেক্টরি</h1>
            <p className="text-sm text-slate-600 mt-1">
              সারা বাংলাদেশের পেশাজীবী, গবেষক ও নাগরিক নেতৃত্বের সাথে পরিচিত হোন
            </p>
          </div>
          <p className="text-sm font-semibold text-[#0f172a] tabular-nums">
            মোট {toBengaliNumber(filteredMembers.length)} জন সদস্য
          </p>
        </div>

        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="নাম, পেশা, প্রতিষ্ঠান বা শহর দিয়ে খুঁজুন..."
              className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm focus:outline-none focus:ring-2 focus:ring-[#0d9488]/30 focus:border-[#0d9488] focus:bg-white"
            />
          </div>

          <button
            type="button"
            onClick={() => setOnlyVerified((prev) => !prev)}
            className={`h-11 px-4 rounded-xl border text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              onlyVerified
                ? 'bg-[#0f172a] text-white border-[#0f172a]'
                : 'bg-[#f7f9fb] text-slate-700 border-slate-200 hover:bg-[#f2f4f6]'
            }`}
          >
            <CheckCircle2 className={`w-4 h-4 ${onlyVerified ? 'text-[#5eead4]' : 'text-[#0d9488]'}`} />
            শুধুমাত্র যাচাইকৃত সদস্য
          </button>
        </div>

        {/* Region Interactive Filter Controls */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-1">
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
            অনুসন্ধানের শব্দ বা অঞ্চল ফিল্টার পরিবর্তন করে পুনরায় চেষ্টা করুন।
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedRegion('সকল অঞ্চল');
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
            return (
              <div
                key={member.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between gap-4"
              >
                <div>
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
                      <p className="text-xs text-slate-500 mt-0.5 truncate">{member.organization}</p>
                      <p className="text-xs text-slate-500 mt-1 inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {member.region}
                      </p>
                    </div>
                  </div>

                  <p className="text-sm text-slate-600 mt-3.5 line-clamp-2 leading-relaxed">
                    {member.bio}
                  </p>
                </div>

                <div className="pt-3.5 border-t border-slate-100 flex items-center justify-between gap-3">
                  <div className="text-xs text-slate-500 tabular-nums">
                    <span className="font-semibold text-[#0f172a]">
                      {toBengaliNumber(member.followersCount)}
                    </span>{' '}
                    অনুসারী ·{' '}
                    <span className="font-semibold text-[#0f172a]">
                      {toBengaliNumber(member.postsCount)}
                    </span>{' '}
                    পোস্ট
                  </div>

                  {isSelf ? (
                    <button
                      type="button"
                      onClick={() => onSelectMember(member.id)}
                      className="h-9 px-3.5 rounded-xl bg-[#f2f4f6] text-xs font-semibold text-[#0f172a] hover:bg-slate-200 transition-colors cursor-pointer"
                    >
                      প্রোফাইল দেখুন
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onToggleConnect(member.id)}
                      className={`h-9 px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                        member.isConnected
                          ? 'bg-[#f2f4f6] text-[#0f172a] border border-slate-200 hover:bg-slate-200'
                          : 'bg-[#0f172a] text-white hover:bg-slate-800'
                      }`}
                    >
                      {member.isConnected ? (
                        <>
                          <UserCheck className="w-3.5 h-3.5 text-[#0d9488]" />
                          অনুসরণ করছেন
                        </>
                      ) : (
                        <>
                          <UserPlus className="w-3.5 h-3.5" />
                          সংযুক্ত হোন
                        </>
                      )}
                    </button>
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
