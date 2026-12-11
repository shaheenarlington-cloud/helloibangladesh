import React, { useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  Check,
  CheckCircle2,
  Flag,
  Globe,
  Heart,
  Lock,
  MapPin,
  MessageSquare,
  PenSquare,
  Send,
  Share2,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { CIVIC_TOPICS } from '../../data/mockData';
import { useLanguage } from '../../i18n/translations';
import { canCommentOnPost, canViewPost } from '../../services/apiContract';
import { AppScreen, CommunityGroup, Member, Post, PostCategory } from '../../types';
import { getAudienceLabel, getPermissionScopeLabel, toBengaliNumber } from '../../utils/formatters';
import { Avatar, MediaImage } from '../ui/MediaElements';

interface HomeFeedScreenProps {
  posts: Post[];
  members: Member[];
  groups: CommunityGroup[];
  currentUser: Member;
  followedTopics: string[];
  blockedUserIds: string[];
  onNavigate: (screen: AppScreen, targetId?: string) => void;
  onToggleLike: (postId: string) => void;
  onToggleBookmark: (postId: string) => void;
  onAddComment: (postId: string, content: string) => void;
  onToggleConnect: (memberId: string) => void;
  onToggleFollowTopic: (topic: string) => void;
  onOpenReportModal: (targetType: 'post', targetId: string, targetTitle: string) => void;
}

const CATEGORIES: Array<'সকল' | PostCategory> = [
  'সকল',
  ...CIVIC_TOPICS,
];

export const HomeFeedScreen: React.FC<HomeFeedScreenProps> = ({
  posts,
  members,
  groups,
  currentUser,
  followedTopics,
  blockedUserIds,
  onNavigate,
  onToggleLike,
  onToggleBookmark,
  onAddComment,
  onToggleConnect,
  onToggleFollowTopic,
  onOpenReportModal,
}) => {
  const { lang } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState<'সকল' | PostCategory>('সকল');
  const [feedMode, setFeedMode] = useState<'all' | 'network' | 'followed_topics' | 'saved'>('all');
  const [openCommentPostId, setOpenCommentPostId] = useState<string | null>(null);
  const [inlineComments, setInlineComments] = useState<Record<string, string>>({});
  const [copiedPostId, setCopiedPostId] = useState<string | null>(null);
  const fmt = (v: number) => (lang === 'bn' ? toBengaliNumber(v) : String(v));

  const memberMap = new Map(members.map((m) => [m.id, m]));
  const userJoinedGroupIds = groups
    .filter((g) => g.isJoined || g.memberIds.includes(currentUser.id))
    .map((g) => g.id);

  const visiblePosts = posts.filter((post) =>
    canViewPost(post, currentUser, userJoinedGroupIds, blockedUserIds),
  );

  const filteredPosts = visiblePosts.filter((post) => {
    if (selectedCategory !== 'সকল' && post.category !== selectedCategory) return false;
    if (feedMode === 'saved' && !post.isBookmarked) return false;
    if (feedMode === 'followed_topics' && !followedTopics.includes(post.category)) return false;
    if (feedMode === 'network') {
      const author = memberMap.get(post.authorId);
      if (post.authorId !== currentUser.id && !author?.isConnected) return false;
    }
    return true;
  });

  const suggestedMembers = members
    .filter((m) => m.id !== currentUser.id && m.status === 'approved' && !blockedUserIds.includes(m.id))
    .slice(0, 3);

  const handleShare = (postId: string) => {
    setCopiedPostId(postId);
    window.setTimeout(() => {
      setCopiedPostId((prev) => (prev === postId ? null : prev));
    }, 2000);
  };

  const handleInlineSubmit = (e: React.FormEvent, postId: string) => {
    e.preventDefault();
    const text = (inlineComments[postId] || '').trim();
    if (!text) return;
    onAddComment(postId, text);
    setInlineComments((prev) => ({ ...prev, [postId]: '' }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Sidebar (Wide Desktop xl+) */}
      <aside className="hidden xl:block xl:col-span-3 space-y-5 sticky top-20">
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <button
            type="button"
            onClick={() => onNavigate('profile', currentUser.id)}
            className="flex items-center gap-3 text-left w-full group cursor-pointer"
          >
            <Avatar
              src={currentUser.avatar}
              name={currentUser.name}
              initials={currentUser.initials}
              size="md"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1">
                <p className="text-sm font-bold text-[#0f172a] truncate group-hover:text-[#0d9488] transition-colors">
                  {currentUser.name}
                </p>
                {currentUser.verified && <CheckCircle2 className="w-3.5 h-3.5 text-[#0d9488] shrink-0" />}
              </div>
              <p className="text-xs text-slate-600 truncate">{currentUser.profession}</p>
            </div>
          </button>

          <div className="grid grid-cols-3 gap-2 pt-4 mt-4 border-t border-slate-100 text-center">
            <div>
              <p className="text-base font-bold text-[#0f172a] tabular-nums">
                {toBengaliNumber(currentUser.postsCount)}
              </p>
              <p className="text-[11px] text-slate-500">পোস্ট</p>
            </div>
            <div>
              <p className="text-base font-bold text-[#0f172a] tabular-nums">
                {toBengaliNumber(currentUser.followersCount)}
              </p>
              <p className="text-[11px] text-slate-500">অনুসারী</p>
            </div>
            <div>
              <p className="text-base font-bold text-[#0f172a] tabular-nums">
                {toBengaliNumber(currentUser.endorsementsCount)}
              </p>
              <p className="text-[11px] text-slate-500">সমর্থন</p>
            </div>
          </div>
        </div>

        {/* Topic Channels with Follow Toggle */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <h2 className="text-sm font-bold text-[#0f172a] mb-3">আলোচনার বিষয় ও অনুসরণ</h2>
          <div className="space-y-1.5">
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              const isFollowed = category !== 'সকল' && followedTopics.includes(category);
              return (
                <div key={category} className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`flex-1 text-left px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer truncate ${
                      active
                        ? 'bg-[#0f172a] text-white'
                        : 'text-slate-700 hover:bg-[#f2f4f6]'
                    }`}
                  >
                    {category}
                  </button>
                  {category !== 'সকল' && (
                    <button
                      type="button"
                      onClick={() => onToggleFollowTopic(category)}
                      className={`h-8 px-2 rounded-lg text-[11px] font-semibold border transition-colors shrink-0 cursor-pointer ${
                        isFollowed
                          ? 'border-[#0d9488] bg-teal-50/50 text-[#0d9488]'
                          : 'border-slate-200 text-slate-500 hover:text-[#0f172a]'
                      }`}
                    >
                      {isFollowed ? 'অনুসৃত' : 'অনুসরণ'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </aside>

      {/* Center Feed Column */}
      <section className="lg:col-span-8 xl:col-span-6 space-y-5">
        {/* Editorial Welcome & Quick Post Bar */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5">
          <div className="flex items-start sm:items-center justify-between gap-3 mb-3.5">
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-bold text-[#0f172a]">
                {lang === 'bn' ? 'নাগরিক ও পেশাদার আলোচনা' : 'Civic & Professional Discussions'}
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5 leading-relaxed">
                {lang === 'bn'
                  ? 'গুরুত্বপূর্ণ নীতিগত প্রস্তাবনা ও আঞ্চলিক উদ্যোগগুলো নিয়ে মতামত দিন'
                  : 'Share constructive policy proposals and regional civic initiatives'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('create_post')}
              className="inline-flex h-9 sm:h-10 px-3 sm:px-4 rounded-xl bg-[#0d9488] hover:bg-[#0f766e] text-white text-xs sm:text-sm font-semibold items-center gap-1.5 sm:gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <PenSquare className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>{lang === 'bn' ? 'পোস্ট লিখুন' : 'Write Post'}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('create_post')}
            className="w-full flex items-center gap-3 p-3 rounded-xl bg-[#f7f9fb] hover:bg-[#f2f4f6] border border-slate-200 text-left transition-colors cursor-pointer"
          >
            <Avatar
              src={currentUser.avatar}
              name={currentUser.name}
              initials={currentUser.initials}
              size="sm"
            />
            <span className="text-xs sm:text-sm text-slate-600 flex-1 leading-snug">
              {lang === 'bn'
                ? 'আপনার এলাকার সমস্যা, সমাধান বা পেশাগত অভিজ্ঞতা লিখুন...'
                : 'Share local issues, solutions, or professional insights...'}
            </span>
          </button>

          {/* Feed Mode Segmented Tabs (Wraps cleanly with zero cutoff) */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mt-4 pt-3.5 border-t border-slate-100">
            <div className="grid grid-cols-2 sm:inline-flex sm:flex-wrap items-center gap-1 bg-[#f2f4f6] p-1 rounded-xl w-full sm:w-auto">
              {[
                { id: 'all', label: lang === 'bn' ? 'সকল পোস্ট' : 'All Posts' },
                { id: 'network', label: lang === 'bn' ? 'আমার নেটওয়ার্ক' : 'My Network' },
                { id: 'followed_topics', label: lang === 'bn' ? 'অনুসৃত বিষয়' : 'Followed Topics' },
                { id: 'saved', label: lang === 'bn' ? 'সংরক্ষিত' : 'Saved' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFeedMode(tab.id as typeof feedMode)}
                  className={`px-2.5 sm:px-3 py-2 sm:py-1.5 rounded-lg text-xs font-semibold transition-colors text-center cursor-pointer ${
                    feedMode === tab.id
                      ? 'bg-white text-[#0f172a] shadow-sm'
                      : 'text-slate-600 hover:text-[#0f172a]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <span className="text-xs text-slate-500 tabular-nums shrink-0 text-right">
              {lang === 'bn' ? `${fmt(filteredPosts.length)}টি পোস্ট` : `${fmt(filteredPosts.length)} posts`}
            </span>
          </div>
        </div>

        {/* Tablet & Mobile Category Filter Chips (Clean Wrap — Zero Clipping) */}
        <div className="xl:hidden flex flex-wrap items-center gap-2">
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0f172a] text-white border-[#0f172a]'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-[#f2f4f6]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Feed Posts */}
        {filteredPosts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
            <p className="text-base font-bold text-[#0f172a]">এই বিভাগে কোনো পোস্ট পাওয়া যায়নি</p>
            <p className="text-sm text-slate-600 mt-1.5 mb-5">
              ফিল্টার পরিবর্তন করুন অথবা আপনি নিজেই একটি নতুন আলোচনা শুরু করুন।
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('সকল');
                setFeedMode('all');
              }}
              className="h-10 px-4 rounded-xl bg-[#0f172a] text-white text-sm font-semibold cursor-pointer"
            >
              সব পোস্ট দেখুন
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {filteredPosts.map((post) => {
              const author = memberMap.get(post.authorId) || currentUser;
              const isCommentOpen = openCommentPostId === post.id;
              const canComment = canCommentOnPost(post, currentUser, userJoinedGroupIds);
              const totalComments =
                post.comments.length +
                post.comments.reduce((acc, c) => acc + c.replies.length, 0);

              return (
                <article
                  key={post.id}
                  className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 transition-colors"
                >
                  {/* Author Header */}
                  <div className="flex items-start justify-between gap-2.5">
                    <button
                      type="button"
                      onClick={() => onNavigate('profile', author.id)}
                      className="flex items-start sm:items-center gap-3 text-left flex-1 min-w-0 group cursor-pointer"
                    >
                      <Avatar
                        src={author.avatar}
                        name={author.name}
                        initials={author.initials}
                        size="md"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-sm sm:text-base font-bold text-[#0f172a] group-hover:text-[#0d9488] transition-colors leading-snug">
                            {author.name}
                          </span>
                          {author.verified && (
                            <CheckCircle2
                              aria-label="যাচাইকৃত সদস্য"
                              className="w-4 h-4 text-[#0d9488] shrink-0"
                            />
                          )}
                        </div>
                        <p className="text-xs text-slate-600 leading-snug mt-0.5">
                          {author.profession} · {author.organization}
                        </p>
                      </div>
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onOpenReportModal('post', post.id, post.title)}
                        aria-label="পোস্ট রিপোর্ট করুন"
                        className="min-w-[36px] min-h-[36px] rounded-xl flex items-center justify-center text-slate-400 hover:text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer"
                      >
                        <Flag className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleBookmark(post.id)}
                        aria-label={post.isBookmarked ? 'সংরক্ষণ সরান' : 'সংরক্ষণ করুন'}
                        className={`min-w-[36px] min-h-[36px] rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                          post.isBookmarked
                            ? 'text-[#0d9488] bg-[#0d9488]/10'
                            : 'text-slate-400 hover:text-[#0f172a] hover:bg-[#f2f4f6]'
                        }`}
                      >
                        <Bookmark className={`w-4 h-4 ${post.isBookmarked ? 'fill-current' : ''}`} />
                      </button>
                    </div>
                  </div>

                  {/* Clean Unboxed Audience & Granular Permission Metadata */}
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 mt-3.5">
                    <span className="inline-flex items-center gap-1 font-semibold text-[#0d9488]">
                      {post.audience === 'public' || post.audience === 'all' ? (
                        <Globe className="w-3.5 h-3.5" />
                      ) : post.audience === 'professionals' ? (
                        <ShieldCheck className="w-3.5 h-3.5" />
                      ) : (
                        <MapPin className="w-3.5 h-3.5" />
                      )}
                      {getAudienceLabel(post.audience)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-slate-700">{post.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{post.regionTag}</span>
                    <span aria-hidden="true">·</span>
                    <span>{post.createdAt}</span>
                    {post.permissions.commentScope !== 'all_members' && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 text-amber-700 font-medium">
                          <Lock className="w-3 h-3" />
                          মন্তব্য: {getPermissionScopeLabel(post.permissions.commentScope)}
                        </span>
                      </>
                    )}
                  </div>

                  {/* Post Content */}
                  <div className="mt-3">
                    <button
                      type="button"
                      onClick={() => onNavigate('post_detail', post.id)}
                      className="text-left block w-full group cursor-pointer"
                    >
                      <h2 className="text-base sm:text-lg font-bold text-[#0f172a] leading-snug group-hover:text-[#0d9488] transition-colors">
                        {post.title}
                      </h2>
                      <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed mt-2 line-clamp-4">
                        {post.content}
                      </p>
                    </button>
                  </div>

                  {/* Post Media */}
                  {post.image && (
                    <div className="mt-4">
                      <button
                        type="button"
                        onClick={() => onNavigate('post_detail', post.id)}
                        className="block w-full text-left cursor-pointer"
                      >
                        <MediaImage src={post.image} alt={post.title} caption={post.imageCaption} />
                      </button>
                    </div>
                  )}

                  {/* Engagement Bar */}
                  <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1 sm:gap-2">
                      <button
                        type="button"
                        onClick={() => onToggleLike(post.id)}
                        className={`h-10 px-3 rounded-xl text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                          post.isLiked
                            ? 'text-[#0d9488] bg-[#0d9488]/10 font-semibold'
                            : 'text-slate-600 hover:bg-[#f2f4f6] hover:text-[#0f172a]'
                        }`}
                      >
                        <Heart className={`w-4 h-4 ${post.isLiked ? 'fill-current' : ''}`} />
                        <span className="tabular-nums">{toBengaliNumber(post.likesCount)}</span>
                        <span className="hidden sm:inline">সমর্থন</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setOpenCommentPostId(isCommentOpen ? null : post.id)}
                        className={`h-10 px-3 rounded-xl text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                          isCommentOpen
                            ? 'text-[#0f172a] bg-[#f2f4f6] font-semibold'
                            : 'text-slate-600 hover:bg-[#f2f4f6] hover:text-[#0f172a]'
                        }`}
                      >
                        <MessageSquare className="w-4 h-4" />
                        <span className="tabular-nums">{toBengaliNumber(totalComments)}</span>
                        <span className="hidden sm:inline">মতামত</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleShare(post.id)}
                        className="h-10 px-3 rounded-xl text-xs sm:text-sm font-medium text-slate-600 hover:bg-[#f2f4f6] hover:text-[#0f172a] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        {copiedPostId === post.id ? (
                          <>
                            <Check className="w-4 h-4 text-[#0d9488]" />
                            <span className="text-[#0d9488]">লিংক কপি হয়েছে</span>
                          </>
                        ) : (
                          <>
                            <Share2 className="w-4 h-4" />
                            <span className="hidden sm:inline">শেয়ার</span>
                          </>
                        )}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onNavigate('post_detail', post.id)}
                      className="text-xs font-semibold text-[#0d9488] hover:underline whitespace-nowrap px-2 py-2 cursor-pointer"
                    >
                      বিস্তারিত পড়ুন
                    </button>
                  </div>

                  {/* Expandable Inline Comment Box (Respects Independent Comment Permission!) */}
                  {isCommentOpen && (
                    <div className="mt-4 pt-4 border-t border-slate-100 space-y-3">
                      {post.comments.slice(0, 2).map((comment) => {
                        const cAuthor = memberMap.get(comment.authorId) || currentUser;
                        return (
                          <div key={comment.id} className="flex items-start gap-2.5">
                            <Avatar
                              src={cAuthor.avatar}
                              name={cAuthor.name}
                              initials={cAuthor.initials}
                              size="xs"
                            />
                            <div className="flex-1 bg-[#f7f9fb] rounded-xl px-3.5 py-2.5 border border-slate-200/70">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold text-[#0f172a]">{cAuthor.name}</span>
                                <span className="text-[11px] text-slate-400">{comment.createdAt}</span>
                              </div>
                              <p className="text-xs sm:text-sm text-slate-700 mt-1 leading-relaxed">
                                {comment.content}
                              </p>
                            </div>
                          </div>
                        );
                      })}

                      {canComment ? (
                        <form onSubmit={(e) => handleInlineSubmit(e, post.id)} className="flex items-center gap-2 pt-1">
                          <Avatar
                            src={currentUser.avatar}
                            name={currentUser.name}
                            initials={currentUser.initials}
                            size="xs"
                          />
                          <input
                            type="text"
                            value={inlineComments[post.id] || ''}
                            onChange={(e) =>
                              setInlineComments((prev) => ({ ...prev, [post.id]: e.target.value }))
                            }
                            placeholder="আপনার গঠনমূলক মতামত লিখুন..."
                            className="flex-1 h-10 px-3.5 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm focus:outline-none focus:ring-2 focus:ring-[#0d9488]/30 focus:border-[#0d9488] focus:bg-white"
                          />
                          <button
                            type="submit"
                            aria-label="মতামত পাঠান"
                            className="w-10 h-10 rounded-xl bg-[#0f172a] hover:bg-slate-800 text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                          >
                            <Send className="w-4 h-4" />
                          </button>
                        </form>
                      ) : (
                        <div className="p-3 rounded-xl bg-[#f7f9fb] border border-slate-200 text-xs text-slate-600 flex items-center gap-2">
                          <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                          <span>
                            লেখক এই পোস্টে মন্তব্য করার অনুমতি সীমিত রেখেছেন (
                            {getPermissionScopeLabel(post.permissions.commentScope)})।
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Right Sidebar (Desktop lg+) */}
      <aside className="hidden lg:block lg:col-span-4 xl:col-span-3 space-y-5 sticky top-20">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-[#0d9488]" />
            <h2 className="text-sm font-bold text-[#0f172a]">নাগরিক সমস্যা ও সমাধান</h2>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            আপনার এলাকার সড়ক, পানি, স্বাস্থ্য বা পরিবেশগত সমস্যা প্রতিবেদন করুন অথবা সমাধান প্রস্তাব দিন।
          </p>
          <button
            type="button"
            onClick={() => onNavigate('civic_issues')}
            className="w-full h-9 rounded-xl bg-[#0f172a] hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
          >
            সমস্যা পোর্টালে যান
          </button>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-[#0f172a]">সংযুক্ত হওয়ার পরামর্শ</h2>
            <button
              type="button"
              onClick={() => onNavigate('directory')}
              className="text-xs font-semibold text-[#0d9488] hover:underline cursor-pointer"
            >
              সব দেখুন
            </button>
          </div>

          <div className="space-y-4">
            {suggestedMembers.map((member) => (
              <div key={member.id} className="flex items-start justify-between gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigate('profile', member.id)}
                  className="flex items-center gap-2.5 text-left min-w-0 group cursor-pointer"
                >
                  <Avatar src={member.avatar} name={member.name} initials={member.initials} size="sm" />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#0f172a] truncate group-hover:text-[#0d9488]">
                      {member.name}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">{member.profession}</p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => onToggleConnect(member.id)}
                  className={`h-8 px-2.5 rounded-lg text-[11px] font-semibold border transition-colors shrink-0 cursor-pointer ${
                    member.isConnected
                      ? 'border-slate-200 bg-[#f2f4f6] text-slate-700'
                      : 'border-[#0d9488] text-[#0d9488] hover:bg-[#0d9488] hover:text-white'
                  }`}
                >
                  {member.isConnected ? 'সংযুক্ত' : 'সংযুক্ত হোন'}
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <h2 className="text-sm font-bold text-[#0f172a] mb-3">আসন্ন নাগরিক গোলটেবিল</h2>
          <div className="space-y-3.5 text-xs">
            <div className="pb-3 border-b border-slate-100">
              <p className="font-semibold text-[#0f172a]">ঢাকা পরিবহন সমন্বয় সংলাপ</p>
              <p className="text-slate-500 mt-1">১৫ ডিসেম্বর · সন্ধ্যা ৭:৩০ · অনলাইন</p>
            </div>
            <div>
              <p className="font-semibold text-[#0f172a]">উপকূলীয় পানি ও কৃষি অভিযোজন</p>
              <p className="text-slate-500 mt-1">১৮ ডিসেম্বর · বিকাল ৪:০০ · খুলনা ও অনলাইন</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('groups')}
            className="mt-4 w-full h-9 rounded-xl bg-[#f7f9fb] hover:bg-[#f2f4f6] border border-slate-200 text-xs font-semibold text-[#0f172a] inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Users className="w-3.5 h-3.5 text-[#0d9488]" />
            কমিউনিটি গ্রুপ দেখুন
          </button>
        </div>
      </aside>
    </div>
  );
};
