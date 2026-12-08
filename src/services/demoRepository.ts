import {
  DEMO_BOOKINGS,
  DEMO_PROPERTIES,
  DEMO_SPACES,
  DEMO_USERS,
} from '@/src/data/mockCatalog';
import type {
  Booking,
  BookingStatus,
  SearchFilters,
  Space,
  SpaceDraft,
  User,
  UserRole,
} from '@/src/types/models';
import { calcDurationHours, calcPaymentSummary } from '@/src/utils/pricing';

/**
 * In-memory demo repository.
 * Swap implementations for real API services later without rewriting screens.
 */
let spaces = [...DEMO_SPACES];
let bookings = [...DEMO_BOOKINGS];
let favorites = new Set<string>(['space-1', 'space-3']);

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export const demoRepository = {
  getUsers(): User[] {
    return clone(DEMO_USERS);
  },

  getUserByRole(role: UserRole): User {
    const user = DEMO_USERS.find((u) => u.role === role) ?? DEMO_USERS[0];
    return clone(user);
  },

  getPublishedSpaces(): Space[] {
    return clone(spaces.filter((s) => s.status === 'published'));
  },

  getHostSpaces(hostId: string): Space[] {
    return clone(spaces.filter((s) => s.hostId === hostId));
  },

  getSpaceById(id: string): Space | undefined {
    const space = spaces.find((s) => s.id === id);
    return space ? clone(space) : undefined;
  },

  getProperty(propertyId: string) {
    const property = DEMO_PROPERTIES.find((p) => p.id === propertyId);
    return property ? clone(property) : undefined;
  },

  searchSpaces(filters: SearchFilters): Space[] {
    return this.getPublishedSpaces().filter((space) => {
      const locationOk =
        !filters.location ||
        space.city.toLowerCase().includes(filters.location.toLowerCase()) ||
        space.address.toLowerCase().includes(filters.location.toLowerCase()) ||
        space.name.toLowerCase().includes(filters.location.toLowerCase());

      const categoryOk =
        !filters.category ||
        filters.category === 'all' ||
        space.category === filters.category;

      const capacityOk = space.capacity >= (Number(filters.capacity) || 1);

      const priceOk =
        (filters.minPrice == null || space.price >= filters.minPrice) &&
        (filters.maxPrice == null || space.price <= filters.maxPrice);

      const amenitiesOk = filters.amenities.every((a) =>
        space.amenities.includes(a),
      );

      const ratingOk =
        filters.minRating == null || space.rating >= filters.minRating;

      const duration = calcDurationHours(filters.startTime, filters.endTime);
      const durationOk =
        duration <= 0 ||
        space.minimumDurationHours == null ||
        duration >= space.minimumDurationHours;

      return (
        locationOk &&
        categoryOk &&
        capacityOk &&
        priceOk &&
        amenitiesOk &&
        ratingOk &&
        durationOk
      );
    });
  },

  getFavorites(): string[] {
    return [...favorites];
  },

  toggleFavorite(spaceId: string): string[] {
    if (favorites.has(spaceId)) favorites.delete(spaceId);
    else favorites.add(spaceId);
    return [...favorites];
  },

  getBookingsForBooker(bookerId: string): Booking[] {
    return clone(bookings.filter((b) => b.bookerId === bookerId));
  },

  getBookingsForHost(hostId: string): Booking[] {
    const hostSpaceIds = new Set(
      spaces.filter((s) => s.hostId === hostId).map((s) => s.id),
    );
    return clone(bookings.filter((b) => hostSpaceIds.has(b.spaceId)));
  },

  getBookingById(id: string): Booking | undefined {
    const booking = bookings.find((b) => b.id === id);
    return booking ? clone(booking) : undefined;
  },

  createDemoBooking(input: {
    spaceId: string;
    booker: User;
    date: string;
    startTime: string;
    endTime: string;
    notes?: string;
  }): Booking {
    const space = spaces.find((s) => s.id === input.spaceId);
    if (!space) throw new Error('Space not found');

    const durationHours = calcDurationHours(input.startTime, input.endTime);
    if (durationHours <= 0) throw new Error('Invalid time range');

    const payment = calcPaymentSummary(space, durationHours);
    const booking: Booking = {
      id: `booking-${Date.now()}`,
      spaceId: space.id,
      bookerId: input.booker.id,
      bookerName: input.booker.name,
      bookerEmail: input.booker.email,
      date: input.date,
      startTime: input.startTime,
      endTime: input.endTime,
      durationHours,
      basePrice: payment.basePrice,
      serviceFee: payment.serviceFee,
      totalPrice: payment.totalPrice,
      status: 'pending',
      notes: input.notes,
      createdAt: new Date().toISOString(),
    };
    bookings = [booking, ...bookings];
    return clone(booking);
  },

  updateBookingStatus(id: string, status: BookingStatus): Booking {
    const idx = bookings.findIndex((b) => b.id === id);
    if (idx < 0) throw new Error('Booking not found');
    bookings[idx] = { ...bookings[idx], status };
    return clone(bookings[idx]);
  },

  upsertSpace(host: User, draft: SpaceDraft, spaceId?: string): Space {
    if (spaceId) {
      const idx = spaces.findIndex((s) => s.id === spaceId);
      if (idx < 0) throw new Error('Space not found');
      const existing = spaces[idx];
      spaces[idx] = {
        ...existing,
        propertyId: draft.propertyId || existing.propertyId,
        name: draft.name,
        category: draft.category,
        description: draft.description,
        capacity: Number(draft.capacity),
        pricingType: draft.pricingType,
        price: Number(draft.price),
        minimumDurationHours: Number(draft.minimumDurationHours),
        amenities: draft.amenities,
        photos: draft.photos.length ? draft.photos : existing.photos,
        rules: draft.rules,
        status: draft.status,
        city: draft.city,
        address: draft.address,
        latitude: draft.latitude ? Number(draft.latitude) : undefined,
        longitude: draft.longitude ? Number(draft.longitude) : undefined,
        availableDays: draft.availableDays,
        openTime: draft.openTime,
        closeTime: draft.closeTime,
        weeklyHours: draft.weeklyHours,
        blockedDates: draft.blockedDates,
      };
      return clone(spaces[idx]);
    }

    const created: Space = {
      id: `space-${Date.now()}`,
      propertyId: draft.propertyId || 'prop-1',
      hostId: host.id,
      name: draft.name,
      category: draft.category,
      description: draft.description,
      capacity: Number(draft.capacity),
      pricingType: draft.pricingType,
      price: Number(draft.price),
      minimumDurationHours: Number(draft.minimumDurationHours),
      amenities: draft.amenities,
      photos: draft.photos.length
        ? draft.photos
        : [
            'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200&q=80',
          ],
      rules: draft.rules,
      status: draft.status,
      rating: 0,
      reviewCount: 0,
      city: draft.city,
      address: draft.address,
      latitude: draft.latitude ? Number(draft.latitude) : undefined,
      longitude: draft.longitude ? Number(draft.longitude) : undefined,
      availableDays: draft.availableDays,
      openTime: draft.openTime,
      closeTime: draft.closeTime,
      weeklyHours: draft.weeklyHours,
      blockedDates: draft.blockedDates,
    };
    spaces = [created, ...spaces];
    return clone(created);
  },
};
