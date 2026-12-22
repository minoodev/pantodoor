import {
  BookOpen,
  Briefcase,
  Car,
  Clapperboard,
  Cpu,
  Dumbbell,
  Flame,
  Landmark,
  Leaf,
  MapPin,
  Music,
  PawPrint,
  Quote,
  Shirt,
  Sparkles,
  UserCheck,
  Utensils,
  Wrench,
} from 'lucide-react';
import type {CategoryId} from '../types';

interface CategoryIconProps {
  id: CategoryId;
  className?: string;
}

export function CategoryIcon({id, className = 'w-5 h-5'}: CategoryIconProps) {
  switch (id) {
    case 'general':
      return <BookOpen className={className} />;
    case 'objects':
      return <Wrench className={className} />;
    case 'foods':
      return <Utensils className={className} />;
    case 'animals':
      return <PawPrint className={className} />;
    case 'jobs':
      return <Briefcase className={className} />;
    case 'places':
      return <MapPin className={className} />;
    case 'movies':
      return <Clapperboard className={className} />;
    case 'celebrities':
      return <UserCheck className={className} />;
    case 'sports':
      return <Dumbbell className={className} />;
    case 'proverbs':
      return <Quote className={className} />;
    case 'nature':
      return <Leaf className={className} />;
    case 'tech':
      return <Cpu className={className} />;
    case 'verbs':
      return <Flame className={className} />;
    case 'music':
      return <Music className={className} />;
    case 'fashion':
      return <Shirt className={className} />;
    case 'vehicles':
      return <Car className={className} />;
    case 'history':
      return <Landmark className={className} />;
    case 'combo':
      return <Sparkles className={className} />;
    default:
      return <BookOpen className={className} />;
  }
}

export const CATEGORY_ICON_GRADIENTS: Record<CategoryId, {from: string; mid: string; to: string; ring: string}> = {
  general: {from: '#60A5FA', mid: '#2563EB', to: '#1E3A8A', ring: '#BFDBFE'},
  objects: {from: '#FBBF24', mid: '#D97706', to: '#78350F', ring: '#FDE68A'},
  foods: {from: '#FB7185', mid: '#E11D48', to: '#881337', ring: '#FECDD3'},
  animals: {from: '#A3E635', mid: '#65A30D', to: '#365314', ring: '#ECFCCB'},
  jobs: {from: '#38BDF8', mid: '#0284C7', to: '#0C4A6E', ring: '#BAE6FD'},
  places: {from: '#F472B6', mid: '#DB2777', to: '#831843', ring: '#FBCFE8'},
  movies: {from: '#C084FC', mid: '#7C3AED', to: '#3B0764', ring: '#E9D5FF'},
  celebrities: {from: '#FDE047', mid: '#EA580C', to: '#7C2D12', ring: '#FEF08A'},
  sports: {from: '#4ADE80', mid: '#16A34A', to: '#14532D', ring: '#BBF7D0'},
  proverbs: {from: '#FBBF24', mid: '#B45309', to: '#451A03', ring: '#FDE68A'},
  nature: {from: '#34D399', mid: '#059669', to: '#064E3B', ring: '#A7F3D0'},
  tech: {from: '#22D3EE', mid: '#0891B2', to: '#164E63', ring: '#A5F3FC'},
  verbs: {from: '#FB923C', mid: '#EA580C', to: '#7C2D12', ring: '#FED7AA'},
  music: {from: '#E879F9', mid: '#A21CAF', to: '#4A044E', ring: '#F5D0FE'},
  fashion: {from: '#F472B6', mid: '#BE185D', to: '#500724', ring: '#FBCFE8'},
  vehicles: {from: '#38BDF8', mid: '#1D4ED8', to: '#172554', ring: '#BAE6FD'},
  history: {from: '#FCD34D', mid: '#A16207', to: '#422006', ring: '#FEF3C7'},
  combo: {from: '#FFE047', mid: '#9333EA', to: '#3B0764', ring: '#FFF5B8'},
};

interface GlossyCategoryBadgeProps {
  id: CategoryId;
  size?: 'sm' | 'md' | 'lg';
  active?: boolean;
}

export function GlossyCategoryBadge({id, size = 'md', active = true}: GlossyCategoryBadgeProps) {
  const g = CATEGORY_ICON_GRADIENTS[id] ?? CATEGORY_ICON_GRADIENTS.general;
  const dims =
    size === 'lg'
      ? 'w-14 h-14 rounded-2xl'
      : size === 'sm'
      ? 'w-9 h-9 rounded-xl'
      : 'w-12 h-12 rounded-2xl';
  const iconCls = size === 'lg' ? 'w-7 h-7' : size === 'sm' ? 'w-4 h-4' : 'w-6 h-6';

  return (
    <span
      className={`relative inline-flex items-center justify-center shrink-0 overflow-hidden transition-all ${dims} ${
        active ? 'opacity-100' : 'opacity-55 grayscale-[45%]'
      }`}
      style={{
        background: `radial-gradient(circle at 30% 22%, ${g.from} 0%, ${g.mid} 55%, ${g.to} 100%)`,
        border: `2px solid ${active ? g.ring : 'rgba(148,163,184,0.45)'}`,
        boxShadow: active
          ? `inset 0 2px 3px rgba(255,255,255,0.55), 0 6px 14px rgba(0,0,0,0.45), 0 0 14px ${g.mid}66`
          : 'inset 0 1px 2px rgba(255,255,255,0.2)',
      }}
    >
      {/* Top glossy glass specular reflection */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-1 h-[46%] rounded-b-full bg-gradient-to-b from-white/55 to-transparent"
      />
      <CategoryIcon id={id} className={`relative z-10 text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.55)] ${iconCls}`} />
    </span>
  );
}
