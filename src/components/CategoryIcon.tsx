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
import {useState} from 'react';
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
  animals: {from: '#4ADE80', mid: '#16A34A', to: '#14532D', ring: '#BBF7D0'},
  jobs: {from: '#38BDF8', mid: '#0284C7', to: '#0C4A6E', ring: '#BAE6FD'},
  places: {from: '#C084FC', mid: '#7C3AED', to: '#3B0764', ring: '#E9D5FF'},
  movies: {from: '#A855F7', mid: '#6D28D9', to: '#2E1065', ring: '#E9D5FF'},
  celebrities: {from: '#F43F5E', mid: '#BE123C', to: '#4C0519', ring: '#FECDD3'},
  sports: {from: '#3B82F6', mid: '#1D4ED8', to: '#172554', ring: '#BFDBFE'},
  proverbs: {from: '#F59E0B', mid: '#B45309', to: '#451A03', ring: '#FDE68A'},
  nature: {from: '#4ADE80', mid: '#15803D', to: '#052E16', ring: '#BBF7D0'},
  tech: {from: '#22D3EE', mid: '#0891B2', to: '#164E63', ring: '#A5F3FC'},
  verbs: {from: '#FB923C', mid: '#C2410C', to: '#431407', ring: '#FED7AA'},
  music: {from: '#E879F9', mid: '#A21CAF', to: '#4A044E', ring: '#F5D0FE'},
  fashion: {from: '#5EEAD4', mid: '#0F766E', to: '#042F2E', ring: '#99F6E4'},
  vehicles: {from: '#FACC15', mid: '#CA8A04', to: '#422006', ring: '#FEF08A'},
  history: {from: '#D97706', mid: '#92400E', to: '#451A03', ring: '#FDE68A'},
  combo: {from: '#F472B6', mid: '#9333EA', to: '#3B0764', ring: '#FDE68A'},
};

interface GlossyCategoryBadgeProps {
  id: CategoryId;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  active?: boolean;
}

/**
 * Renders the exact cropped 2.5D winged gemstone category shield from the
 * user's reference sheet (/assets/categories/<id>.png) with graceful fallback.
 */
export function GlossyCategoryBadge({id, size = 'md', active = true}: GlossyCategoryBadgeProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const g = CATEGORY_ICON_GRADIENTS[id] ?? CATEGORY_ICON_GRADIENTS.general;
  const dims =
    size === 'xl'
      ? 'w-20 h-20'
      : size === 'lg'
      ? 'w-16 h-16'
      : size === 'sm'
      ? 'w-10 h-10'
      : 'w-14 h-14';
  const iconCls = size === 'xl' ? 'w-9 h-9' : size === 'lg' ? 'w-7 h-7' : size === 'sm' ? 'w-4 h-4' : 'w-6 h-6';

  if (!imgFailed) {
    return (
      <span
        className={`relative inline-flex items-center justify-center shrink-0 transition-all ${dims} ${
          active ? 'opacity-100 drop-shadow-[0_6px_12px_rgba(0,0,0,0.55)]' : 'opacity-55 grayscale-[40%]'
        }`}
      >
        <img
          src={`/assets/categories/${id}.png`}
          alt={id}
          onError={() => setImgFailed(true)}
          className="w-full h-full object-contain select-none pointer-events-none"
          draggable={false}
          referrerPolicy="no-referrer"
        />
      </span>
    );
  }

  return (
    <span
      className={`relative inline-flex items-center justify-center shrink-0 overflow-hidden transition-all rounded-2xl ${dims} ${
        active ? 'opacity-100' : 'opacity-55 grayscale-[45%]'
      }`}
      style={{
        background: `radial-gradient(circle at 30% 22%, ${g.from} 0%, ${g.mid} 55%, ${g.to} 100%)`,
        border: `2px solid ${active ? g.ring : 'rgba(148,163,184,0.45)'}`,
      }}
    >
      <CategoryIcon id={id} className={`relative z-10 text-white ${iconCls}`} />
    </span>
  );
}
