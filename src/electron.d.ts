declare global {
  interface Window {
    /** Desktop only: the main process calls this for a fresh Clerk token. */
    __coffeeGetToken?: () => Promise<string | null>;
    electronAPI?: {
      getSettings: () => Promise<{ autoLaunch: boolean; workerEnabled: boolean }>;
      setSetting: (key: string, value: unknown) => Promise<void>;
      getUpcomingCount: () => Promise<number>;
      triggerCheck: () => Promise<boolean>;
      setAuthSession: (accessToken: string, config?: { url: string; anonKey: string }) => Promise<void>;
      platform: string;
      isElectron: boolean;
    };
  }
}

export {};
