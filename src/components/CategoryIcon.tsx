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
