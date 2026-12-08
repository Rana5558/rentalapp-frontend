import { apiRequest, setAuthToken } from '@/src/services/apiClient';
import type {
  AppNotification,
  Booking,
  BookingStatus,
  ChatMessage,
  Conversation,
  NotificationPrefs,
  Property,
  PropertyDraft,
  Review,
  SearchFilters,
  Space,
  SpaceDraft,
  User,
  UserRole,
} from '@/src/types/models';
import { spaceDraftToApiNumbers } from '@/src/utils/numberInputs';

function propertyDraftToApi(draft: PropertyDraft) {
  const latitude = draft.latitude?.trim()
    ? Number(draft.latitude)
    : undefined;
  const longitude = draft.longitude?.trim()
    ? Number(draft.longitude)
    : undefined;
  const hasCoords =
    latitude != null &&
    longitude != null &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude);

  return {
    name: draft.name.trim(),
    address: draft.address.trim(),
    city: draft.city.trim(),
    state: draft.state.trim(),
    country: draft.country.trim(),
    postalCode: draft.postalCode.trim(),
    ...(hasCoords ? { latitude, longitude } : {}),
  };
}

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

  async forgotPassword(email: string): Promise<{
    sent: boolean;
    emailDelivery: string;
    devResetCode?: string;
  }> {
    const res = await apiRequest<{
      sent: boolean;
      emailDelivery: string;
      devResetCode?: string;
    }>('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
      auth: false,
    });
    return res.data;
  },

  async resetPassword(input: {
    email: string;
    code: string;
    password: string;
  }): Promise<void> {
    await apiRequest<{ reset: boolean }>('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(input),
      auth: false,
    });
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
    if (
      filters?.nearMe &&
      filters.userLatitude != null &&
      filters.userLongitude != null
    ) {
      params.set('lat', String(filters.userLatitude));
      params.set('lng', String(filters.userLongitude));
      params.set('radiusKm', String(filters.radiusKm ?? 25));
    }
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
    const { latitude: _lat, longitude: _lng, ...rest } = draft;
    const res = await apiRequest<{ space: Space }>('/spaces', {
      method: 'POST',
      body: JSON.stringify({
        ...rest,
        ...spaceDraftToApiNumbers(draft),
      }),
    });
    return res.data.space;
  },

  async updateSpace(id: string, draft: SpaceDraft): Promise<Space> {
    const { latitude: _lat, longitude: _lng, ...rest } = draft;
    const res = await apiRequest<{ space: Space }>(`/spaces/${id}`, {
      method: 'PUT',
      body: JSON.stringify({
        ...rest,
        ...spaceDraftToApiNumbers(draft),
      }),
    });
    return res.data.space;
  },

  async listHostProperties(): Promise<Property[]> {
    const res = await apiRequest<{ properties: Property[] }>('/properties/mine');
    return res.data.properties;
  },

  async getProperty(id: string): Promise<Property> {
    const res = await apiRequest<{ property: Property }>(`/properties/${id}`);
    return res.data.property;
  },

  async createProperty(draft: PropertyDraft): Promise<Property> {
    const res = await apiRequest<{ property: Property }>('/properties', {
      method: 'POST',
      body: JSON.stringify(propertyDraftToApi(draft)),
    });
    return res.data.property;
  },

  async updateProperty(id: string, draft: PropertyDraft): Promise<Property> {
    const res = await apiRequest<{ property: Property }>(`/properties/${id}`, {
      method: 'PUT',
      body: JSON.stringify(propertyDraftToApi(draft)),
    });
    return res.data.property;
  },

  async deleteProperty(id: string): Promise<void> {
    await apiRequest<{ deleted: boolean }>(`/properties/${id}`, {
      method: 'DELETE',
    });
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

  async createRazorpayOrder(input: {
    spaceId: string;
    date: string;
    startTime: string;
    endTime: string;
    notes?: string;
  }): Promise<{
    orderId: string;
    amount: number;
    currency: string;
    keyId: string;
    mock: boolean;
    paymentOrderId: string;
    summary: {
      spaceName: string;
      basePrice: number;
      serviceFee: number;
      totalPrice: number;
    };
    prefill: { name: string; email: string };
  }> {
    const res = await apiRequest<{
      orderId: string;
      amount: number;
      currency: string;
      keyId: string;
      mock: boolean;
      paymentOrderId: string;
      summary: {
        spaceName: string;
        basePrice: number;
        serviceFee: number;
        totalPrice: number;
      };
      prefill: { name: string; email: string };
    }>('/payments/razorpay/order', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    return res.data;
  },

  async mockCompleteRazorpay(orderId: string): Promise<{
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }> {
    const res = await apiRequest<{
      razorpay_order_id: string;
      razorpay_payment_id: string;
      razorpay_signature: string;
    }>('/payments/razorpay/mock-complete', {
      method: 'POST',
      body: JSON.stringify({ orderId }),
    });
    return res.data;
  },

  async verifyRazorpayPayment(input: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }): Promise<Booking> {
    const res = await apiRequest<{ booking: Booking; alreadyPaid: boolean }>(
      '/payments/razorpay/verify',
      {
        method: 'POST',
        body: JSON.stringify(input),
      },
    );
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

  async listSpaceReviews(spaceId: string): Promise<Review[]> {
    const res = await apiRequest<{ reviews: Review[] }>(
      `/reviews/space/${spaceId}`,
      { auth: false },
    );
    return res.data.reviews;
  },

  async getBookingReview(bookingId: string): Promise<Review | null> {
    const res = await apiRequest<{ review: Review | null }>(
      `/reviews/booking/${bookingId}`,
    );
    return res.data.review;
  },

  async createReview(input: {
    bookingId: string;
    rating: number;
    comment?: string;
  }): Promise<Review> {
    const res = await apiRequest<{ review: Review }>('/reviews', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    return res.data.review;
  },

  async listConversations(): Promise<Conversation[]> {
    const res = await apiRequest<{ conversations: Conversation[] }>(
      '/messages/conversations',
    );
    return res.data.conversations;
  },

  async openConversation(bookingId: string): Promise<Conversation> {
    const res = await apiRequest<{ conversation: Conversation }>(
      '/messages/conversations',
      {
        method: 'POST',
        body: JSON.stringify({ bookingId }),
      },
    );
    return res.data.conversation;
  },

  async listMessages(conversationId: string): Promise<{
    messages: ChatMessage[];
    peerTyping: boolean;
  }> {
    const res = await apiRequest<{
      messages: ChatMessage[];
      peerTyping?: boolean;
    }>(`/messages/conversations/${conversationId}/messages`);
    return {
      messages: res.data.messages,
      peerTyping: Boolean(res.data.peerTyping),
    };
  },

  async setTyping(conversationId: string, typing: boolean): Promise<boolean> {
    const res = await apiRequest<{ peerTyping?: boolean }>(
      `/messages/conversations/${conversationId}/typing`,
      {
        method: 'POST',
        body: JSON.stringify({ typing }),
      },
    );
    return Boolean(res.data.peerTyping);
  },

  async sendMessage(conversationId: string, body: string): Promise<ChatMessage> {
    const res = await apiRequest<{ message: ChatMessage }>(
      `/messages/conversations/${conversationId}/messages`,
      {
        method: 'POST',
        body: JSON.stringify({ body }),
      },
    );
    return res.data.message;
  },

  async markConversationRead(conversationId: string): Promise<Conversation> {
    const res = await apiRequest<{ conversation: Conversation }>(
      `/messages/conversations/${conversationId}/read`,
      { method: 'PATCH' },
    );
    return res.data.conversation;
  },

  async listNotifications(): Promise<{
    notifications: AppNotification[];
    unreadCount: number;
  }> {
    const res = await apiRequest<{
      notifications: AppNotification[];
      unreadCount: number;
    }>('/notifications');
    return res.data;
  },

  async markNotificationRead(id: string): Promise<AppNotification> {
    const res = await apiRequest<{ notification: AppNotification }>(
      `/notifications/${id}/read`,
      { method: 'PATCH' },
    );
    return res.data.notification;
  },

  async markAllNotificationsRead(): Promise<void> {
    await apiRequest<{ ok: boolean }>('/notifications/read-all', {
      method: 'PATCH',
    });
  },

  async getNotificationPrefs(): Promise<NotificationPrefs> {
    const res = await apiRequest<{ prefs: NotificationPrefs }>(
      '/notifications/prefs',
    );
    return res.data.prefs;
  },

  async updateNotificationPrefs(
    prefs: Partial<NotificationPrefs>,
  ): Promise<NotificationPrefs> {
    const res = await apiRequest<{ prefs: NotificationPrefs }>(
      '/notifications/prefs',
      {
        method: 'PATCH',
        body: JSON.stringify(prefs),
      },
    );
    return res.data.prefs;
  },

  async registerPushToken(token: string): Promise<void> {
    await apiRequest<{ registered: boolean }>('/notifications/push-token', {
      method: 'POST',
      body: JSON.stringify({ token }),
    });
  },
};
