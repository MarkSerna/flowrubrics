import React, { useState } from 'react';

interface UserAvatarProps {
  src?: string;
  name: string;
  className?: string;
  fallbackSrc?: string;
}

export const UserAvatar: React.FC<UserAvatarProps> = ({
  src,
  name,
  className = 'w-8 h-8 rounded-full',
  fallbackSrc = 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80'
}) => {
  const [hasError, setHasError] = useState(false);
  const [useFallbackImage, setUseFallbackImage] = useState(false);

  // Extract initials (e.g., "Pámela Santa" -> "PS")
  const getInitials = (fullName: string): string => {
    if (!fullName) return 'U';
    const cleanName = fullName.replace(/\(Administradora\)/gi, '').replace(/\(Coordinadora\)/gi, '').trim();
    const parts = cleanName.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return parts[0] ? parts[0].slice(0, 2).toUpperCase() : 'U';
  };

  const imageToLoad = !useFallbackImage && src ? src : fallbackSrc;

  if (hasError || !imageToLoad) {
    return (
      <div 
        className={`${className} bg-gradient-to-tr from-[#007b99] to-[#004e60] text-white font-bold flex items-center justify-center text-xs shrink-0 select-none shadow-xs ring-2 ring-[#007b99]/30`}
        title={name}
      >
        {getInitials(name)}
      </div>
    );
  }

  return (
    <img
      src={imageToLoad}
      alt={name}
      referrerPolicy="no-referrer"
      crossOrigin="anonymous"
      onError={() => {
        if (!useFallbackImage && fallbackSrc && fallbackSrc !== src) {
          setUseFallbackImage(true);
        } else {
          setHasError(true);
        }
      }}
      className={`${className} object-cover ring-2 ring-[#007b99]/30 shrink-0`}
    />
  );
};
