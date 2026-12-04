import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export type SimplifierProvider = "capito" | "idem";

export interface SimplifierSettings {
  provider: SimplifierProvider;
  idemEndpoint: string;
  introDismissed: boolean;
}

const STORAGE_KEY = "simplifierSettings";
// Default to the live iDEM endpoint; user can override in Settings.
export const DEFAULT_IDEM_ENDPOINT = "https://idem-web-service.capito.ai/api";
const DEFAULT_SETTINGS: SimplifierSettings = {
  provider: "capito",
  idemEndpoint: DEFAULT_IDEM_ENDPOINT,
  introDismissed: false,
};

interface SimplifierContextValue {
  settings: SimplifierSettings;
  isLoaded: boolean;
  updateProvider: (provider: SimplifierProvider) => Promise<void>;
  updateEndpoint: (endpoint: string) => Promise<void>;
  markIntroSeen: () => Promise<void>;
}

const SimplifierContext = createContext<SimplifierContextValue | null>(null);

export const SimplifierContextProvider = ({ children }: { children: React.ReactNode }) => {
  const [settings, setSettings] = useState<SimplifierSettings>(DEFAULT_SETTINGS);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          setSettings({ ...DEFAULT_SETTINGS, ...parsed });
        } else {
          await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_SETTINGS));
        }
      } catch (error) {
        console.error("Failed to load simplifier settings", error);
      } finally {
        setIsLoaded(true);
      }
    })();
  }, []);

  const persist = useCallback(async (next: SimplifierSettings) => {
    setSettings(next);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch (error) {
      console.error("Failed to save simplifier settings", error);
    }
  }, []);

  const updateProvider = useCallback(
    async (provider: SimplifierProvider) => {
      await persist({ ...settings, provider });
    },
    [persist, settings]
  );

  const updateEndpoint = useCallback(
    async (endpoint: string) => {
      const cleaned = endpoint.trim();
      await persist({
        ...settings,
        idemEndpoint: cleaned || DEFAULT_SETTINGS.idemEndpoint,
      });
    },
    [persist, settings]
  );

  const markIntroSeen = useCallback(async () => {
    if (settings.introDismissed) return;
    await persist({ ...settings, introDismissed: true });
  }, [persist, settings]);

  return (
    <SimplifierContext.Provider
      value={{
        settings,
        isLoaded,
        updateProvider,
        updateEndpoint,
        markIntroSeen,
      }}
    >
      {children}
    </SimplifierContext.Provider>
  );
};

export const useSimplifierSettings = () => {
  const ctx = useContext(SimplifierContext);
  if (!ctx) throw new Error("useSimplifierSettings must be used within a SimplifierContextProvider");
  return ctx;
};
