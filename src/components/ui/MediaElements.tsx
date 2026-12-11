import React, { useState } from 'react';
import { ImageOff } from 'lucide-react';

interface AvatarProps {
  src?: string;
  name: string;
  initials: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_MAP = {
  xs: 'w-7 h-7 text-[11px]',
  sm: 'w-9 h-9 text-xs',
  md: 'w-11 h-11 text-sm',
  lg: 'w-16 h-16 text-lg',
  xl: 'w-24 h-24 text-2xl',
};

export const Avatar: React.FC<AvatarProps> = ({
  src,
  name,
  initials,
  size = 'md',
  className = '',
}) => {
  const [failed, setFailed] = useState(false);

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${SIZE_MAP[size]} rounded-full object-cover border border-slate-200 bg-[#f2f4f6] shrink-0 ${className}`}
      />
    );
  }

  return (
    <div
      aria-label={name}
      className={`${SIZE_MAP[size]} rounded-full bg-[#0f172a] text-white font-semibold flex items-center justify-center border border-slate-200 shrink-0 select-none ${className}`}
    >
      {initials}
    </div>
  );
};

interface MediaImageProps {
  src: string;
  alt: string;
  caption?: string;
  aspectClass?: string;
  className?: string;
}

export const MediaImage: React.FC<MediaImageProps> = ({
  src,
  alt,
  caption,
  aspectClass = 'aspect-video',
  className = '',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`${aspectClass} w-full rounded-xl bg-gradient-to-br from-[#0f172a] via-slate-800 to-[#0d9488] flex flex-col items-center justify-center p-6 text-center text-white border border-slate-200 ${className}`}
      >
        <ImageOff className="w-7 h-7 text-white/75 mb-2" />
        <p className="text-sm font-medium text-white/95 max-w-md">{alt}</p>
      </div>
    );
  }

  return (
    <figure className={`overflow-hidden rounded-xl border border-slate-200 bg-[#f2f4f6] ${className}`}>
      <div className={`${aspectClass} w-full overflow-hidden`}>
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.015]"
        />
      </div>
      {caption && (
        <figcaption className="px-4 py-2.5 text-xs text-slate-600 bg-[#f7f9fb] border-t border-slate-200">
          {caption}
        </figcaption>
      )}
    </figure>
  );
};

export const BrandMark: React.FC<{ size?: number }> = ({ size = 28 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className="shrink-0"
  >
    <rect width="32" height="32" rx="8" fill="#0f172a" />
    <circle cx="15" cy="16" r="7.5" fill="#0d9488" />
    <circle cx="17" cy="16" r="4" fill="#f7f9fb" />
  </svg>
);
