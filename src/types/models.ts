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
  latitude?: number;
  longitude?: number;
  /** Workspaces linked to this property (host list). */
  spaceCount?: number;
};

export type PropertyDraft = {
  name: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  latitude: string;
  longitude: string;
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
  latitude?: number;
  longitude?: number;
  /** Present when search ran with user GPS (meters). */
  distanceMeters?: number;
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
  /** When true, prefer GPS nearby sort/filter. */
  nearMe?: boolean;
  userLatitude?: number;
  userLongitude?: number;
  /** Search radius in km when nearMe is on. */
  radiusKm?: number;
};

export type PaymentStatus = 'unpaid' | 'paid' | 'refunded';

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
  paymentStatus?: PaymentStatus;
  paymentProvider?: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  paidAt?: string;
  createdAt: string;
};

export type PaymentSummary = {
  basePrice: number;
  serviceFee: number;
  totalPrice: number;
  currency: string;
};

export type Review = {
  id: string;
  spaceId: string;
  bookingId: string;
  bookerId: string;
  bookerName: string;
  rating: number;
  comment: string;
  createdAt: string;
};

export type Conversation = {
  id: string;
  participantIds: string[];
  bookingId?: string;
  spaceId?: string;
  spaceName?: string;
  lastMessage: string;
  lastMessageAt: string;
  lastSenderId?: string;
  unreadCount: number;
  peerName: string;
  peerAvatarUrl?: string;
  createdAt: string;
};

export type ChatMessage = {
  id: string;
  conversationId: string;
  senderId: string;
  body: string;
  createdAt: string;
};

export type AppNotification = {
  id: string;
  type: 'message' | 'booking' | 'system';
  title: string;
  body: string;
  data: Record<string, unknown>;
  read: boolean;
  createdAt: string;
};

export type NotificationPrefs = {
  messages: boolean;
  bookings: boolean;
};

export type SpaceDraft = {
  name: string;
  /** Optional link to a host Property building / site. */
  propertyId: string;
  category: SpaceCategory;
  description: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  /** Text while editing so inputs can be cleared; parse on submit. */
  latitude: string;
  longitude: string;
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
