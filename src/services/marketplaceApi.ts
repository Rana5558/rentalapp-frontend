import { apiRequest, setAuthToken } from '@/src/services/apiClient';
import type {
  Booking,
  BookingStatus,
  SearchFilters,
  Space,
  SpaceDraft,
  User,
  UserRole,
} from '@/src/types/models';
import { spaceDraftToApiNumbers } from '@/src/utils/numberInputs';

type AuthResult = { user: User & { favoriteSpaceIds?: string[] }; accessToken: string };

export const marketplaceApi = {
  async register(input: {
    name: string;
    email: string;
    phone?: string;
    password: string;
    role: UserRole;
    businessName?: string;
  }): Promise<AuthResult> {
    const res = await apiRequest<AuthResult>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(input),
      auth: false,
    });
    await setAuthToken(res.data.accessToken);
    return res.data;
  },

  async login(email: string, password: string): Promise<AuthResult> {
    const res = await apiRequest<AuthResult>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
      auth: false,
    });
    await setAuthToken(res.data.accessToken);
    return res.data;
  },

  async me(): Promise<User & { favoriteSpaceIds?: string[] }> {
    const res = await apiRequest<{ user: User & { favoriteSpaceIds?: string[] } }>(
      '/auth/me',
    );
    return res.data.user;
  },

  async switchRole(role: UserRole): Promise<AuthResult> {
    const res = await apiRequest<AuthResult>('/auth/switch-role', {
      method: 'POST',
      body: JSON.stringify({ role }),
    });
    await setAuthToken(res.data.accessToken);
    return res.data;
  },

  async updateProfile(patch: Partial<User>): Promise<User> {
    const res = await apiRequest<{ user: User }>('/users/me', {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
    return res.data.user;
  },

  async listPublishedSpaces(filters?: Partial<SearchFilters>): Promise<Space[]> {
    const params = new URLSearchParams();
    if (filters?.location) params.set('location', filters.location);
    if (filters?.category) params.set('category', filters.category);
    if (filters?.capacity) params.set('capacity', String(filters.capacity));
    if (filters?.minPrice != null) params.set('minPrice', String(filters.minPrice));
    if (filters?.maxPrice != null) params.set('maxPrice', String(filters.maxPrice));
    if (filters?.minRating != null) params.set('minRating', String(filters.minRating));
    if (filters?.amenities?.length) {
      params.set('amenities', filters.amenities.join(','));
    }
    if (filters?.startTime) params.set('startTime', filters.startTime);
    if (filters?.endTime) params.set('endTime', filters.endTime);
    params.set('status', 'published');

    const qs = params.toString();
    const res = await apiRequest<{ spaces: Space[] }>(
      `/spaces${qs ? `?${qs}` : ''}`,
      { auth: false },
    );
    return res.data.spaces;
  },

  async listHostSpaces(): Promise<Space[]> {
    const res = await apiRequest<{ spaces: Space[] }>('/spaces/mine');
    return res.data.spaces;
  },

  async getSpace(id: string): Promise<Space> {
    const res = await apiRequest<{ space: Space }>(`/spaces/${id}`, {
      auth: false,
    });
    return res.data.space;
  },

  async createSpace(draft: SpaceDraft): Promise<Space> {
    const res = await apiRequest<{ space: Space }>('/spaces', {
      method: 'POST',
      body: JSON.stringify({
        ...draft,
        ...spaceDraftToApiNumbers(draft),
      }),
    });
    return res.data.space;
  },

  async updateSpace(id: string, draft: SpaceDraft): Promise<Space> {
    const res = await apiRequest<{ space: Space }>(`/spaces/${id}`, {
      method: 'PUT',
      body: JSON.stringify({
        ...draft,
        ...spaceDraftToApiNumbers(draft),
      }),
    });
    return res.data.space;
  },

  async listMyBookings(): Promise<Booking[]> {
    const res = await apiRequest<{ bookings: Booking[] }>('/bookings/mine');
    return res.data.bookings;
  },

  async createBooking(input: {
    spaceId: string;
    date: string;
    startTime: string;
    endTime: string;
    notes?: string;
  }): Promise<Booking> {
    const res = await apiRequest<{ booking: Booking }>('/bookings', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    return res.data.booking;
  },

  async updateBookingStatus(id: string, status: BookingStatus): Promise<Booking> {
    const res = await apiRequest<{ booking: Booking }>(`/bookings/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    return res.data.booking;
  },

  async getFavorites(): Promise<string[]> {
    const res = await apiRequest<{ favoriteSpaceIds: string[] }>(
      '/users/me/favorites',
    );
    return res.data.favoriteSpaceIds;
  },

  async toggleFavorite(spaceId: string): Promise<string[]> {
    const res = await apiRequest<{ favoriteSpaceIds: string[] }>(
      `/users/me/favorites/${spaceId}`,
      { method: 'POST' },
    );
    return res.data.favoriteSpaceIds;
  },
};
