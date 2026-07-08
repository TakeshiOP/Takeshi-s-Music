import type { LucideIcon } from 'lucide-react';

interface Props {
  icon: LucideIcon;
  size?: number;
  /** lucide icons accept fill="currentColor" or "none" */
  fill?: 'currentColor' | 'none' | string;
  className?: string;
}

export function Icon({ icon: IconCmp, size = 18, fill, className }: Props) {
  return <IconCmp size={size} fill={fill} className={className} />;
}