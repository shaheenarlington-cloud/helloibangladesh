import React, { useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Check,
  CheckCircle2,
  CornerDownRight,
  Edit3,
  Flag,
  Globe,
  Heart,
  Lock,
  MapPin,
  MessageSquare,
  Send,
  Share2,
  ShieldCheck,
  ThumbsUp,
  Trash2,
} from 'lucide-react';
import {
  canCommentOnPost,
  canParticipateInPostDiscussion,
  canSuggestSolutionOnPost,
} from '../../services/apiContract';
import { AppScreen, CommunityGroup, Member, Post, PostPermissions } from '../../types';
import {
  getAudienceLabel,
  getPermissionScopeLabel,
  toBengaliNumber,
} from '../../utils/formatters';
import { Avatar, MediaImage } from '../ui/MediaElements';
import { PermissionConfigurator } from './PermissionConfigurator';

interface PostDetailScreenProps {
  post: Post;
  members: Member[];
  groups: CommunityGroup[];
  currentUser: Member;
  onBack: () => void;
  onNavigate: (screen: AppScreen, targetId?: string) => void;
  onToggleLike: (postId: string) => void;
  onToggleBookmark: (postId: string) => void;
  onEditPost: (postId: string, title: string, content: string, permissions?: PostPermissions) => void;
  onDeletePost: (postId: string) => void;
  onAddComment: (postId: string, content: string) => void;
  onToggleCommentLike: (postId: string, commentId: string) => void;
  onAddReply: (postId: string, commentId: string, content: string) => void;
  onOpenReportModal: (targetType: 'post' | 'comment', targetId: string, targetTitle: string) => void;
}

