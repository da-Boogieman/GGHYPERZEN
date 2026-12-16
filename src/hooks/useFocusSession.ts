import { useEffect, useState } from 'react';
import { FocusCore, type FocusSession, type SessionState } from '../services/focus/FocusCore';
import { ConsciousnessCore } from '../services/consciousness/ConsciousnessCore';

export function useFocusSession() {
  const [state, setState] = useState<SessionState>(() => FocusCore.getInstance().getState());
  const [error, setError] = useState<string | null>(null);
  const [awareness, setAwareness] = useState(0.5);

  useEffect(() => {
    const refresh = () => {
      setState(FocusCore.getInstance().getState());
    };
    const interval = setInterval(refresh, 2000);
    return () => clearInterval(interval);
  }, []);

  const begin = async (intention: string): Promise<FocusSession> => {
    try {
      const consciousness = ConsciousnessCore.getInstance();
      const measured = await consciousness.deepenAwareness(intention);
      setAwareness(measured);

      const session = await FocusCore.getInstance().beginSession(intention, measured);
      setState(FocusCore.getInstance().getState());
      setError(null);
      return session;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to begin session');
      throw err;
    }
  };

  const end = async (): Promise<FocusSession> => {
    try {
      const session = await FocusCore.getInstance().endSession();
      setState(FocusCore.getInstance().getState());
      setError(null);
      return session;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to end session');
      throw err;
    }
  };

  return { state, awareness, error, begin, end };
}
