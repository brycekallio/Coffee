declare global {
  interface Window {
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
