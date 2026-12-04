export type UserRole = 'booker' | 'host';

export type PricingType = 'hourly' | 'daily';

export type ListingStatus = 'draft' | 'published' | 'inactive';

export type BookingStatus =
  | 'pending'
  | 'confirmed'
  | 'completed'
  | 'cancelled'
  | 'rejected';

export type SpaceCategory =
  | 'meeting'
  | 'office'
  | 'event'
  | 'coworking'
  | 'studio'
  | 'training';

export type AmenityId =
  | 'wifi'
  | 'projector'
  | 'whiteboard'
  | 'ac'
  | 'parking'
  | 'kitchen'
  | 'tv'
  | 'conference';

export type User = {
  id: string;
  name: string;
  email: string;
  phone: string;
  /** Currently active account mode (Host or User). */
  role: UserRole;
  /** Roles this user may switch into. */
  roles?: UserRole[];
  avatarUrl?: string;
  businessName?: string;
};

export type Property = {
  id: string;
  hostId: string;
  name: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  latitude: number;
  longitude: number;
};

/** Per-weekday open hours (0=Sun … 6=Sat). */
export type DaySchedule = {
  day: number;
  open: boolean;
  openTime: string;
  closeTime: string;
};

export type Space = {
  id: string;
  propertyId: string;
  hostId: string;
  name: string;
  category: SpaceCategory;
  description: string;
  capacity: number;
  pricingType: PricingType;
  price: number;
  minimumDurationHours?: number;
  amenities: AmenityId[];
  photos: string[];
  rules: string;
  status: ListingStatus;
  rating: number;
  reviewCount: number;
  city: string;
  address: string;
  state?: string;
  country?: string;
  postalCode?: string;
  availableDays: number[]; // 0=Sun ... 6=Sat (derived from weeklyHours)
  openTime: string; // HH:mm fallback / first open day
  closeTime: string;
  /** Per-day hours; when present, preferred over global open/close. */
  weeklyHours?: DaySchedule[];
  /** YYYY-MM-DD dates that cannot be booked. */
  blockedDates?: string[];
};

export type SearchFilters = {
  location: string;
  category?: SpaceCategory | 'all';
  date: string; // YYYY-MM-DD
  startTime: string;
  endTime: string;
  /** Kept as text while typing so the field can be cleared. */
  capacity: string;
  minPrice?: number;
  maxPrice?: number;
  amenities: AmenityId[];
  minRating?: number;
};

export type Booking = {
  id: string;
  spaceId: string;
  bookerId: string;
  bookerName: string;
  bookerEmail: string;
  date: string;
  startTime: string;
  endTime: string;
  durationHours: number;
  basePrice: number;
  serviceFee: number;
  totalPrice: number;
  status: BookingStatus;
  notes?: string;
  createdAt: string;
};

export type PaymentSummary = {
  basePrice: number;
  serviceFee: number;
  totalPrice: number;
  currency: string;
};

export type SpaceDraft = {
  name: string;
  category: SpaceCategory;
  description: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  /** Text while editing so inputs can be cleared; parse on submit. */
  capacity: string;
  pricingType: PricingType;
  price: string;
  minimumDurationHours: string;
  amenities: AmenityId[];
  photos: string[];
  rules: string;
  availableDays: number[];
  openTime: string;
  closeTime: string;
  weeklyHours: DaySchedule[];
  blockedDates: string[];
  status: ListingStatus;
};
