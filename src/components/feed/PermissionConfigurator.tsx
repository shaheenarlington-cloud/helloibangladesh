import React from 'react';
import { Lock } from 'lucide-react';
import { CommunityGroup, Member, PermissionScope, PostPermissions } from '../../types';

interface PermissionConfiguratorProps {
  permissions: PostPermissions;
  onChange: (next: PostPermissions) => void;
  groups: CommunityGroup[];
  members: Member[];
  currentUserId: string;
}

const VIEW_SCOPES: Array<{ value: PermissionScope; label: string }> = [
  { value: 'public', label: 'সর্বজনীন (পাবলিক)' },
  { value: 'all_members', label: 'সকল নিবন্ধিত সদস্য' },
  { value: 'verified_only', label: 'শুধুমাত্র যাচাইকৃত সদস্য' },
  { value: 'selected_groups', label: 'নির্বাচিত কমিউনিটি গ্রুপ' },
  { value: 'selected_members', label: 'নির্বাচিত সদস্যবৃন্দ' },
];

const INTERACTION_SCOPES: Array<{ value: PermissionScope; label: string }> = [
  { value: 'all_members', label: 'সকল নিবন্ধিত সদস্য' },
  { value: 'verified_only', label: 'শুধুমাত্র যাচাইকৃত সদস্য' },
  { value: 'selected_groups', label: 'নির্বাচিত কমিউনিটি গ্রুপ' },
  { value: 'selected_members', label: 'নির্বাচিত সদস্যবৃন্দ' },
  { value: 'author_only', label: 'শুধুমাত্র লেখক' },
  { value: 'none', label: 'বন্ধ (কেউ নয়)' },
];

export const PermissionConfigurator: React.FC<PermissionConfiguratorProps> = ({
  permissions,
  onChange,
  groups,
  members,
  currentUserId,
}) => {
  const otherMembers = members.filter((m) => m.id !== currentUserId && m.status === 'approved');

  const toggleId = (list: string[] = [], id: string) =>
    list.includes(id) ? list.filter((item) => item !== id) : [...list, id];

  const renderScopeSelector = (
    title: string,
    scopeKey: 'viewScope' | 'commentScope' | 'solutionScope' | 'discussionScope',
    groupKey: 'viewGroupIds' | 'commentGroupIds' | 'solutionGroupIds' | 'discussionGroupIds',
    memberKey: 'viewMemberIds' | 'commentMemberIds' | 'solutionMemberIds' | 'discussionMemberIds',
    options: Array<{ value: PermissionScope; label: string }>,
  ) => {
    const scopeValue = permissions[scopeKey];
    const selectedGroups = permissions[groupKey] || [];
    const selectedMembers = permissions[memberKey] || [];

    return (
      <div className="p-3.5 rounded-xl bg-[#f7f9fb] border border-slate-200 space-y-2.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <label className="text-xs font-bold text-[#0f172a]">{title}</label>
          <select
            value={scopeValue}
            onChange={(e) =>
              onChange({
                ...permissions,
                [scopeKey]: e.target.value as PermissionScope,
              })
            }
            className="h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs font-medium text-[#0f172a] focus:outline-none focus:ring-2 focus:ring-[#0d9488]/30 focus:border-[#0d9488]"
          >
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {scopeValue === 'selected_groups' && (
          <div className="pt-2 border-t border-slate-200/70">
            <p className="text-[11px] font-semibold text-slate-600 mb-1.5">গ্রুপ নির্বাচন করুন:</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {groups.map((grp) => (
                <label
                  key={grp.id}
                  className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer py-1"
                >
                  <input
                    type="checkbox"
                    checked={selectedGroups.includes(grp.id)}
                    onChange={() =>
                      onChange({
                        ...permissions,
                        [groupKey]: toggleId(selectedGroups, grp.id),
                      })
                    }
                    className="rounded border-slate-300 text-[#0d9488]"
                  />
                  <span className="truncate">{grp.name}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {scopeValue === 'selected_members' && (
          <div className="pt-2 border-t border-slate-200/70">
            <p className="text-[11px] font-semibold text-slate-600 mb-1.5">সদস্য নির্বাচন করুন:</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {otherMembers.map((mem) => (
                <label
                  key={mem.id}
                  className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer py-1"
                >
                  <input
                    type="checkbox"
                    checked={selectedMembers.includes(mem.id)}
                    onChange={() =>
                      onChange({
                        ...permissions,
                        [memberKey]: toggleId(selectedMembers, mem.id),
                      })
                    }
                    className="rounded border-slate-300 text-[#0d9488]"
                  />
                  <span className="truncate">
                    {mem.name} ({mem.profession})
                  </span>
                </label>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Lock className="w-4 h-4 text-[#0d9488]" />
        <div>
          <h3 className="text-sm font-bold text-[#0f172a]">স্বতন্ত্র গোপনীয়তা ও অংশগ্রহণ অনুমতি</h3>
          <p className="text-xs text-slate-500">
            যারা পোস্টটি দেখতে পারবেন তাদের সবার মন্তব্য বা সমাধান প্রস্তাব করার অনুমতি স্বয়ংক্রিয়ভাবে থাকবে না—প্রতিটি অনুমতি আলাদাভাবে নির্ধারণ করুন।
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2.5">
        {renderScopeSelector('১. কে পোস্টটি দেখতে পারবেন', 'viewScope', 'viewGroupIds', 'viewMemberIds', VIEW_SCOPES)}
        {renderScopeSelector('২. কে মন্তব্য করতে পারবেন', 'commentScope', 'commentGroupIds', 'commentMemberIds', INTERACTION_SCOPES)}
        {renderScopeSelector('৩. কে সমাধান প্রস্তাব করতে পারবেন', 'solutionScope', 'solutionGroupIds', 'solutionMemberIds', INTERACTION_SCOPES)}
        {renderScopeSelector('৪. কে আলোচনায় অংশ নিতে পারবেন', 'discussionScope', 'discussionGroupIds', 'discussionMemberIds', INTERACTION_SCOPES)}
      </div>
    </div>
  );
};
