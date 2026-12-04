import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { ApiError, SESSION_KEY, setAuthToken, TOKEN_KEY } from '@/src/services/apiClient';
import { marketplaceApi } from '@/src/services/marketplaceApi';
import type {
  Booking,
  BookingStatus,
  SearchFilters,
  Space,
  SpaceDraft,
  User,
  UserRole,
} from '@/src/types/models';
import { todayISODate } from '@/src/utils/dates';
import { getHoursForDate } from '@/src/utils/schedule';

type AppContextValue = {
  authMode: 'api';
  user: User | null;
  isHydrated: boolean;
  isSyncing: boolean;
  apiError: string | null;
  favorites: string[];
  searchFilters: SearchFilters;
  setSearchFilters: (next: Partial<SearchFilters>) => void;
  login: (email: string, password: string) => Promise<User>;
  register: (input: {
    name: string;
    email: string;
    phone?: string;
    password: string;
    role: UserRole;
    businessName?: string;
  }) => Promise<User>;
  /** Switch Host ↔ User without logging out. Keeps tokens; refreshes session. */
  switchRole: (role: UserRole) => Promise<User>;
  updateProfile: (patch: Partial<User>) => Promise<void>;
  logout: () => Promise<void>;
  refreshAll: () => Promise<void>;
  getPublishedSpaces: () => Space[];
  searchSpaces: () => Space[];
  getSpace: (id: string) => Space | undefined;
  toggleFavorite: (spaceId: string) => Promise<void>;
  getBookerBookings: () => Booking[];
  getHostBookings: () => Booking[];
  getBooking: (id: string) => Booking | undefined;
  createBooking: (input: {
    spaceId: string;
    date: string;
    startTime: string;
    endTime: string;
    notes?: string;
  }) => Promise<Booking>;
  updateBookingStatus: (id: string, status: BookingStatus) => Promise<void>;
  getHostSpaces: () => Space[];
  saveSpace: (draft: SpaceDraft, spaceId?: string) => Promise<Space>;
  refreshToken: number;
};

const defaultFilters: SearchFilters = {
  location: 'San Francisco',
  category: 'all',
  date: todayISODate(),
  startTime: '10:00',
  endTime: '12:00',
  capacity: '4',
  amenities: [],
};

const AppContext = createContext<AppContextValue | null>(null);