export const PostDetailScreen: React.FC<PostDetailScreenProps> = ({
  post,
  members,
  groups,
  currentUser,
  onBack,
  onNavigate,
  onToggleLike,
  onToggleBookmark,
  onEditPost,
  onDeletePost,
  onAddComment,
  onToggleCommentLike,
  onAddReply,
  onOpenReportModal,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(post.title);
  const [editContent, setEditContent] = useState(post.content);
  const [editPermissions, setEditPermissions] = useState<PostPermissions>(post.permissions);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const [newComment, setNewComment] = useState('');
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState('');
  const [copied, setCopied] = useState(false);

  const memberMap = new Map(members.map((m) => [m.id, m]));
  const author = memberMap.get(post.authorId) || currentUser;
  const canManage = post.authorId === currentUser.id || currentUser.role === 'admin';

  const userJoinedGroupIds = groups
    .filter((g) => g.isJoined || g.memberIds.includes(currentUser.id))
    .map((g) => g.id);

  const canComment = canCommentOnPost(post, currentUser, userJoinedGroupIds);
  const canSuggest = canSuggestSolutionOnPost(post, currentUser, userJoinedGroupIds);
  const canDiscuss = canParticipateInPostDiscussion(post, currentUser, userJoinedGroupIds);

  const totalComments =
    post.comments.length + post.comments.reduce((acc, c) => acc + c.replies.length, 0);

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTitle.trim() || !editContent.trim()) return;
    onEditPost(post.id, editTitle.trim(), editContent.trim(), editPermissions);
    setIsEditing(false);
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    onAddComment(post.id, newComment.trim());
    setNewComment('');
  };

  const handleReplySubmit = (e: React.FormEvent, commentId: string) => {
    e.preventDefault();
    if (!replyDraft.trim()) return;
    onAddReply(post.id, commentId, replyDraft.trim());
    setReplyDraft('');
    setReplyingToId(null);
  };

  const handleShare = () => {
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0f172a] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          ফিডে ফিরে যান
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenReportModal('post', post.id, post.title)}
            className="h-9 px-3.5 rounded-xl border border-slate-200 bg-white hover:bg-rose-50 text-xs font-semibold text-slate-600 hover:text-rose-700 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Flag className="w-3.5 h-3.5" />
            রিপোর্ট
          </button>

          {canManage && !isEditing && (
            <>
              <button
                type="button"
                onClick={() => {
                  setEditTitle(post.title);
                  setEditContent(post.content);
                  setEditPermissions(post.permissions);
                  setIsEditing(true);
                }}
                className="h-9 px-3.5 rounded-xl border border-slate-200 bg-white hover:bg-[#f2f4f6] text-xs font-semibold text-[#0f172a] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5 text-[#0d9488]" />
                সম্পাদনা ও অনুমতি
              </button>

              {confirmDelete ? (
                <div className="flex items-center gap-1.5 bg-rose-50 border border-rose-200 rounded-xl px-2.5 py-1">
                  <span className="text-xs font-medium text-rose-800">মুছে ফেলবেন?</span>
                  <button
                    type="button"
                    onClick={() => onDeletePost(post.id)}
                    className="px-2 py-1 rounded-lg bg-rose-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    হ্যাঁ
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="px-2 py-1 rounded-lg bg-white text-slate-700 text-xs font-semibold border border-slate-200 cursor-pointer"
                  >
                    না
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="h-9 px-3.5 rounded-xl border border-rose-200 bg-white hover:bg-rose-50 text-xs font-semibold text-rose-700 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  মুছে ফেলুন
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Main Post Article */}
      <article className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <button
            type="button"
            onClick={() => onNavigate('profile', author.id)}
            className="flex items-center gap-3.5 text-left group cursor-pointer"
          >
            <Avatar src={author.avatar} name={author.name} initials={author.initials} size="md" />
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-base font-bold text-[#0f172a] group-hover:text-[#0d9488] transition-colors">
                  {author.name}
                </span>
                {author.verified && <CheckCircle2 className="w-4 h-4 text-[#0d9488] shrink-0" />}
              </div>
              <p className="text-xs text-slate-600">
                {author.profession} · {author.organization}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onToggleBookmark(post.id)}
            aria-label="সংরক্ষণ করুন"
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
              post.isBookmarked
                ? 'text-[#0d9488] bg-[#0d9488]/10'
                : 'text-slate-400 hover:text-[#0f172a] hover:bg-[#f2f4f6]'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${post.isBookmarked ? 'fill-current' : ''}`} />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 mt-4">
          <span className="inline-flex items-center gap-1 font-semibold text-[#0d9488]">
            {post.audience === 'all' || post.audience === 'public' ? (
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
        </div>

        {/* Independent Permissions Summary */}
        <div className="mt-4 p-3.5 rounded-xl bg-[#f7f9fb] border border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div>
            <p className="text-slate-500">দৃশ্যমানতা</p>
            <p className="font-semibold text-[#0f172a] mt-0.5">
              {getPermissionScopeLabel(post.permissions.viewScope)}
            </p>
          </div>
          <div>
            <p className="text-slate-500">মন্তব্য</p>
            <p className="font-semibold text-[#0f172a] mt-0.5">
              {getPermissionScopeLabel(post.permissions.commentScope)}
            </p>
          </div>
          <div>
            <p className="text-slate-500">সমাধান প্রস্তাব</p>
            <p className="font-semibold text-[#0f172a] mt-0.5">
              {getPermissionScopeLabel(post.permissions.solutionScope)}
            </p>
          </div>
          <div>
            <p className="text-slate-500">আলোচনায় অংশগ্রহণ</p>
            <p className="font-semibold text-[#0f172a] mt-0.5">
              {getPermissionScopeLabel(post.permissions.discussionScope)}
            </p>
          </div>
        </div>

        {isEditing ? (
          <form onSubmit={handleSaveEdit} className="mt-5 space-y-5">
            <div>
              <label htmlFor="edit-post-title" className="block text-xs font-semibold text-[#0f172a] mb-1">
                শিরোনাম
              </label>
              <input
                id="edit-post-title"
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="w-full h-11 px-4 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm font-semibold"
              />
            </div>
            <div>
              <label htmlFor="edit-post-body" className="block text-xs font-semibold text-[#0f172a] mb-1">
                মূল বক্তব্য
              </label>
              <textarea
                id="edit-post-body"
                rows={6}
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                className="w-full p-4 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm leading-relaxed"
              />
            </div>

            <PermissionConfigurator
              permissions={editPermissions}
              onChange={setEditPermissions}
              groups={groups}
              members={members}
              currentUserId={currentUser.id}
            />

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="h-10 px-4 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                বাতিল
              </button>
              <button
                type="submit"
                className="h-10 px-5 rounded-xl bg-[#0d9488] text-white text-xs font-semibold cursor-pointer"
              >
                পরিবর্তন সংরক্ষণ করুন
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-5 space-y-5">
            <h1 className="text-xl sm:text-2xl font-bold text-[#0f172a] leading-snug">{post.title}</h1>
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">
              {post.content}
            </p>
            {post.image && (
              <MediaImage
                src={post.image}
                alt={post.title}
                caption={post.imageCaption}
                aspectClass="aspect-video"
              />
            )}
          </div>
        )}

        {/* Reaction Bar */}
        <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleLike(post.id)}
              className={`h-10 px-4 rounded-xl text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer ${
                post.isLiked
                  ? 'bg-[#0d9488]/10 text-[#0d9488]'
                  : 'bg-[#f7f9fb] text-slate-700 hover:bg-[#f2f4f6]'
              }`}
            >
              <Heart className={`w-4 h-4 ${post.isLiked ? 'fill-current' : ''}`} />
              <span className="tabular-nums">{toBengaliNumber(post.likesCount)}</span>
              সমর্থন
            </button>

            <span className="h-10 px-4 rounded-xl bg-[#f7f9fb] text-sm font-medium text-slate-700 inline-flex items-center gap-2 tabular-nums">
              <MessageSquare className="w-4 h-4 text-slate-500" />
              {toBengaliNumber(totalComments)} মতামত
            </span>
          </div>

          <button
            type="button"
            onClick={handleShare}
            className="h-10 px-4 rounded-xl border border-slate-200 bg-white hover:bg-[#f2f4f6] text-sm font-semibold text-slate-700 inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-[#0d9488]" />
                <span className="text-[#0d9488]">লিংক কপি হয়েছে</span>
              </>
            ) : (
              <>
                <Share2 className="w-4 h-4" />
                শেয়ার করুন
              </>
            )}
          </button>
        </div>
      </article>

      {/* Discussion & Threaded Comments */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-[#0f172a]">
            আলোচনা ও মতামত ({toBengaliNumber(totalComments)})
          </h2>
          <div className="text-xs text-slate-500 flex items-center gap-3">
            <span>সমাধান প্রস্তাব: {canSuggest ? 'অনুমোদিত' : 'সীমিত'}</span>
            <span>·</span>
            <span>আলোচনা: {canDiscuss ? 'অনুমোদিত' : 'সীমিত'}</span>
          </div>
        </div>

        {/* Main Comment Composer — Strictly Enforces commentScope */}
        {canComment ? (
          <form onSubmit={handleCommentSubmit} className="space-y-3">
            <div className="flex items-start gap-3">
              <Avatar src={currentUser.avatar} name={currentUser.name} initials={currentUser.initials} size="sm" />
              <div className="flex-1">
                <textarea
                  rows={3}
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="এই বিষয়ে আপনার সুচিন্তিত মতামত বা পরামর্শ লিখুন..."
                  className="w-full p-3.5 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#0d9488]/30 focus:border-[#0d9488] focus:bg-white"
                />
                <div className="flex justify-end mt-2.5">
                  <button
                    type="submit"
                    className="h-10 px-5 rounded-xl bg-[#0f172a] hover:bg-slate-800 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    মতামত প্রকাশ করুন
                  </button>
                </div>
              </div>
            </div>
          </form>
        ) : (
          <div className="p-4 rounded-xl bg-[#f7f9fb] border border-slate-200 text-sm text-slate-700 flex items-start gap-3">
            <Lock className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-[#0f172a]">মন্তব্য করার অনুমতি সীমিত</p>
              <p className="text-xs text-slate-600 mt-0.5">
                আপনি পোস্টটি পড়তে পারলেও লেখক মন্তব্য করার অনুমতি শুধুমাত্র &ldquo;
                {getPermissionScopeLabel(post.permissions.commentScope)}&rdquo; হিসেবে নির্ধারণ করেছেন।
              </p>
            </div>
          </div>
        )}

        {/* Threaded Comments List */}
        {post.comments.length === 0 ? (
          <div className="py-8 text-center border-t border-slate-100">
            <p className="text-sm font-medium text-slate-600">
              এখনো কোনো মতামত দেওয়া হয়নি।
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 border-t border-slate-100">
            {post.comments.map((comment) => {
              const cAuthor = memberMap.get(comment.authorId) || currentUser;
              const isReplying = replyingToId === comment.id;

              return (
                <div key={comment.id} className="py-5 space-y-3">
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => onNavigate('profile', cAuthor.id)}
                      className="shrink-0 cursor-pointer"
                    >
                      <Avatar src={cAuthor.avatar} name={cAuthor.name} initials={cAuthor.initials} size="sm" />
                    </button>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onNavigate('profile', cAuthor.id)}
                            className="text-sm font-bold text-[#0f172a] hover:text-[#0d9488] cursor-pointer"
                          >
                            {cAuthor.name}
                          </button>
                          {cAuthor.verified && <CheckCircle2 className="w-3.5 h-3.5 text-[#0d9488]" />}
                          <span className="text-xs text-slate-500">· {cAuthor.profession}</span>
                        </div>
                        <span className="text-xs text-slate-400">{comment.createdAt}</span>
                      </div>

                      <p className="text-sm text-slate-700 mt-1.5 leading-relaxed">{comment.content}</p>

                      <div className="flex items-center gap-4 mt-2.5 text-xs">
                        <button
                          type="button"
                          onClick={() => onToggleCommentLike(post.id, comment.id)}
                          className={`inline-flex items-center gap-1 font-semibold cursor-pointer ${
                            comment.isLiked ? 'text-[#0d9488]' : 'text-slate-500 hover:text-[#0f172a]'
                          }`}
                        >
                          <ThumbsUp className="w-3.5 h-3.5" />
                          <span className="tabular-nums">{toBengaliNumber(comment.likes)}</span> সহমত
                        </button>

                        {canDiscuss && (
                          <button
                            type="button"
                            onClick={() => setReplyingToId(isReplying ? null : comment.id)}
                            className="inline-flex items-center gap-1 font-semibold text-slate-500 hover:text-[#0f172a] cursor-pointer"
                          >
                            <CornerDownRight className="w-3.5 h-3.5" />
                            উত্তর দিন
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => onOpenReportModal('comment', comment.id, comment.content)}
                          className="inline-flex items-center gap-1 font-semibold text-slate-400 hover:text-rose-700 cursor-pointer"
                        >
                          <Flag className="w-3 h-3" />
                          রিপোর্ট
                        </button>
                      </div>

                      {/* Nested Reply Composer */}
                      {isReplying && canDiscuss && (
                        <form
                          onSubmit={(e) => handleReplySubmit(e, comment.id)}
                          className="mt-3 flex items-center gap-2"
                        >
                          <input
                            type="text"
                            value={replyDraft}
                            onChange={(e) => setReplyDraft(e.target.value)}
                            placeholder={`${cAuthor.name}-কে উত্তর লিখুন...`}
                            className="flex-1 h-9 px-3 rounded-xl border border-slate-200 bg-[#f7f9fb] text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#0d9488]/30 focus:border-[#0d9488]"
                          />
                          <button
                            type="submit"
                            className="h-9 px-3.5 rounded-xl bg-[#0d9488] text-white text-xs font-semibold cursor-pointer"
                          >
                            পাঠান
                          </button>
                        </form>
                      )}

                      {/* Threaded Replies */}
                      {comment.replies.length > 0 && (
                        <div className="mt-3.5 pl-4 sm:pl-6 space-y-3 border-t border-slate-100 pt-3">
                          {comment.replies.map((reply) => {
                            const rAuthor = memberMap.get(reply.authorId) || currentUser;
                            return (
                              <div key={reply.id} className="flex items-start gap-2.5 bg-[#f7f9fb] p-3 rounded-xl">
                                <Avatar
                                  src={rAuthor.avatar}
                                  name={rAuthor.name}
                                  initials={rAuthor.initials}
                                  size="xs"
                                />
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-bold text-[#0f172a]">{rAuthor.name}</span>
                                    <span className="text-[11px] text-slate-400">{reply.createdAt}</span>
                                  </div>
                                  <p className="text-xs sm:text-sm text-slate-700 mt-1 leading-relaxed">
                                    {reply.content}
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
