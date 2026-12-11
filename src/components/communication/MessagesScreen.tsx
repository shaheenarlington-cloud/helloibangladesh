import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  MessageSquare,
  Send,
  UserPlus,
  UsersRound,
  X,
} from 'lucide-react';
import { CIVIC_TOPICS } from '../../data/mockData';
import { useLanguage } from '../../i18n/translations';
import { CommunityGroup, ConnectionRequest, DirectMessage, Member } from '../../types';
import { toBengaliNumber } from '../../utils/formatters';
import { Avatar } from '../ui/MediaElements';

interface MessagesScreenProps {
  currentUser: Member;
  members: Member[];
  messages: DirectMessage[];
  connectionRequests: ConnectionRequest[];
  followedTopics: string[];
  groups: CommunityGroup[];
  blockedUserIds: string[];
  onSendMessage: (receiverId: string, content: string) => void;
  onRespondConnectionRequest: (requestId: string, accept: boolean) => void;
  onToggleFollowTopic: (topic: string) => void;
  onToggleJoinGroup: (groupId: string) => void;
  onSelectMember: (memberId: string) => void;
}

export const MessagesScreen: React.FC<MessagesScreenProps> = ({
  currentUser,
  members,
  messages,
  connectionRequests,
  followedTopics,
  groups,
  blockedUserIds,
  onSendMessage,
  onRespondConnectionRequest,
  onToggleFollowTopic,
  onToggleJoinGroup,
  onSelectMember,
}) => {
  const { lang } = useLanguage();
  const [activeTab, setActiveTab] = useState<'chats' | 'requests' | 'subscriptions'>('chats');
  const fmt = (v: number) => (lang === 'bn' ? toBengaliNumber(v) : String(v));

  const otherMembers = members.filter(
    (m) => m.id !== currentUser.id && m.status === 'approved' && !blockedUserIds.includes(m.id),
  );
  const [selectedPeerId, setSelectedPeerId] = useState<string>(otherMembers[0]?.id || 'm2');
  const [messageDraft, setMessageDraft] = useState('');

  const memberMap = new Map(members.map((m) => [m.id, m]));
  const selectedPeer = memberMap.get(selectedPeerId) || otherMembers[0];

  const threadMessages = messages.filter(
    (msg) =>
      (msg.senderId === currentUser.id && msg.receiverId === selectedPeerId) ||
      (msg.senderId === selectedPeerId && msg.receiverId === currentUser.id),
  );

  const incomingRequests = connectionRequests.filter(
    (r) => r.toMemberId === currentUser.id && r.status === 'pending',
  );

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageDraft.trim() || !selectedPeer) return;
    onSendMessage(selectedPeer.id, messageDraft.trim());
    setMessageDraft('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-6 space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
            {lang === 'bn' ? 'ব্যক্তিগত বার্তা ও যোগাযোগ কেন্দ্র' : 'Direct Messages & Connection Center'}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {lang === 'bn'
              ? 'সদস্যদের সাথে সরাসরি বার্তা বিনিময়, সংযোগ অনুরোধ ও অনুসৃত বিষয় পরিচালনা করুন'
              : 'Manage direct member conversations, connection requests, and followed topics'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 bg-[#f2f4f6] p-1 rounded-xl w-full lg:w-auto shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('chats')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
              activeTab === 'chats' ? 'bg-white text-[#0f172a] shadow-sm' : 'text-slate-600'
            }`}
          >
            {lang === 'bn' ? 'ব্যক্তিগত বার্তা' : 'Direct Messages'}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('requests')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
              activeTab === 'requests' ? 'bg-white text-[#0f172a] shadow-sm' : 'text-slate-600'
            }`}
          >
            {lang === 'bn' ? `সংযোগ অনুরোধ (${fmt(incomingRequests.length)})` : `Requests (${fmt(incomingRequests.length)})`}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('subscriptions')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
              activeTab === 'subscriptions' ? 'bg-white text-[#0f172a] shadow-sm' : 'text-slate-600'
            }`}
          >
            {lang === 'bn' ? 'অনুসৃত বিষয় ও গ্রুপ' : 'Topics & Groups'}
          </button>
        </div>
      </div>

      {activeTab === 'chats' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[480px]">
          {/* Left Peer List */}
          <aside className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-200 divide-y divide-slate-100">
            <div className="p-4 bg-[#f7f9fb] border-b border-slate-200">
              <p className="text-xs font-bold text-slate-600">
                {lang === 'bn' ? 'কথোপকথন ও সদস্য তালিকা' : 'Conversations & Members'}
              </p>
            </div>
            {otherMembers.map((peer) => {
              const peerMsgs = messages.filter(
                (m) =>
                  (m.senderId === currentUser.id && m.receiverId === peer.id) ||
                  (m.senderId === peer.id && m.receiverId === currentUser.id),
              );
              const lastMsg = peerMsgs[peerMsgs.length - 1];
              const isSelected = peer.id === selectedPeerId;

              return (
                <button
                  key={peer.id}
                  type="button"
                  onClick={() => setSelectedPeerId(peer.id)}
                  className={`w-full text-left p-4 flex items-start gap-3 transition-colors cursor-pointer ${
                    isSelected ? 'bg-teal-50/50' : 'hover:bg-[#f7f9fb]'
                  }`}
                >
                  <Avatar src={peer.avatar} name={peer.name} initials={peer.initials} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold text-[#0f172a] truncate">{peer.name}</p>
                      {lastMsg && (
                        <span className="text-[11px] text-slate-400 shrink-0">{lastMsg.timestamp}</span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      {lastMsg ? lastMsg.content : peer.profession}
                    </p>
                  </div>
                </button>
              );
            })}
          </aside>

          {/* Right Conversation Thread */}
          <section className="md:col-span-8 flex flex-col justify-between">
            {selectedPeer ? (
              <>
                <div className="p-4 border-b border-slate-200 bg-[#f7f9fb] flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => onSelectMember(selectedPeer.id)}
                    className="flex items-center gap-3 text-left group cursor-pointer"
                  >
                    <Avatar
                      src={selectedPeer.avatar}
                      name={selectedPeer.name}
                      initials={selectedPeer.initials}
                      size="sm"
                    />
                    <div>
                      <div className="flex items-center gap-1">
                        <span className="text-sm font-bold text-[#0f172a] group-hover:text-[#0d9488]">
                          {selectedPeer.name}
                        </span>
                        {selectedPeer.verified && <CheckCircle2 className="w-3.5 h-3.5 text-[#0d9488]" />}
                      </div>
                      <p className="text-xs text-slate-500">{selectedPeer.profession}</p>
                    </div>
                  </button>
                </div>

                <div className="flex-1 p-5 space-y-3 overflow-y-auto max-h-[380px]">
                  {threadMessages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center py-12 text-slate-500">
                      <MessageSquare className="w-7 h-7 text-slate-300 mb-2" />
                      <p className="text-sm font-medium text-[#0f172a]">কথোপকথন শুরু করুন</p>
                      <p className="text-xs mt-1">
                        {selectedPeer.name}-কে পেশাদার বা নাগরিক সমন্বয় বিষয়ে বার্তা পাঠান।
                      </p>
                    </div>
                  ) : (
                    threadMessages.map((msg) => {
                      const isMine = msg.senderId === currentUser.id;
                      return (
                        <div
                          key={msg.id}
                          className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                        >
                          <div
                            className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                              isMine
                                ? 'bg-[#0f172a] text-white'
                                : 'bg-[#f2f4f6] text-[#0f172a] border border-slate-200'
                            }`}
                          >
                            {msg.content}
                          </div>
                          <span className="text-[11px] text-slate-400 mt-1 px-1">{msg.timestamp}</span>
                        </div>
                      );
                    })
                  )}
                </div>

                <form onSubmit={handleSend} className="p-4 border-t border-slate-200 flex items-center gap-2">
                  <input
                    type="text"
                    value={messageDraft}
                    onChange={(e) => setMessageDraft(e.target.value)}
                    placeholder="আপনার বার্তা লিখুন..."
                    className="flex-1 h-11 px-4 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm focus:outline-none focus:ring-2 focus:ring-[#0d9488]/30 focus:border-[#0d9488] focus:bg-white"
                  />
                  <button
                    type="submit"
                    aria-label="বার্তা পাঠান"
                    className="h-11 px-5 rounded-xl bg-[#0d9488] hover:bg-[#0f766e] text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    পাঠান
                  </button>
                </form>
              </>
            ) : (
              <div className="p-10 text-center text-sm text-slate-500">কোনো সদস্য নির্বাচিত নেই।</div>
            )}
          </section>
        </div>
      )}

      {activeTab === 'requests' && (
        <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
          <div className="p-5 border-b border-slate-200">
            <h2 className="text-base font-bold text-[#0f172a]">
              আগত সংযোগ অনুরোধসমূহ ({toBengaliNumber(incomingRequests.length)})
            </h2>
          </div>
          {incomingRequests.length === 0 ? (
            <div className="p-10 text-center">
              <UserPlus className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-bold text-[#0f172a]">নতুন কোনো সংযোগ অনুরোধ নেই</p>
            </div>
          ) : (
            incomingRequests.map((req) => {
              const sender = memberMap.get(req.fromMemberId);
              if (!sender) return null;
              return (
                <div
                  key={req.id}
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3.5">
                    <Avatar src={sender.avatar} name={sender.name} initials={sender.initials} size="md" />
                    <div>
                      <button
                        type="button"
                        onClick={() => onSelectMember(sender.id)}
                        className="text-sm font-bold text-[#0f172a] hover:text-[#0d9488] cursor-pointer"
                      >
                        {sender.name}
                      </button>
                      <p className="text-xs text-[#0d9488] font-semibold">
                        {sender.profession} · {sender.region}
                      </p>
                      <p className="text-xs sm:text-sm text-slate-600 mt-1.5">{req.note}</p>
                      <p className="text-[11px] text-slate-400 mt-1">{req.createdAt}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onRespondConnectionRequest(req.id, false)}
                      className="h-9 px-4 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-[#f2f4f6] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      উপেক্ষা করুন
                    </button>
                    <button
                      type="button"
                      onClick={() => onRespondConnectionRequest(req.id, true)}
                      className="h-9 px-4 rounded-xl bg-[#0d9488] hover:bg-[#0f766e] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      সংযোগ গ্রহণ করুন
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {activeTab === 'subscriptions' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
            <h2 className="text-base font-bold text-[#0f172a]">অনুসরণকৃত নাগরিক বিষয়সমূহ</h2>
            <div className="space-y-2.5">
              {CIVIC_TOPICS.map((topic) => {
                const followed = followedTopics.includes(topic);
                return (
                  <div
                    key={topic}
                    className="flex items-center justify-between p-3 rounded-xl bg-[#f7f9fb] border border-slate-200"
                  >
                    <span className="text-sm font-semibold text-[#0f172a]">{topic}</span>
                    <button
                      type="button"
                      onClick={() => onToggleFollowTopic(topic)}
                      className={`h-8 px-3 rounded-lg text-xs font-semibold cursor-pointer ${
                        followed
                          ? 'bg-[#0d9488] text-white'
                          : 'bg-white border border-slate-200 text-slate-700'
                      }`}
                    >
                      {followed ? 'অনুসরণ করছেন' : 'অনুসরণ করুন'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
            <h2 className="text-base font-bold text-[#0f172a] flex items-center gap-2">
              <UsersRound className="w-4 h-4 text-[#0d9488]" />
              যুক্ত থাকা কমিউনিটি গ্রুপ
            </h2>
            <div className="space-y-2.5">
              {groups.map((grp) => (
                <div
                  key={grp.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#f7f9fb] border border-slate-200"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#0f172a] truncate">{grp.name}</p>
                    <p className="text-xs text-slate-500">{grp.type} · {grp.regionOrFocus}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleJoinGroup(grp.id)}
                    className={`h-8 px-3 rounded-lg text-xs font-semibold shrink-0 cursor-pointer ${
                      grp.isJoined
                        ? 'bg-white border border-slate-200 text-slate-700'
                        : 'bg-[#0f172a] text-white'
                    }`}
                  >
                    {grp.isJoined ? 'যুক্ত আছেন' : 'যোগ দিন'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
