import type { AmenityId, SpaceCategory } from '@/src/types/models';

export const AMENITY_OPTIONS: { id: AmenityId; label: string; icon: string }[] = [
  { id: 'wifi', label: 'Wi-Fi', icon: 'wifi' },
  { id: 'projector', label: 'Projector', icon: 'videocam-outline' },
  { id: 'whiteboard', label: 'Whiteboard', icon: 'easel-outline' },
  { id: 'ac', label: 'Air conditioning', icon: 'snow-outline' },
  { id: 'parking', label: 'Parking', icon: 'car-outline' },
  { id: 'kitchen', label: 'Kitchen', icon: 'restaurant-outline' },
  { id: 'tv', label: 'TV / Display', icon: 'tv-outline' },
  { id: 'conference', label: 'Conference kit', icon: 'headset-outline' },
];

export const CATEGORY_OPTIONS: {
  id: SpaceCategory | 'all';
  label: string;
  icon: string;
}[] = [
  { id: 'all', label: 'All', icon: 'apps-outline' },
  { id: 'meeting', label: 'Meeting Rooms', icon: 'people-outline' },
  { id: 'office', label: 'Offices', icon: 'briefcase-outline' },
  { id: 'event', label: 'Events', icon: 'sparkles-outline' },
  { id: 'coworking', label: 'Co-working', icon: 'laptop-outline' },
  { id: 'studio', label: 'Studios', icon: 'color-palette-outline' },
  { id: 'training', label: 'Training', icon: 'school-outline' },
];

export function amenityLabel(id: AmenityId): string {
  return AMENITY_OPTIONS.find((a) => a.id === id)?.label ?? id;
}

export function categoryLabel(id: SpaceCategory | 'all'): string {
  return CATEGORY_OPTIONS.find((c) => c.id === id)?.label ?? id;
}
