import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { ConsciousnessCore } from '../services/consciousness/ConsciousnessCore';
import { SecurityCore } from '../services/security/SecurityCore';

interface ZenContextValue {
  isInitialized: boolean;
  error: string | null;
  awareness: number;
}

const ZenContext = createContext<ZenContextValue | undefined>(undefined);

export function ZenProvider({ children }: { children: ReactNode }) {
  const [isInitialized, setIsInitialized] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [awareness, setAwareness] = useState(0.5);

  useEffect(() => {
    const initialize = async () => {
      try {
        const consciousness = ConsciousnessCore.getInstance();
        await consciousness.initialize();

        const security = SecurityCore.getInstance();
        await security.initialize();

        setAwareness(consciousness.getAwarenessLevel());
        setIsInitialized(true);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Initialization failed');
      }
    };

    initialize();
  }, []);

  return (
    <ZenContext.Provider value={{ isInitialized, error, awareness }}>
      {children}
    </ZenContext.Provider>
  );
}

export function useZen(): ZenContextValue {
  const context = useContext(ZenContext);
  if (!context) {
    throw new Error('useZen must be used within a ZenProvider');
  }
  return context;
}
