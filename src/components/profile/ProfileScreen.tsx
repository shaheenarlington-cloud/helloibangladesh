import React, { useState } from 'react';
import {
  Award,
  Briefcase,
  Calendar,
  CheckCircle2,
  Edit3,
  Heart,
  MapPin,
  MessageSquare,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { ActivityItem, AppScreen, Member, Post } from '../../types';
import { getAudienceLabel, toBengaliNumber } from '../../utils/formatters';
import { Avatar, MediaImage } from '../ui/MediaElements';

interface ProfileScreenProps {
  member: Member;
  isOwnProfile: boolean;
  memberPosts: Post[];
  activities: ActivityItem[];
  onNavigate: (screen: AppScreen, targetId?: string) => void;
  onToggleConnect: (memberId: string) => void;
  onToggleEndorse: (memberId: string) => void;
  onUpdateBio: (memberId: string, newBio: string, newProfession: string) => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  member,
  isOwnProfile,
  memberPosts,
  activities,
  onNavigate,
  onToggleConnect,
  onToggleEndorse,
  onUpdateBio,
}) => {
  const [activeTab, setActiveTab] = useState<'posts' | 'activity'>('posts');
  const [isEditing, setIsEditing] = useState(false);
  const [draftBio, setDraftBio] = useState(member.bio);
  const [draftProfession, setDraftProfession] = useState(member.profession);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateBio(member.id, draftBio.trim() || member.bio, draftProfession.trim() || member.profession);
    setIsEditing(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Sidebar Profile Card */}
      <aside className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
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
              <label htmlFor="edit-prof" className="block text-xs font-semibold text-[#0f172a] mb-1">
                পেশা
              </label>
              <input
                id="edit-prof"
                type="text"
                value={draftProfession}
                onChange={(e) => setDraftProfession(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm"
              />
            </div>
            <div>
              <label htmlFor="edit-bio" className="block text-xs font-semibold text-[#0f172a] mb-1">
                সংক্ষিপ্ত পরিচিতি
              </label>
              <textarea
                id="edit-bio"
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
          <div className="space-y-3">
            <h2 className="text-xs font-bold text-slate-500">পরিচিতি ও অভিজ্ঞতা</h2>
            <p className="text-sm text-slate-700 leading-relaxed">{member.bio}</p>

            <div className="space-y-2 pt-2 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                <span>অঞ্চল: {member.region}, বাংলাদেশ</span>
              </div>
              <div className="flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-slate-400 shrink-0" />
                <span>প্রতিষ্ঠান: {member.organization}</span>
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
          <div className="pt-2 flex flex-col sm:flex-row lg:flex-col gap-2.5">
            {isOwnProfile ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setDraftBio(member.bio);
                    setDraftProfession(member.profession);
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
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onToggleConnect(member.id)}
                  className={`w-full h-10 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                    member.isConnected
                      ? 'bg-[#f2f4f6] text-[#0f172a] border border-slate-200 hover:bg-slate-200'
                      : 'bg-[#0f172a] text-white hover:bg-slate-800'
                  }`}
                >
                  {member.isConnected ? (
                    <>
                      <UserCheck className="w-4 h-4 text-[#0d9488]" />
                      অনুসরণ করছেন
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
                  onClick={() => onToggleEndorse(member.id)}
                  className={`w-full h-10 rounded-xl text-sm font-semibold border inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                    member.isEndorsed
                      ? 'border-[#0d9488] bg-teal-50/60 text-[#0d9488]'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-[#f2f4f6]'
                  }`}
                >
                  <Award className="w-4 h-4" />
                  {member.isEndorsed ? 'সমর্থন জানিয়েছেন' : 'পেশাগত সমর্থন দিন'}
                </button>
              </>
            )}
          </div>
        )}
      </aside>

      {/* Right Tabbed Feed */}
      <section className="lg:col-span-8 space-y-5">
        <div className="bg-white rounded-2xl border border-slate-200 p-2 flex items-center gap-1">
          <button
            type="button"
            onClick={() => setActiveTab('posts')}
            className={`flex-1 py-2.5 px-4 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
              activeTab === 'posts'
                ? 'bg-[#0f172a] text-white'
                : 'text-slate-600 hover:text-[#0f172a] hover:bg-[#f7f9fb]'
            }`}
          >
            জনসাধারণের পোস্ট ({toBengaliNumber(memberPosts.length)})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('activity')}
            className={`flex-1 py-2.5 px-4 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
              activeTab === 'activity'
                ? 'bg-[#0f172a] text-white'
                : 'text-slate-600 hover:text-[#0f172a] hover:bg-[#f7f9fb]'
            }`}
          >
            সাম্প্রতিক কার্যক্রম ({toBengaliNumber(activities.length)})
          </button>
        </div>

        {activeTab === 'posts' ? (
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
        ) : (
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
