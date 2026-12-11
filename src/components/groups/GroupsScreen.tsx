import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  MessageSquare,
  Plus,
  Send,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { useLanguage } from '../../i18n/translations';
import { CommunityGroup, GroupType, Member } from '../../types';
import { toBengaliNumber } from '../../utils/formatters';
import { Avatar } from '../ui/MediaElements';

interface GroupsScreenProps {
  groups: CommunityGroup[];
  members: Member[];
  currentUser: Member;
  onToggleJoinGroup: (groupId: string) => void;
  onCreateGroup: (group: {
    name: string;
    type: GroupType;
    regionOrFocus: string;
    description: string;
  }) => void;
  onAddGroupDiscussion: (groupId: string, title: string, content: string) => void;
  onSelectMember: (memberId: string) => void;
}

const GROUP_TYPES: Array<'সকল' | GroupType> = [
  'সকল',
  'জেলাভিত্তিক',
  'পেশাভিত্তিক',
  'শিল্পখাতভিত্তিক',
  'শিক্ষা ও প্রাতিষ্ঠানিক',
  'বিশেষ আগ্রহ',
];

export const GroupsScreen: React.FC<GroupsScreenProps> = ({
  groups,
  members,
  currentUser,
  onToggleJoinGroup,
  onCreateGroup,
  onAddGroupDiscussion,
  onSelectMember,
}) => {
  const { lang } = useLanguage();
  const [selectedType, setSelectedType] = useState<'সকল' | GroupType>('সকল');
  const [activeGroupId, setActiveGroupId] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);

  // Create Group form
  const [name, setName] = useState('');
  const [type, setType] = useState<GroupType>('জেলাভিত্তিক');
  const [regionOrFocus, setRegionOrFocus] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');

  // Group discussion form
  const [discTitle, setDiscTitle] = useState('');
  const [discContent, setDiscContent] = useState('');
  const [discError, setDiscError] = useState('');

  const memberMap = new Map(members.map((m) => [m.id, m]));
  const activeGroup = activeGroupId ? groups.find((g) => g.id === activeGroupId) || null : null;

  const filteredGroups = groups.filter(
    (g) => selectedType === 'সকল' || g.type === selectedType,
  );

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !regionOrFocus.trim() || !description.trim()) {
      setFormError('অনুগ্রহ করে গ্রুপের নাম, এলাকা/বিষয় এবং বিবরণ পূরণ করুন।');
      return;
    }
    setFormError('');
    onCreateGroup({
      name: name.trim(),
      type,
      regionOrFocus: regionOrFocus.trim(),
      description: description.trim(),
    });
    setName('');
    setRegionOrFocus('');
    setDescription('');
    setShowCreateForm(false);
  };

  if (activeGroup) {
    const admins = activeGroup.adminIds.map((id) => memberMap.get(id)).filter(Boolean) as Member[];
    const moderators = activeGroup.moderatorIds
      .map((id) => memberMap.get(id))
      .filter(Boolean) as Member[];
    const groupMembers = activeGroup.memberIds
      .map((id) => memberMap.get(id))
      .filter(Boolean) as Member[];

    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        <button
          type="button"
          onClick={() => setActiveGroupId(null)}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0f172a] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          সকল কমিউনিটি গ্রুপে ফিরে যান
        </button>

        {/* Group Header */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-bold text-[#0d9488]">{activeGroup.type} কমিউনিটি</span>
              <span aria-hidden="true">·</span>
              <span>{activeGroup.regionOrFocus}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{toBengaliNumber(activeGroup.memberIds.length)} সদস্য</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#0f172a]">{activeGroup.name}</h1>
            <p className="text-sm text-slate-600 max-w-3xl leading-relaxed">{activeGroup.description}</p>
          </div>

          <button
            type="button"
            onClick={() => onToggleJoinGroup(activeGroup.id)}
            className={`h-10 px-5 rounded-xl text-sm font-semibold transition-colors shrink-0 cursor-pointer ${
              activeGroup.isJoined
                ? 'bg-[#f2f4f6] text-[#0f172a] border border-slate-200 hover:bg-slate-200'
                : 'bg-[#0d9488] hover:bg-[#0f766e] text-white'
            }`}
          >
            {activeGroup.isJoined ? 'সদস্যপদ ত্যাগ করুন' : 'গ্রুপে যোগ দিন'}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Leadership & Members */}
          <aside className="lg:col-span-4 space-y-5">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
              <h2 className="text-sm font-bold text-[#0f172a] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#0d9488]" />
                গ্রুপ প্রশাসন ও মডারেটর
              </h2>

              <div className="space-y-3">
                {admins.map((adm) => (
                  <button
                    key={adm.id}
                    type="button"
                    onClick={() => onSelectMember(adm.id)}
                    className="w-full flex items-center gap-2.5 text-left hover:bg-[#f7f9fb] p-1.5 rounded-xl cursor-pointer"
                  >
                    <Avatar src={adm.avatar} name={adm.name} initials={adm.initials} size="sm" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#0f172a] truncate">{adm.name}</p>
                      <p className="text-[11px] text-[#0d9488] font-semibold">গ্রুপ প্রশাসক</p>
                    </div>
                  </button>
                ))}
                {moderators.map((mod) => (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => onSelectMember(mod.id)}
                    className="w-full flex items-center gap-2.5 text-left hover:bg-[#f7f9fb] p-1.5 rounded-xl cursor-pointer"
                  >
                    <Avatar src={mod.avatar} name={mod.name} initials={mod.initials} size="sm" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#0f172a] truncate">{mod.name}</p>
                      <p className="text-[11px] text-slate-500 font-semibold">মডারেটর</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
              <h2 className="text-sm font-bold text-[#0f172a]">
                সদস্য তালিকা ({toBengaliNumber(groupMembers.length)})
              </h2>
              <div className="space-y-2.5">
                {groupMembers.map((mem) => (
                  <button
                    key={mem.id}
                    type="button"
                    onClick={() => onSelectMember(mem.id)}
                    className="w-full flex items-center gap-2.5 text-left hover:bg-[#f7f9fb] p-1.5 rounded-xl cursor-pointer"
                  >
                    <Avatar src={mem.avatar} name={mem.name} initials={mem.initials} size="xs" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#0f172a] truncate">{mem.name}</p>
                      <p className="text-[11px] text-slate-500 truncate">{mem.profession}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* Right: Group Discussions */}
          <section className="lg:col-span-8 space-y-5">
            {activeGroup.isJoined ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!discTitle.trim() || !discContent.trim()) {
                    setDiscError('আলোচনার শিরোনাম এবং বিস্তারিত বক্তব্য লিখুন।');
                    return;
                  }
                  setDiscError('');
                  onAddGroupDiscussion(activeGroup.id, discTitle.trim(), discContent.trim());
                  setDiscTitle('');
                  setDiscContent('');
                }}
                className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3"
              >
                <h2 className="text-sm font-bold text-[#0f172a]">গ্রুপে নতুন আলোচনা শুরু করুন</h2>
                {discError && (
                  <p className="text-xs text-rose-700 font-medium">{discError}</p>
                )}
                <input
                  type="text"
                  value={discTitle}
                  onChange={(e) => setDiscTitle(e.target.value)}
                  placeholder="আলোচনার বিষয়বস্তু..."
                  className="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm"
                />
                <textarea
                  rows={3}
                  value={discContent}
                  onChange={(e) => setDiscContent(e.target.value)}
                  placeholder="গ্রুপ সদস্যদের সাথে আপনার ভাবনা বা উদ্যোগ শেয়ার করুন..."
                  className="w-full p-3.5 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="h-9 px-4 rounded-xl bg-[#0f172a] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    প্রকাশ করুন
                  </button>
                </div>
              </form>
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200 p-5 text-sm text-slate-600 flex items-center justify-between gap-3">
                <span>এই গ্রুপের আলোচনায় অংশ নিতে প্রথমে গ্রুপে যোগ দিন।</span>
                <button
                  type="button"
                  onClick={() => onToggleJoinGroup(activeGroup.id)}
                  className="h-9 px-4 rounded-xl bg-[#0d9488] text-white text-xs font-semibold shrink-0 cursor-pointer"
                >
                  যোগ দিন
                </button>
              </div>
            )}

            <div className="space-y-4">
              {activeGroup.discussions.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
                  এই গ্রুপে এখনো কোনো আলোচনা শুরু হয়নি।
                </div>
              ) : (
                activeGroup.discussions.map((disc) => {
                  const dAuthor = memberMap.get(disc.authorId) || currentUser;
                  return (
                    <article key={disc.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2.5">
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <div className="flex items-center gap-2">
                          <Avatar src={dAuthor.avatar} name={dAuthor.name} initials={dAuthor.initials} size="xs" />
                          <span className="font-bold text-[#0f172a]">{dAuthor.name}</span>
                          {dAuthor.verified && <CheckCircle2 className="w-3.5 h-3.5 text-[#0d9488]" />}
                        </div>
                        <span>{disc.createdAt}</span>
                      </div>
                      <h3 className="text-base font-bold text-[#0f172a]">{disc.title}</h3>
                      <p className="text-sm text-slate-700 leading-relaxed">{disc.content}</p>
                      <p className="text-xs text-slate-500 pt-1 inline-flex items-center gap-1 tabular-nums">
                        <MessageSquare className="w-3.5 h-3.5" />
                        {toBengaliNumber(disc.repliesCount)} উত্তর
                      </p>
                    </article>
                  );
                })
              )}
            </div>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-6 space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
              {lang === 'bn' ? 'কমিউনিটি গ্রুপ ও পেশাজীবী ফোরাম' : 'Community Groups & Professional Forums'}
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              {lang === 'bn'
                ? 'জেলাভিত্তিক, পেশাভিত্তিক, শিল্পখাত, শিক্ষা ও বিশেষ আগ্রহভিত্তিক কমিউনিটিতে যুক্ত হোন'
                : 'Join district, professional, industry, educational, and special-interest communities'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowCreateForm((p) => !p)}
            className="h-11 px-5 rounded-xl bg-[#0d9488] hover:bg-[#0f766e] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {showCreateForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            {showCreateForm
              ? lang === 'bn'
                ? 'ফর্ম বন্ধ করুন'
                : 'Close Form'
              : lang === 'bn'
                ? 'নতুন গ্রুপ তৈরি করুন'
                : 'Create New Group'}
          </button>
        </div>

        {showCreateForm && (
          <form onSubmit={handleCreateSubmit} className="pt-5 border-t border-slate-200 space-y-4">
            <h2 className="text-base font-bold text-[#0f172a]">নতুন কমিউনিটি গ্রুপ তৈরি</h2>
            {formError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs">
                {formError}
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="গ্রুপের নাম *"
                className="h-10 px-3.5 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm"
              />
              <select
                value={type}
                onChange={(e) => setType(e.target.value as GroupType)}
                className="h-10 px-3 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm"
              >
                {GROUP_TYPES.filter((t) => t !== 'সকল').map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={regionOrFocus}
                onChange={(e) => setRegionOrFocus(e.target.value)}
                placeholder="জেলা বা মূল বিষয় (যেমন: রাজশাহী) *"
                className="h-10 px-3.5 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm"
              />
            </div>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="গ্রুপের লক্ষ্য, সদস্যপদ নীতি ও আলোচ্য বিষয় লিখুন *"
              className="w-full p-3.5 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="h-10 px-4 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                বাতিল
              </button>
              <button
                type="submit"
                className="h-10 px-5 rounded-xl bg-[#0f172a] text-white text-xs font-semibold cursor-pointer"
              >
                গ্রুপ চালু করুন
              </button>
            </div>
          </form>
        )}

        <div className="flex flex-wrap items-center gap-2 pt-1">
          {GROUP_TYPES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setSelectedType(t)}
              className={`h-9 px-3.5 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedType === t
                  ? 'bg-[#0f172a] text-white border-[#0f172a]'
                  : 'bg-[#f7f9fb] text-slate-700 border-slate-200 hover:bg-[#f2f4f6]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredGroups.map((group) => (
          <div
            key={group.id}
            className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between gap-4"
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#0d9488]">{group.type}</span>
                <span className="text-slate-500">{group.regionOrFocus}</span>
              </div>

              <button
                type="button"
                onClick={() => setActiveGroupId(group.id)}
                className="text-left block w-full group cursor-pointer"
              >
                <h2 className="text-base font-bold text-[#0f172a] group-hover:text-[#0d9488] transition-colors">
                  {group.name}
                </h2>
                <p className="text-sm text-slate-600 mt-1.5 line-clamp-3 leading-relaxed">
                  {group.description}
                </p>
              </button>
            </div>

            <div className="pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
              <span className="text-xs text-slate-500 tabular-nums inline-flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-slate-400" />
                {toBengaliNumber(group.memberIds.length)} সদস্য
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveGroupId(group.id)}
                  className="h-9 px-3 rounded-xl border border-slate-200 text-xs font-semibold text-[#0f172a] hover:bg-[#f2f4f6] cursor-pointer"
                >
                  আলোচনা দেখুন
                </button>
                <button
                  type="button"
                  onClick={() => onToggleJoinGroup(group.id)}
                  className={`h-9 px-3 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                    group.isJoined
                      ? 'bg-[#f2f4f6] text-slate-700'
                      : 'bg-[#0d9488] text-white hover:bg-[#0f766e]'
                  }`}
                >
                  {group.isJoined ? 'যুক্ত আছেন' : 'যোগ দিন'}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
