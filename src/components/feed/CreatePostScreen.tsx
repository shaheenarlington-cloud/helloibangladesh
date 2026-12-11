import React, { useState } from 'react';
import { ArrowLeft, Globe, ImagePlus, MapPin, ShieldCheck, X } from 'lucide-react';
import { REGIONS } from '../../data/mockData';
import { AudienceType, Member, PostCategory } from '../../types';
import { Avatar } from '../ui/MediaElements';

interface CreatePostScreenProps {
  currentUser: Member;
  onCancel: () => void;
  onPublish: (newPost: {
    title: string;
    content: string;
    category: PostCategory;
    audience: AudienceType;
    regionTag: string;
    image?: string;
    imageCaption?: string;
  }) => void;
}

const CATEGORIES: PostCategory[] = [
  'নগর উন্নয়ন',
  'প্রযুক্তি ও কর্মসংস্থান',
  'জনস্বাস্থ্য',
  'শিক্ষা ও গবেষণা',
  'পরিবেশ ও কৃষি',
];

export const CreatePostScreen: React.FC<CreatePostScreenProps> = ({
  currentUser,
  onCancel,
  onPublish,
}) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<PostCategory>('নগর উন্নয়ন');
  const [audience, setAudience] = useState<AudienceType>('all');
  const [regionTag, setRegionTag] = useState(currentUser.region || 'ঢাকা');
  const [imagePreview, setImagePreview] = useState<string | undefined>(undefined);
  const [imageCaption, setImageCaption] = useState('');
  const [error, setError] = useState('');

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImagePreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      setError('অনুগ্রহ করে পোস্টের শিরোনাম এবং মূল বক্তব্য লিখুন।');
      return;
    }
    setError('');
    onPublish({
      title: title.trim(),
      content: content.trim(),
      category,
      audience,
      regionTag,
      image: imagePreview,
      imageCaption: imageCaption.trim() || undefined,
    });
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      <button
        type="button"
        onClick={onCancel}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0f172a] mb-5 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        ফিডে ফিরে যান
      </button>

      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-8">
        <div className="flex items-center gap-3 pb-5 border-b border-slate-100">
          <Avatar src={currentUser.avatar} name={currentUser.name} initials={currentUser.initials} size="md" />
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-[#0f172a]">নতুন পোস্ট লিখুন</h1>
            <p className="text-xs sm:text-sm text-slate-500">
              {currentUser.name} · {currentUser.profession}
            </p>
          </div>
        </div>

        {error && (
          <div className="mt-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          {/* Audience Selector */}
          <div>
            <span className="block text-sm font-semibold text-[#0f172a] mb-2">কারা দেখতে পাবেন (শ্রোতা নির্বাচন)</span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => setAudience('all')}
                className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                  audience === 'all'
                    ? 'border-[#0d9488] bg-teal-50/50 text-[#0f172a]'
                    : 'border-slate-200 bg-[#f7f9fb] text-slate-700 hover:bg-[#f2f4f6]'
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-bold">
                  <Globe className={`w-4 h-4 ${audience === 'all' ? 'text-[#0d9488]' : 'text-slate-500'}`} />
                  সকল সদস্যের জন্য
                </div>
                <p className="text-[11px] text-slate-500 mt-1">প্ল্যাটফর্মের সকল নাগরিক</p>
              </button>

              <button
                type="button"
                onClick={() => setAudience('professionals')}
                className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                  audience === 'professionals'
                    ? 'border-[#0d9488] bg-teal-50/50 text-[#0f172a]'
                    : 'border-slate-200 bg-[#f7f9fb] text-slate-700 hover:bg-[#f2f4f6]'
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-bold">
                  <ShieldCheck
                    className={`w-4 h-4 ${audience === 'professionals' ? 'text-[#0d9488]' : 'text-slate-500'}`}
                  />
                  যাচাইকৃত পেশাজীবী
                </div>
                <p className="text-[11px] text-slate-500 mt-1">পেশাদার ও গবেষক ফোরাম</p>
              </button>

              <button
                type="button"
                onClick={() => setAudience('regional')}
                className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                  audience === 'regional'
                    ? 'border-[#0d9488] bg-teal-50/50 text-[#0f172a]'
                    : 'border-slate-200 bg-[#f7f9fb] text-slate-700 hover:bg-[#f2f4f6]'
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-bold">
                  <MapPin className={`w-4 h-4 ${audience === 'regional' ? 'text-[#0d9488]' : 'text-slate-500'}`} />
                  আঞ্চলিক ফোরাম
                </div>
                <p className="text-[11px] text-slate-500 mt-1">নির্দিষ্ট জেলা ও অঞ্চল</p>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="post-category" className="block text-sm font-semibold text-[#0f172a] mb-1.5">
                বিষয়বস্তু
              </label>
              <select
                id="post-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as PostCategory)}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm focus:outline-none focus:ring-2 focus:ring-[#0d9488]/30 focus:border-[#0d9488] focus:bg-white"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="post-region" className="block text-sm font-semibold text-[#0f172a] mb-1.5">
                সংশ্লিষ্ট অঞ্চল
              </label>
              <select
                id="post-region"
                value={regionTag}
                onChange={(e) => setRegionTag(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm focus:outline-none focus:ring-2 focus:ring-[#0d9488]/30 focus:border-[#0d9488] focus:bg-white"
              >
                <option value="সারা বাংলাদেশ">সারা বাংলাদেশ</option>
                {REGIONS.filter((r) => r !== 'সকল অঞ্চল').map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="post-title" className="block text-sm font-semibold text-[#0f172a] mb-1.5">
              শিরোনাম
            </label>
            <input
              id="post-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="আপনার প্রস্তাবনা বা আলোচনার স্পষ্ট শিরোনাম দিন..."
              className="w-full h-11 px-4 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#0d9488]/30 focus:border-[#0d9488] focus:bg-white"
            />
          </div>

          <div>
            <label htmlFor="post-body" className="block text-sm font-semibold text-[#0f172a] mb-1.5">
              বিস্তারিত বক্তব্য
            </label>
            <textarea
              id="post-body"
              rows={6}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="তথ্য, অভিজ্ঞতা ও গঠনমূলক সমাধানের প্রস্তাবনা এখানে লিখুন..."
              className="w-full p-4 rounded-xl border border-slate-200 bg-[#f7f9fb] text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#0d9488]/30 focus:border-[#0d9488] focus:bg-white"
            />
          </div>

          {/* Media Upload Area */}
          <div>
            <span className="block text-sm font-semibold text-[#0f172a] mb-2">ছবি বা তথ্যচিত্র সংযুক্তি (ঐচ্ছিক)</span>
            {imagePreview ? (
              <div className="space-y-3">
                <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-[#f2f4f6]">
                  <img
                    src={imagePreview}
                    alt="সংযুক্ত ছবির প্রিভিউ"
                    className="w-full max-h-72 object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setImagePreview(undefined);
                      setImageCaption('');
                    }}
                    aria-label="ছবি সরান"
                    className="absolute top-3 right-3 w-9 h-9 rounded-full bg-[#0f172a]/80 text-white flex items-center justify-center hover:bg-[#0f172a] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <input
                  type="text"
                  value={imageCaption}
                  onChange={(e) => setImageCaption(e.target.value)}
                  placeholder="ছবির সংক্ষিপ্ত ক্যাপশন লিখুন (ঐচ্ছিক)"
                  className="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-[#f7f9fb] text-xs focus:outline-none focus:ring-2 focus:ring-[#0d9488]/30 focus:border-[#0d9488]"
                />
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center p-6 rounded-xl border border-dashed border-slate-300 bg-[#f7f9fb] hover:bg-[#f2f4f6] transition-colors cursor-pointer text-center">
                <ImagePlus className="w-7 h-7 text-[#0d9488] mb-2" />
                <span className="text-sm font-semibold text-[#0f172a]">ছবি আপলোড করতে ক্লিক করুন</span>
                <span className="text-xs text-slate-500 mt-1">JPG, PNG বা WebP ফরম্যাট সমর্থিত</span>
                <input type="file" accept="image/*" onChange={handleImageSelect} className="sr-only" />
              </label>
            )}
          </div>

          <div className="pt-4 border-t border-slate-100 flex flex-col-reverse sm:flex-row items-center justify-end gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="w-full sm:w-auto h-11 px-5 rounded-xl border border-slate-200 bg-white hover:bg-[#f2f4f6] text-sm font-semibold text-slate-700 transition-colors cursor-pointer"
            >
              বাতিল করুন
            </button>
            <button
              type="submit"
              className="w-full sm:w-auto h-11 px-6 rounded-xl bg-[#0d9488] hover:bg-[#0f766e] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              পোস্ট প্রকাশ করুন
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
