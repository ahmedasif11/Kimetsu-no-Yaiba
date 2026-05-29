'use client';

import { resolveImageSrc } from '@/lib/constants/assets';

type SafeAvatarProps = {
  src?: string | null;
  alt: string;
  className?: string;
};

export default function SafeAvatar({ src, alt, className }: SafeAvatarProps) {
  return <img alt={alt} className={className} src={resolveImageSrc(src)} />;
}
