import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Bot,
  Briefcase,
  CheckCircle2,
  Compass,
  FlaskConical,
  Loader2,
  Network,
  Search,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { useLanguage } from '../../i18n/translations';
import { ExpertDiscoveryResponse, requestAiExpertDiscovery } from '../../services/apiContract';
import {
  AppScreen,
  CivicIssue,
  KnowledgeEdge,
  KnowledgeNode,
  KnowledgeNodeType,
  Member,
  ResearchCollaborationItem,
} from '../../types';
import { toBengaliNumber } from '../../utils/formatters';
import { Avatar } from '../ui/MediaElements';

interface KnowledgeGraphScreenProps {
  nodes: KnowledgeNode[];
  edges: KnowledgeEdge[];
  collaborations: ResearchCollaborationItem[];
  members: Member[];
  issues: CivicIssue[];
  aiExpertMatchingEnabled: boolean;
  onSelectMember: (memberId: string) => void;
  onNavigate: (screen: AppScreen, targetId?: string) => void;
  onLogAiActivity: (
    feature: 'expert_discovery',
    inputSummary: string,
    outputSummary: string,
  ) => void;
}

const NODE_COLORS: Record<KnowledgeNodeType, { fill: string; labelBn: string; labelEn: string }> = {
  person: { fill: '#0f172a', labelBn: 'পেশাজীবী / বিশেষজ্ঞ', labelEn: 'Expert / Person' },
  institution: { fill: '#0d9488', labelBn: 'প্রতিষ্ঠান', labelEn: 'Institution' },
  industry: { fill: '#2563eb', labelBn: 'শিল্পখাত', labelEn: 'Industry' },
  skill: { fill: '#7c3aed', labelBn: 'দক্ষতা', labelEn: 'Skill' },
  research: { fill: '#059669', labelBn: 'গবেষণা', labelEn: 'Research' },
  challenge: { fill: '#d97706', labelBn: 'নাগরিক চ্যালেঞ্জ', labelEn: 'Civic Challenge' },
};

