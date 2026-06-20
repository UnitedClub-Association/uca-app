/**
 * Type declarations for optional Capacitor plugins.
 * These are not yet installed in node_modules but may be added later.
 */

declare module '@capacitor/biometric' {
  export const Biometric: {
    authenticate: (opts: {
      reason: string;
      cancelTitle: string;
    }) => Promise<{ success: boolean }>;
  };
}

declare module '@capacitor/app' {
  interface PluginListenerHandle {
    remove: () => void;
  }
  export const App: {
    addListener: (
      eventName: 'appUrlOpen' | 'appStateChange',
      listener: (event: { url?: string; isActive?: boolean }) => void,
    ) => Promise<PluginListenerHandle>;
  };
}