function applySearch(spaces: Space[], filters: SearchFilters): Space[] {
  return spaces.filter((space) => {
    if (space.status !== 'published') return false;
    const locationOk =
      !filters.location ||
      space.city.toLowerCase().includes(filters.location.toLowerCase()) ||
      space.address.toLowerCase().includes(filters.location.toLowerCase()) ||
      space.name.toLowerCase().includes(filters.location.toLowerCase());
    const categoryOk =
      !filters.category ||
      filters.category === 'all' ||
      space.category === filters.category;
    const capacityNeed = Number(filters.capacity) || 1;
    const capacityOk = space.capacity >= capacityNeed;
    const amenitiesOk = filters.amenities.every((a) => space.amenities.includes(a));
    const priceOk =
      (filters.minPrice == null || space.price >= filters.minPrice) &&
      (filters.maxPrice == null || space.price <= filters.maxPrice);
    const ratingOk =
      filters.minRating == null || space.rating >= filters.minRating;

    let scheduleOk = true;
    if (filters.date && /^\d{4}-\d{2}-\d{2}$/.test(filters.date)) {
      const hours = getHoursForDate(space, filters.date);
      if (!hours) {
        scheduleOk = false;
      } else if (filters.startTime && filters.endTime) {
        if (filters.startTime < hours.openTime) scheduleOk = false;
        if (filters.endTime > hours.closeTime) scheduleOk = false;
      }
    }

    return (
      locationOk &&
      categoryOk &&
      capacityOk &&
      amenitiesOk &&
      priceOk &&
      ratingOk &&
      scheduleOk
    );
  });
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [spaces, setSpaces] = useState<Space[]>([]);
  const [hostSpaces, setHostSpaces] = useState<Space[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [searchFilters, setSearchFiltersState] =
    useState<SearchFilters>(defaultFilters);
  const [refreshToken, setRefreshToken] = useState(0);

  const clearSession = useCallback(async () => {
    setUser(null);
    setFavorites([]);
    setBookings([]);
    setHostSpaces([]);
    await setAuthToken(null);
    await AsyncStorage.removeItem(SESSION_KEY);
  }, []);

  const persistUser = async (next: User | null) => {
    if (next) await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(next));
    else await AsyncStorage.removeItem(SESSION_KEY);
  };

  const refreshAll = useCallback(async () => {
    setIsSyncing(true);
    setApiError(null);
    try {
      const published = await marketplaceApi.listPublishedSpaces();
      setSpaces(published);

      const token = await AsyncStorage.getItem(TOKEN_KEY);
      if (!token) {
        setHostSpaces([]);
        setBookings([]);
        setFavorites([]);
        return;
      }

      const me = await marketplaceApi.me();
      setUser(me);
      await persistUser(me);
      setFavorites(me.favoriteSpaceIds ?? (await marketplaceApi.getFavorites()));

      if (me.role === 'host') {
        const mine = await marketplaceApi.listHostSpaces();
        setHostSpaces(mine);
      } else {
        setHostSpaces([]);
      }

      const mineBookings = await marketplaceApi.listMyBookings();
      setBookings(mineBookings);
      setRefreshToken((n) => n + 1);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        await clearSession();
        setApiError(null);
        try {
          const published = await marketplaceApi.listPublishedSpaces();
          setSpaces(published);
        } catch {
          /* ignore secondary failure */
        }
      } else {
        const message =
          error instanceof Error ? error.message : 'Failed to sync with API';
        setApiError(message);
      }
    } finally {
      setIsSyncing(false);
    }
  }, [clearSession]);

  React.useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(SESSION_KEY);
        if (raw) setUser(JSON.parse(raw) as User);
        await refreshAll();
      } finally {
        setIsHydrated(true);
      }
    })();
  }, [refreshAll]);

  const afterAuth = async (authUser: User & { favoriteSpaceIds?: string[] }) => {
    setUser(authUser);
    await persistUser(authUser);
    setFavorites(authUser.favoriteSpaceIds ?? []);
    await refreshAll();
    return authUser;
  };

  const switchRole = useCallback(
    async (role: UserRole) => {
      if (!user) {
        throw new ApiError('Please log in to switch accounts', 401);
      }
      if (user.role === role) {
        return user;
      }
      const allowed = user.roles?.length
        ? user.roles.includes(role)
        : true;
      if (!allowed) {
        throw new ApiError('You do not have access to that account type', 403);
      }

      setIsSyncing(true);
      setApiError(null);
      try {
        const result = await marketplaceApi.switchRole(role);
        const nextUser = result.user;
        setUser(nextUser);
        await persistUser(nextUser);
        setFavorites(nextUser.favoriteSpaceIds ?? favorites);

        const published = await marketplaceApi.listPublishedSpaces();
        setSpaces(published);

        if (nextUser.role === 'host') {
          const mine = await marketplaceApi.listHostSpaces();
          setHostSpaces(mine);
        } else {
          setHostSpaces([]);
        }

        const mineBookings = await marketplaceApi.listMyBookings();
        setBookings(mineBookings);
        setRefreshToken((n) => n + 1);
        return nextUser;
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          await clearSession();
        }
        throw error;
      } finally {
        setIsSyncing(false);
      }
    },
    [user, favorites, clearSession],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      authMode: 'api',
      user,
      isHydrated,
      isSyncing,
      apiError,
      favorites,
      searchFilters,
      refreshToken,
      setSearchFilters: (next) =>
        setSearchFiltersState((prev) => ({ ...prev, ...next })),
      login: async (email, password) => {
        const result = await marketplaceApi.login(email, password);
        return afterAuth(result.user);
      },
      register: async (input) => {
        const result = await marketplaceApi.register(input);
        return afterAuth(result.user);
      },
      switchRole,
      updateProfile: async (patch) => {
        const next = await marketplaceApi.updateProfile(patch);
        setUser(next);
        await persistUser(next);
      },
      logout: async () => {
        await clearSession();
      },
      refreshAll,
      getPublishedSpaces: () => spaces.filter((s) => s.status === 'published'),
      searchSpaces: () => applySearch(spaces, searchFilters),
      getSpace: (id) =>
        spaces.find((s) => s.id === id) ?? hostSpaces.find((s) => s.id === id),
      toggleFavorite: async (spaceId) => {
        if (!user) {
          throw new ApiError('Please log in to save spaces', 401);
        }
        const next = await marketplaceApi.toggleFavorite(spaceId);
        setFavorites(next);
      },
      getBookerBookings: () => bookings,
      getHostBookings: () => bookings,
      getBooking: (id) => bookings.find((b) => b.id === id),
      createBooking: async (input) => {
        const booking = await marketplaceApi.createBooking(input);
        await refreshAll();
        return booking;
      },
      updateBookingStatus: async (id, status) => {
        await marketplaceApi.updateBookingStatus(id, status);
        await refreshAll();
      },
      getHostSpaces: () => hostSpaces,
      saveSpace: async (draft, spaceId) => {
        const space = spaceId
          ? await marketplaceApi.updateSpace(spaceId, draft)
          : await marketplaceApi.createSpace(draft);
        await refreshAll();
        return space;
      },
    }),
    [
      user,
      isHydrated,
      isSyncing,
      apiError,
      favorites,
      searchFilters,
      refreshToken,
      spaces,
      hostSpaces,
      bookings,
      refreshAll,
      clearSession,
      switchRole,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProviders');
  return ctx;
}