export const KnowledgeGraphScreen: React.FC<KnowledgeGraphScreenProps> = ({
  nodes,
  edges,
  collaborations,
  members,
  issues,
  aiExpertMatchingEnabled,
  onSelectMember,
  onNavigate,
  onLogAiActivity,
}) => {
  const { lang } = useLanguage();
  const [selectedNodeId, setSelectedNodeId] = useState<string>(nodes[0]?.id || 'kn_m1');
  const [typeFilter, setTypeFilter] = useState<'all' | KnowledgeNodeType>('all');
  const [expertQuery, setExpertQuery] = useState('');
  const [mentorOnly, setMentorOnly] = useState(false);

  // Civic Issue -> Consenting Expert Matching
  const [challengeInput, setChallengeInput] = useState(issues[0]?.title || '');
  const [aiMatches, setAiMatches] = useState<ExpertDiscoveryResponse | null>(null);
  const [matchingLoading, setMatchingLoading] = useState(false);
  const [matchingError, setMatchingError] = useState('');

  const fmt = (v: number | string) => (lang === 'bn' ? toBengaliNumber(v) : String(v));
  const nodeMap = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);
  const memberMap = useMemo(() => new Map(members.map((m) => [m.id, m])), [members]);

  const selectedNode = nodeMap.get(selectedNodeId) || nodes[0];

  const connectedEdges = useMemo(
    () => edges.filter((e) => e.fromId === selectedNode?.id || e.toId === selectedNode?.id),
    [edges, selectedNode],
  );

  const visibleNodes = useMemo(
    () => (typeFilter === 'all' ? nodes : nodes.filter((n) => n.type === typeFilter || n.id === selectedNodeId)),
    [nodes, typeFilter, selectedNodeId],
  );

  const consentingExperts = useMemo(() => {
    const q = expertQuery.trim().toLowerCase();
    return members.filter((m) => {
      if (m.status !== 'approved') return false;
      if (mentorOnly) {
        const kn = nodes.find((n) => n.memberId === m.id);
        if (!kn?.openToMentor) return false;
      }
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.profession.toLowerCase().includes(q) ||
        m.region.toLowerCase().includes(q) ||
        m.skills.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [members, expertQuery, mentorOnly, nodes]);

  const handleRunAiExpertMatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!challengeInput.trim()) return;
    setMatchingError('');
    setMatchingLoading(true);
    try {
      // Strictly include members who consented via Knowledge Graph node or default platform opt-in
      const eligibleExperts = members
        .filter((m) => m.status === 'approved')
        .filter((m) => {
          const kn = nodes.find((n) => n.memberId === m.id);
          return kn ? kn.consentForCivicMatching !== false : true;
        })
        .map((m) => ({
          id: m.id,
          name: m.name,
          profession: m.profession,
          region: m.region,
          skills: m.skills,
        }));

      const res = await requestAiExpertDiscovery({
        challenge: challengeInput.trim(),
        experts: eligibleExperts,
        language: lang,
      });
      setAiMatches(res);
      onLogAiActivity(
        'expert_discovery',
        `চ্যালেঞ্জ: ${challengeInput.trim().slice(0, 80)}`,
        `${res.matches.length} জন সম্মতিপ্রদানকারী বিশেষজ্ঞ সুপারিশকৃত`,
      );
    } catch (err) {
      setMatchingError(err instanceof Error ? err.message : 'বিশেষজ্ঞ ম্যাচিং সম্পন্ন করা যায়নি।');
    } finally {
      setMatchingLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
            {lang === 'bn'
              ? 'জাতীয় জ্ঞান গ্রাফ ও বিশেষজ্ঞ আবিষ্কার ব্যবস্থা'
              : 'National Knowledge Graph & Expertise Discovery'}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {lang === 'bn'
              ? 'ব্যক্তি, প্রতিষ্ঠান, শিল্পখাত, দক্ষতা, গবেষণা ও নাগরিক চ্যালেঞ্জের পারস্পরিক সংযোগ এবং সম্মতি-ভিত্তিক বিশেষজ্ঞ সুপারিশ।'
              : 'Visual graph connecting experts, institutions, industries, skills, research, and civic challenges with transparent consent-based matching.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('intelligence')}
            className="h-9 px-3.5 rounded-xl border border-slate-200 bg-[#f7f9fb] hover:bg-[#f2f4f6] text-xs font-semibold text-[#0f172a] cursor-pointer"
          >
            {lang === 'bn' ? 'ডিজিটাল ইন্টেলিজেন্স' : 'National Intelligence'}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('development_projects')}
            className="h-9 px-3.5 rounded-xl bg-[#0f172a] hover:bg-slate-800 text-xs font-semibold text-white cursor-pointer"
          >
            {lang === 'bn' ? 'উন্নয়ন প্রকল্প ট্র্যাকার' : 'Development Projects'}
          </button>
        </div>
      </div>

      {/* Interactive Knowledge Graph + Node Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold text-[#0f172a] flex items-center gap-2">
              <Network className="w-4 h-4 text-[#0d9488]" />
              {lang === 'bn' ? 'ইন্টারেক্টিভ জাতীয় জ্ঞান গ্রাফ' : 'Interactive Knowledge Graph'}
            </h2>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as 'all' | KnowledgeNodeType)}
              aria-label="নোডের ধরন ফিল্টার"
              className="h-9 px-3 rounded-xl border border-slate-200 bg-[#f7f9fb] text-xs font-semibold"
            >
              <option value="all">{lang === 'bn' ? 'সকল উপাদান দেখুন' : 'All Entities'}</option>
              {Object.entries(NODE_COLORS).map(([key, meta]) => (
                <option key={key} value={key}>
                  {lang === 'bn' ? meta.labelBn : meta.labelEn}
                </option>
              ))}
            </select>
          </div>

          <div className="bg-[#f7f9fb] rounded-2xl border border-slate-200 p-2 sm:p-4 overflow-hidden">
            <svg viewBox="0 0 100 96" className="w-full h-80 sm:h-96 select-none" role="img" aria-label="জ্ঞান গ্রাফ মানচিত্র">
              {/* Edges */}
              {edges.map((edge) => {
                const from = nodeMap.get(edge.fromId);
                const to = nodeMap.get(edge.toId);
                if (!from || !to) return null;
                const visibleFrom = visibleNodes.some((n) => n.id === from.id);
                const visibleTo = visibleNodes.some((n) => n.id === to.id);
                if (!visibleFrom || !visibleTo) return null;
                const highlighted = from.id === selectedNodeId || to.id === selectedNodeId;
                return (
                  <g key={edge.id}>
                    <line
                      x1={from.x}
                      y1={from.y}
                      x2={to.x}
                      y2={to.y}
                      stroke={highlighted ? '#0d9488' : '#cbd5e1'}
                      strokeWidth={highlighted ? '0.9' : '0.45'}
                      strokeDasharray={highlighted ? undefined : '1.2 1.2'}
                    />
                  </g>
                );
              })}

              {/* Nodes */}
              {visibleNodes.map((node) => {
                const isSelected = node.id === selectedNodeId;
                const color = NODE_COLORS[node.type].fill;
                return (
                  <g
                    key={node.id}
                    onClick={() => setSelectedNodeId(node.id)}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={isSelected ? 4.4 : 3.2}
                      fill={color}
                      stroke="#ffffff"
                      strokeWidth={isSelected ? 1.3 : 0.8}
                    />
                    <text
                      x={node.x}
                      y={node.y + 7.2}
                      textAnchor="middle"
                      fontSize="2.8"
                      fontWeight={isSelected ? '700' : '600'}
                      fill="#0f172a"
                    >
                      {lang === 'bn' ? node.label.slice(0, 22) : node.labelEn.slice(0, 22)}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Clean Legend */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-slate-600">
            {Object.entries(NODE_COLORS).map(([k, meta]) => (
              <span key={k} className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: meta.fill }} />
                {lang === 'bn' ? meta.labelBn : meta.labelEn}
              </span>
            ))}
          </div>
        </section>

        {/* Node Inspector */}
        <aside className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          {selectedNode && (
            <>
              <div>
                <p className="text-[11px] font-bold text-[#0d9488] uppercase">
                  {lang === 'bn'
                    ? NODE_COLORS[selectedNode.type].labelBn
                    : NODE_COLORS[selectedNode.type].labelEn}
                </p>
                <h3 className="text-lg font-bold text-[#0f172a] mt-1">
                  {lang === 'bn' ? selectedNode.label : selectedNode.labelEn}
                </h3>
                <p className="text-xs text-slate-600 mt-1">{selectedNode.subtitle}</p>
              </div>

              {selectedNode.memberId && (
                <button
                  type="button"
                  onClick={() => onSelectMember(selectedNode.memberId!)}
                  className="w-full h-9 rounded-xl bg-[#0f172a] hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
                >
                  {lang === 'bn' ? 'প্রোফাইল ও পোর্টফোলিও দেখুন' : 'View Expert Profile'}
                </button>
              )}

              <div className="pt-3 border-t border-slate-100 space-y-2.5">
                <p className="text-xs font-bold text-slate-500">
                  {lang === 'bn'
                    ? `সম্পর্কিত সংযোগসমূহ (${fmt(connectedEdges.length)})`
                    : `Connected Nodes (${connectedEdges.length})`}
                </p>
                <div className="space-y-2">
                  {connectedEdges.map((edge) => {
                    const otherId = edge.fromId === selectedNode.id ? edge.toId : edge.fromId;
                    const other = nodeMap.get(otherId);
                    if (!other) return null;
                    return (
                      <button
                        key={edge.id}
                        type="button"
                        onClick={() => setSelectedNodeId(other.id)}
                        className="w-full text-left p-2.5 rounded-xl bg-[#f7f9fb] hover:bg-[#f2f4f6] border border-slate-200 transition-colors cursor-pointer"
                      >
                        <div className="text-xs font-bold text-[#0f172a]">
                          {lang === 'bn' ? other.label : other.labelEn}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {edge.relation} · {NODE_COLORS[other.type].labelBn}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </aside>
      </div>

      {/* Consent-Based Civic Challenge -> Expert Matching (AI + Transparent Criteria) */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-[#0f172a] flex items-center gap-2">
              <Compass className="w-4 h-4 text-[#0d9488]" />
              {lang === 'bn'
                ? 'নাগরিক সমস্যায় সম্মতি-ভিত্তিক বিশেষজ্ঞ অনুসন্ধান'
                : 'Consent-Based Expert Matching for Civic Challenges'}
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              {lang === 'bn'
                ? 'কোনো বিশেষজ্ঞকে বাধ্যতামূলক দায়িত্ব দেওয়া হয় না; কেবল সম্মতিপ্রাপ্ত পেশাজীবীদের দক্ষতা অনুযায়ী স্বচ্ছ ব্যাখ্যাসহ সুপারিশ করা হয়।'
                : 'Recommends consenting experts based strictly on declared skills with transparent rationale—never mandatory assignment.'}
            </p>
          </div>
        </div>

        <form onSubmit={handleRunAiExpertMatch} className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={challengeInput}
            onChange={(e) => setChallengeInput(e.target.value)}
            placeholder="যেমন: মিরপুরে বর্ষাকালীন জলাবদ্ধতা ও ড্রেন সংস্কার"
            className="flex-1 h-10 px-3.5 rounded-xl border border-slate-200 bg-[#f7f9fb] text-xs sm:text-sm"
          />
          <button
            type="submit"
            disabled={!aiExpertMatchingEnabled || matchingLoading}
            className="h-10 px-4 rounded-xl bg-[#0d9488] hover:bg-teal-700 disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer shrink-0"
          >
            {matchingLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {lang === 'bn' ? 'প্রাসঙ্গিক বিশেষজ্ঞ খুঁজুন' : 'Find Matching Experts'}
          </button>
        </form>

        {matchingError && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{matchingError}</span>
          </div>
        )}

        {aiMatches && (
          <div className="rounded-2xl bg-[#f7f9fb] border border-slate-200 p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#0d9488]">
              <Bot className="w-4 h-4" />
              <span>AI-সহায়তাপ্রাপ্ত স্বচ্ছ ম্যাচিং বিশ্লেষণ</span>
            </div>
            <p className="text-xs text-slate-700">{aiMatches.rationaleSummary}</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {aiMatches.matches.map((match) => {
                const exp = memberMap.get(match.memberId);
                if (!exp) return null;
                return (
                  <div key={match.memberId} className="bg-white rounded-xl border border-slate-200 p-3.5 space-y-2">
                    <div className="flex items-center gap-2.5">
                      <Avatar src={exp.avatar} name={exp.name} initials={exp.initials} size="sm" />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#0f172a] truncate">{exp.name}</p>
                        <p className="text-[11px] text-slate-500 truncate">{exp.profession}</p>
                      </div>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{match.matchReason}</p>
                    <button
                      type="button"
                      onClick={() => onSelectMember(exp.id)}
                      className="text-xs font-semibold text-[#0d9488] hover:underline cursor-pointer"
                    >
                      প্রোফাইল দেখুন
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Expert & Mentor Directory + Research Collaborations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-base font-bold text-[#0f172a] flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-[#0d9488]" />
              {lang === 'bn' ? 'জাতীয় বিশেষজ্ঞ ও মেন্টর ডিরেক্টরি' : 'National Expert & Mentor Directory'}
            </h2>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={mentorOnly}
                onChange={(e) => setMentorOnly(e.target.checked)}
                className="accent-[#0d9488]"
              />
              শুধুমাত্র মেন্টরশিপে উন্মুক্ত
            </label>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={expertQuery}
              onChange={(e) => setExpertQuery(e.target.value)}
              placeholder="বিশেষজ্ঞের নাম, দক্ষতা বা জেলা দিয়ে খুঁজুন..."
              className="w-full h-10 pl-10 pr-4 rounded-xl border border-slate-200 bg-[#f7f9fb] text-xs"
            />
          </div>

          <div className="space-y-3">
            {consentingExperts.map((m) => {
              const kn = nodes.find((n) => n.memberId === m.id);
              return (
                <div
                  key={m.id}
                  className="p-4 rounded-xl bg-[#f7f9fb] border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-3">
                    <Avatar src={m.avatar} name={m.name} initials={m.initials} size="md" />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-bold text-[#0f172a]">{m.name}</span>
                        {m.verified && <CheckCircle2 className="w-4 h-4 text-[#0d9488]" />}
                      </div>
                      <p className="text-xs text-slate-600">
                        {m.profession} · {m.organization} · {m.region}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-1">
                        দক্ষতা: {m.skills.join(' · ')}
                        {kn?.openToMentor ? ' · মেন্টরশিপে আগ্রহী' : ''}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectMember(m.id)}
                    className="h-9 px-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-[#0f172a] shrink-0 cursor-pointer"
                  >
                    বিস্তারিত দেখুন
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <h2 className="text-base font-bold text-[#0f172a] flex items-center gap-2">
            <FlaskConical className="w-4 h-4 text-[#0d9488]" />
            {lang === 'bn' ? 'আন্তঃখাত গবেষণা ও যৌথ উদ্যোগ' : 'Cross-Industry Research Collaborations'}
          </h2>
          <div className="space-y-3">
            {collaborations.map((col) => (
              <div key={col.id} className="p-4 rounded-xl bg-[#f7f9fb] border border-slate-200 space-y-2">
                <p className="text-[11px] font-bold text-[#0d9488]">{col.domain}</p>
                <h3 className="text-sm font-bold text-[#0f172a]">{col.title}</h3>
                <p className="text-xs text-slate-600">{col.leadInstitution}</p>
                <p className="text-xs text-slate-700 leading-relaxed">{col.summary}</p>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/70 text-[11px] text-slate-500">
                  <span>অংশগ্রহণকারী: {fmt(col.participantsCount)} জন</span>
                  <button
                    type="button"
                    onClick={() => onNavigate('education_research')}
                    className="font-semibold text-[#0d9488] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <BookOpen className="w-3 h-3" />
                    গবেষণা হাব দেখুন
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div className="p-3.5 rounded-xl bg-[#f2f4f6] text-xs text-slate-600 flex items-start gap-2">
            <Briefcase className="w-4 h-4 text-[#0d9488] shrink-0 mt-0.5" />
            <span>
              কোনো পেশাজীবী বা গবেষক চাইলে গোপনীয়তা সেটিংস থেকে যেকোনো সময় বিশেষজ্ঞ ম্যাচিং সম্মতি পরিবর্তন করতে পারবেন।
            </span>
          </div>
        </section>
      </div>
    </div>
  );
};
