import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';

import { AccountSwitchToast } from '@/src/components/AccountSwitchToast';

type Notice = {
  title: string;
  message: string;
  autoDismissMs?: number;
  badge?: string;
};

type FeedbackContextValue = {
  showNotice: (notice: Notice) => void;
  dismissNotice: () => void;
};

const FeedbackContext = createContext<FeedbackContextValue | null>(null);

export function FeedbackProvider({ children }: { children: React.ReactNode }) {
  const [notice, setNotice] = useState<Notice | null>(null);

  const showNotice = useCallback((next: Notice) => {
    setNotice(next);
  }, []);

  const dismissNotice = useCallback(() => {
    setNotice(null);
  }, []);

  const value = useMemo(
    () => ({ showNotice, dismissNotice }),
    [showNotice, dismissNotice],
  );

  return (
    <FeedbackContext.Provider value={value}>
      {children}
      <AccountSwitchToast
        visible={notice != null}
        title={notice?.title ?? ''}
        message={notice?.message ?? ''}
        autoDismissMs={notice?.autoDismissMs ?? 2200}
        badge={notice?.badge}
        onDismiss={dismissNotice}
      />
    </FeedbackContext.Provider>
  );
}

export function useFeedback() {
  const ctx = useContext(FeedbackContext);
  if (!ctx) {
    throw new Error('useFeedback must be used within FeedbackProvider');
  }
  return ctx;
}
