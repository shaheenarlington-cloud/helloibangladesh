import React, { useState } from 'react';
import {
  Award,
  Ban,
  Bookmark,
  Briefcase,
  Calendar,
  CheckCircle2,
  Edit3,
  Flag,
  FolderKanban,
  GraduationCap,
  Heart,
  MapPin,
  MessageSquare,
  Plus,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { ActivityItem, AppScreen, Member, PortfolioItem, Post, ProfessionalAffiliation } from '../../types';
import { getAudienceLabel, getMemberRoleLabel, toBengaliNumber } from '../../utils/formatters';
import { Avatar, MediaImage } from '../ui/MediaElements';

interface ProfileScreenProps {
  member: Member;
  isOwnProfile: boolean;
  memberPosts: Post[];
  savedPosts: Post[];
  activities: ActivityItem[];
  onNavigate: (screen: AppScreen, targetId?: string) => void;
  onToggleConnect: (memberId: string) => void;
  onToggleFollow: (memberId: string) => void;
  onToggleEndorse: (memberId: string) => void;
  onUpdateProfile: (
    memberId: string,
    updates: {
      bio: string;
      profession: string;
      credentialSummary?: string;
      skills?: string[];
    },
  ) => void;
  onAddAffiliation: (memberId: string, affiliation: Omit<ProfessionalAffiliation, 'id'>) => void;
  onAddPortfolioItem: (memberId: string, item: Omit<PortfolioItem, 'id'>) => void;
  onBlockMember: (memberId: string) => void;
  onOpenReportModal: (targetType: 'member', targetId: string, targetTitle: string) => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  member,
  isOwnProfile,
  memberPosts,
  savedPosts,
  activities,
  onNavigate,
  onToggleConnect,
  onToggleFollow,
  onToggleEndorse,
  onUpdateProfile,
  onAddAffiliation,
  onAddPortfolioItem,
  onBlockMember,
  onOpenReportModal,
}) => {
  const [activeTab, setActiveTab] = useState<'posts' | 'portfolio' | 'saved' | 'activity'>('posts');
  const [isEditing, setIsEditing] = useState(false);
  const [draftBio, setDraftBio] = useState(member.bio);
  const [draftProfession, setDraftProfession] = useState(member.profession);
  const [draftCredential, setDraftCredential] = useState(member.credentialSummary || '');
  const [draftSkills, setDraftSkills] = useState((member.skills || []).join(', '));

  // Add Affiliation form
  const [showAddAffil, setShowAddAffil] = useState(false);
  const [affilTitle, setAffilTitle] = useState('');
  const [affilOrg, setAffilOrg] = useState('');
  const [affilPeriod, setAffilPeriod] = useState('');

  // Add Portfolio form
  const [showAddPort, setShowAddPort] = useState(false);
  const [portTitle, setPortTitle] = useState('');
  const [portRole, setPortRole] = useState('');
  const [portYear, setPortYear] = useState('২০২৬');
  const [portOutcome, setPortOutcome] = useState('');

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedSkills = draftSkills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    onUpdateProfile(member.id, {
      bio: draftBio.trim() || member.bio,
      profession: draftProfession.trim() || member.profession,
      credentialSummary: draftCredential.trim() || undefined,
      skills: parsedSkills,
    });
    setIsEditing(false);
  };

  const handleAffiliationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!affilTitle.trim() || !affilOrg.trim()) return;
    onAddAffiliation(member.id, {
      title: affilTitle.trim(),
      organization: affilOrg.trim(),
      period: affilPeriod.trim() || '২০২৬ – বর্তমান',
    });
    setAffilTitle('');
    setAffilOrg('');
    setAffilPeriod('');
    setShowAddAffil(false);
  };

  const handlePortfolioSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!portTitle.trim() || !portOutcome.trim()) return;
    onAddPortfolioItem(member.id, {
      title: portTitle.trim(),
      role: portRole.trim() || member.profession,
      year: portYear.trim() || '২০২৬',
      outcome: portOutcome.trim(),
    });
    setPortTitle('');
    setPortRole('');
    setPortOutcome('');
    setShowAddPort(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Sidebar Profile Card */}
      <aside className="lg:col-span-4 space-y-5">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
          <div className="flex flex-col items-center text-center">
            <Avatar src={member.avatar} name={member.name} initials={member.initials} size="xl" />
            <div className="mt-4 flex items-center justify-center gap-1.5">
              <h1 className="text-xl font-bold text-[#0f172a]">{member.name}</h1>
              {member.verified && (
                <CheckCircle2 aria-label="যাচাইকৃত সদস্য" className="w-5 h-5 text-[#0d9488] shrink-0" />
              )}
            </div>
            <p className="text-sm font-semibold text-[#0d9488] mt-1">{member.profession}</p>
            <p className="text-xs text-slate-500 mt-0.5">{member.organization}</p>
            <p className="text-[11px] font-semibold text-slate-500 mt-1">
              {getMemberRoleLabel(member.role)} · {member.verified ? 'যাচাইকৃত অ্যাকাউন্ট' : 'সাধারণ সদস্য'}
            </p>
          </div>

          {/* Tabular Stats Strip */}
          <div className="grid grid-cols-3 gap-2 py-4 border-y border-slate-100 text-center">
            <div>
              <p className="text-lg font-bold text-[#0f172a] tabular-nums">
                {toBengaliNumber(memberPosts.length || member.postsCount)}
              </p>
              <p className="text-xs text-slate-500">পোস্ট</p>
            </div>
            <div>
              <p className="text-lg font-bold text-[#0f172a] tabular-nums">
                {toBengaliNumber(member.followersCount)}
              </p>
              <p className="text-xs text-slate-500">অনুসারী</p>
            </div>
            <div>
              <p className="text-lg font-bold text-[#0f172a] tabular-nums">
                {toBengaliNumber(member.endorsementsCount)}
              </p>
              <p className="text-xs text-slate-500">সমর্থন</p>
            </div>
          </div>

          {/* Bio or Inline Edit Form */}
          {isEditing ? (
            <form onSubmit={handleSaveProfile} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#0f172a] mb-1">পেশা</label>
                <input
                  type="text"
                  value={draftProfession}
                  onChange={(e) => setDraftProfession(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0f172a] mb-1">যোগ্যতা ও সনদ</label>
                <input
                  type="text"
                  value={draftCredential}
                  onChange={(e) => setDraftCredential(e.target.value)}
                  placeholder="যেমন: B.Sc (BUET) · IEB সদস্য"
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0f172a] mb-1">দক্ষতা (কমা দিয়ে)</label>
                <input
                  type="text"
                  value={draftSkills}
                  onChange={(e) => setDraftSkills(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0f172a] mb-1">সংক্ষিপ্ত পরিচিতি</label>
                <textarea
                  rows={4}
                  value={draftBio}
                  onChange={(e) => setDraftBio(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm"
                />
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  className="flex-1 h-10 rounded-xl bg-[#0d9488] text-white text-xs font-semibold cursor-pointer"
                >
                  সংরক্ষণ করুন
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="h-10 px-4 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  বাতিল
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-3.5">
              {member.credentialSummary && (
                <div className="p-3 rounded-xl bg-[#f7f9fb] border border-slate-200 flex items-start gap-2 text-xs text-slate-700">
                  <GraduationCap className="w-4 h-4 text-[#0d9488] shrink-0 mt-0.5" />
                  <span>{member.credentialSummary}</span>
                </div>
              )}

              <div>
                <h2 className="text-xs font-bold text-slate-500 mb-1">পরিচিতি ও অভিজ্ঞতা</h2>
                <p className="text-sm text-slate-700 leading-relaxed">{member.bio}</p>
              </div>

              {member.skills && member.skills.length > 0 && (
                <div>
                  <h2 className="text-xs font-bold text-slate-500 mb-1">দক্ষতা ও বিশেষজ্ঞতা</h2>
                  <p className="text-xs text-[#0f172a] font-medium leading-relaxed">
                    {member.skills.join(' · ')}
                  </p>
                </div>
              )}

              <div className="space-y-2 pt-2 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>অঞ্চল: {member.region}, বাংলাদেশ</span>
                </div>
                <div className="flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>মূল প্রতিষ্ঠান: {member.organization}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>সদস্য হয়েছেন: {member.joinedAt}</span>
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          {!isEditing && (
            <div className="pt-2 space-y-2">
              {isOwnProfile ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setDraftBio(member.bio);
                      setDraftProfession(member.profession);
                      setDraftCredential(member.credentialSummary || '');
                      setDraftSkills((member.skills || []).join(', '));
                      setIsEditing(true);
                    }}
                    className="w-full h-10 rounded-xl bg-[#0f172a] hover:bg-slate-800 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" />
                    প্রোফাইল সম্পাদনা করুন
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('create_post')}
                    className="w-full h-10 rounded-xl border border-slate-200 bg-[#f7f9fb] hover:bg-[#f2f4f6] text-sm font-semibold text-[#0f172a] transition-colors cursor-pointer"
                  >
                    নতুন পোস্ট লিখুন
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('trust_identity')}
                    className="w-full h-10 rounded-xl border border-teal-200 bg-teal-50/40 hover:bg-teal-50 text-xs font-semibold text-[#0d9488] transition-colors cursor-pointer"
                  >
                    যাচাইকরণ ও গোপনীয়তা সেটিংস
                  </button>
                </>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleConnect(member.id)}
                      className={`h-10 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                        member.isConnected
                          ? 'bg-[#f2f4f6] text-[#0f172a] border border-slate-200'
                          : 'bg-[#0f172a] text-white hover:bg-slate-800'
                      }`}
                    >
                      {member.isConnected ? (
                        <>
                          <UserCheck className="w-4 h-4 text-[#0d9488]" />
                          সংযুক্ত
                        </>
                      ) : (
                        <>
                          <UserPlus className="w-4 h-4" />
                          সংযুক্ত হোন
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleFollow(member.id)}
                      className={`h-10 rounded-xl text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
                        member.isFollowing
                          ? 'border-[#0d9488] bg-teal-50/50 text-[#0d9488]'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-[#f2f4f6]'
                      }`}
                    >
                      {member.isFollowing ? 'অনুসরণ করছেন' : 'অনুসরণ করুন'}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleEndorse(member.id)}
                      className={`h-10 rounded-xl text-xs font-semibold border inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                        member.isEndorsed
                          ? 'border-[#0d9488] bg-teal-50/60 text-[#0d9488]'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-[#f2f4f6]'
                      }`}
                    >
                      <Award className="w-4 h-4" />
                      {member.isEndorsed ? 'সমর্থিত' : 'সমর্থন দিন'}
                    </button>

                    <button
                      type="button"
                      onClick={() => onNavigate('messages')}
                      className="h-10 rounded-xl text-xs font-semibold border border-slate-200 bg-[#f7f9fb] hover:bg-[#f2f4f6] text-[#0f172a] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <MessageSquare className="w-4 h-4 text-[#0d9488]" />
                      বার্তা পাঠান
                    </button>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                    <button
                      type="button"
                      onClick={() => onOpenReportModal('member', member.id, member.name)}
                      className="text-slate-500 hover:text-rose-700 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Flag className="w-3.5 h-3.5" />
                      সদস্য রিপোর্ট
                    </button>
                    <button
                      type="button"
                      onClick={() => onBlockMember(member.id)}
                      className="text-slate-500 hover:text-rose-700 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Ban className="w-3.5 h-3.5" />
                      ব্লক করুন
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Multiple Professional Affiliations Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#0f172a]">পেশাগত সংযুক্তিসমূহ</h2>
            {isOwnProfile && (
              <button
                type="button"
                onClick={() => setShowAddAffil((p) => !p)}
                className="text-xs font-semibold text-[#0d9488] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                যুক্ত করুন
              </button>
            )}
          </div>

          {showAddAffil && isOwnProfile && (
            <form onSubmit={handleAffiliationSubmit} className="p-3 rounded-xl bg-[#f7f9fb] border border-slate-200 space-y-2.5">
              <input
                type="text"
                value={affilTitle}
                onChange={(e) => setAffilTitle(e.target.value)}
                placeholder="পদবি (যেমন: উপদেষ্টা)"
                className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs"
              />
              <input
                type="text"
                value={affilOrg}
                onChange={(e) => setAffilOrg(e.target.value)}
                placeholder="প্রতিষ্ঠানের নাম"
                className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs"
              />
              <input
                type="text"
                value={affilPeriod}
                onChange={(e) => setAffilPeriod(e.target.value)}
                placeholder="সময়কাল (যেমন: ২০২২ – বর্তমান)"
                className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs"
              />
              <button
                type="submit"
                className="w-full h-8 rounded-lg bg-[#0d9488] text-white text-xs font-semibold cursor-pointer"
              >
                সংযুক্তি যোগ করুন
              </button>
            </form>
          )}

          <div className="space-y-3 divide-y divide-slate-100">
            {(member.affiliations || []).map((af) => (
              <div key={af.id} className="pt-2.5 first:pt-0">
                <p className="text-xs sm:text-sm font-bold text-[#0f172a]">{af.title}</p>
                <p className="text-xs text-slate-600">{af.organization}</p>
                <p className="text-[11px] text-slate-400 mt-0.5">{af.period}</p>
              </div>
            ))}
          </div>
        </div>
      </aside>

      {/* Right Tabbed Feed */}
      <section className="lg:col-span-8 space-y-5">
        <div className="bg-white rounded-2xl border border-slate-200 p-2 grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={() => setActiveTab('posts')}
            className={`py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'posts'
                ? 'bg-[#0f172a] text-white'
                : 'text-slate-600 hover:text-[#0f172a] hover:bg-[#f7f9fb]'
            }`}
          >
            জনসাধারণের পোস্ট ({toBengaliNumber(memberPosts.length)})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('portfolio')}
            className={`py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'portfolio'
                ? 'bg-[#0f172a] text-white'
                : 'text-slate-600 hover:text-[#0f172a] hover:bg-[#f7f9fb]'
            }`}
          >
            পেশাগত পোর্টফোলিও ({toBengaliNumber((member.portfolio || []).length)})
          </button>
          {isOwnProfile && (
            <button
              type="button"
              onClick={() => setActiveTab('saved')}
              className={`py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'saved'
                  ? 'bg-[#0f172a] text-white'
                  : 'text-slate-600 hover:text-[#0f172a] hover:bg-[#f7f9fb]'
              }`}
            >
              সংরক্ষিত পোস্ট ({toBengaliNumber(savedPosts.length)})
            </button>
          )}
          <button
            type="button"
            onClick={() => setActiveTab('activity')}
            className={`py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'activity'
                ? 'bg-[#0f172a] text-white'
                : 'text-slate-600 hover:text-[#0f172a] hover:bg-[#f7f9fb]'
            }`}
          >
            সাম্প্রতিক কার্যক্রম ({toBengaliNumber(activities.length)})
          </button>
        </div>

        {activeTab === 'posts' && (
          memberPosts.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
              <p className="text-base font-bold text-[#0f172a]">এখনো কোনো পোস্ট প্রকাশিত হয়নি</p>
              <p className="text-sm text-slate-600 mt-1">
                {isOwnProfile
                  ? 'আপনার প্রথম নাগরিক মতামত বা প্রস্তাবনা প্রকাশ করুন।'
                  : 'এই সদস্য এখনো কোনো জনসাধারণের পোস্ট প্রকাশ করেননি।'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {memberPosts.map((post) => (
                <article key={post.id} className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-2">
                    <span className="font-semibold text-[#0d9488]">{getAudienceLabel(post.audience)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{post.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{post.createdAt}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onNavigate('post_detail', post.id)}
                    className="text-left block w-full group cursor-pointer"
                  >
                    <h3 className="text-base sm:text-lg font-bold text-[#0f172a] group-hover:text-[#0d9488] transition-colors">
                      {post.title}
                    </h3>
                    <p className="text-sm text-slate-700 mt-2 leading-relaxed line-clamp-3">{post.content}</p>
                  </button>

                  {post.image && (
                    <div className="mt-4">
                      <MediaImage src={post.image} alt={post.title} />
                    </div>
                  )}

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <div className="flex items-center gap-4 tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <Heart className="w-3.5 h-3.5 text-[#0d9488]" />
                        {toBengaliNumber(post.likesCount)} সমর্থন
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MessageSquare className="w-3.5 h-3.5" />
                        {toBengaliNumber(post.comments.length)} মতামত
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate('post_detail', post.id)}
                      className="font-semibold text-[#0d9488] hover:underline cursor-pointer"
                    >
                      আলোচনায় যোগ দিন
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )
        )}

        {activeTab === 'portfolio' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FolderKanban className="w-5 h-5 text-[#0d9488]" />
                <h2 className="text-base font-bold text-[#0f172a]">পেশাগত পোর্টফোলিও ও উল্লেখযোগ্য কাজ</h2>
              </div>
              {isOwnProfile && (
                <button
                  type="button"
                  onClick={() => setShowAddPort((p) => !p)}
                  className="h-9 px-3 rounded-xl bg-[#0f172a] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  কাজ যুক্ত করুন
                </button>
              )}
            </div>

            {showAddPort && isOwnProfile && (
              <form onSubmit={handlePortfolioSubmit} className="p-4 rounded-xl bg-[#f7f9fb] border border-slate-200 space-y-3">
                <input
                  type="text"
                  value={portTitle}
                  onChange={(e) => setPortTitle(e.target.value)}
                  placeholder="প্রকল্প বা গবেষণার শিরোনাম *"
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={portRole}
                    onChange={(e) => setPortRole(e.target.value)}
                    placeholder="আপনার ভূমিকা"
                    className="h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm"
                  />
                  <input
                    type="text"
                    value={portYear}
                    onChange={(e) => setPortYear(e.target.value)}
                    placeholder="সাল (যেমন: ২০২৬)"
                    className="h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm"
                  />
                </div>
                <textarea
                  rows={2}
                  value={portOutcome}
                  onChange={(e) => setPortOutcome(e.target.value)}
                  placeholder="প্রভাব বা ফলাফল *"
                  className="w-full p-3 rounded-xl border border-slate-200 bg-white text-sm"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddPort(false)}
                    className="h-9 px-3 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
                  >
                    বাতিল
                  </button>
                  <button
                    type="submit"
                    className="h-9 px-4 rounded-lg bg-[#0d9488] text-white text-xs font-semibold cursor-pointer"
                  >
                    সংরক্ষণ করুন
                  </button>
                </div>
              </form>
            )}

            {(member.portfolio || []).length === 0 ? (
              <p className="text-sm text-slate-500 py-4 text-center">
                এখনো কোনো পোর্টফোলিও প্রকল্প যুক্ত করা হয়নি।
              </p>
            ) : (
              <div className="space-y-4">
                {member.portfolio.map((item) => (
                  <div key={item.id} className="p-4 rounded-xl bg-[#f7f9fb] border border-slate-200 space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-[#0d9488]">{item.role}</span>
                      <span className="tabular-nums">{item.year}</span>
                    </div>
                    <h3 className="text-sm sm:text-base font-bold text-[#0f172a]">{item.title}</h3>
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{item.outcome}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'saved' && isOwnProfile && (
          <div className="space-y-4">
            {savedPosts.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
                <Bookmark className="w-7 h-7 text-slate-300 mx-auto mb-2" />
                <p className="text-sm font-bold text-[#0f172a]">কোনো সংরক্ষিত পোস্ট নেই</p>
                <p className="text-xs text-slate-500 mt-1">
                  ফিডের যেকোনো পোস্টের বুকমার্ক আইকনে ক্লিক করে এখানে সংরক্ষণ করতে পারেন।
                </p>
              </div>
            ) : (
              savedPosts.map((post) => (
                <article key={post.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2">
                  <p className="text-xs text-[#0d9488] font-semibold">
                    {post.category} · {post.regionTag}
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('post_detail', post.id)}
                    className="text-left block w-full group cursor-pointer"
                  >
                    <h3 className="text-base font-bold text-[#0f172a] group-hover:text-[#0d9488]">
                      {post.title}
                    </h3>
                    <p className="text-sm text-slate-600 mt-1 line-clamp-2">{post.content}</p>
                  </button>
                </article>
              ))
            )}
          </div>
        )}

        {activeTab === 'activity' && (
          <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
            {activities.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-500">
                সাম্প্রতিক কোনো কার্যক্রম নথিভুক্ত নেই।
              </div>
            ) : (
              activities.map((act) => (
                <div key={act.id} className="p-5 flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-[#0f172a]">{act.summary}</p>
                    <p className="text-xs text-slate-500">{act.timestamp}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </section>
    </div>
  );
};
