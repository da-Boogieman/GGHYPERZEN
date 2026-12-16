export interface FocusSession {
  id: string;
  intention: string;
  startedAt: number;
  endedAt: number | null;
  durationMinutes: number;
  coherence: number;
  depth: 'surface' | 'flow' | 'hyperzen';
}

export interface SessionState {
  active: FocusSession | null;
  completed: FocusSession[];
  totalMinutes: number;
  streak: number;
}

export class FocusCore {
  private static instance: FocusCore;
  private state: SessionState = {
    active: null,
    completed: [],
    totalMinutes: 0,
    streak: 0
  };

  private constructor() {}

  static getInstance(): FocusCore {
    if (!FocusCore.instance) {
      FocusCore.instance = new FocusCore();
    }
    return FocusCore.instance;
  }

  async beginSession(intention: string, coherence: number): Promise<FocusSession> {
    if (this.state.active) {
      throw new Error('A session is already active');
    }

    const session: FocusSession = {
      id: crypto.randomUUID(),
      intention,
      startedAt: Date.now(),
      endedAt: null,
      durationMinutes: 0,
      coherence,
      depth: this.classifyDepth(coherence)
    };

    this.state.active = session;
    return session;
  }

  async endSession(): Promise<FocusSession> {
    const session = this.state.active;
    if (!session) {
      throw new Error('No active session');
    }

    const ended: FocusSession = {
      ...session,
      endedAt: Date.now(),
      durationMinutes: Math.max(1, Math.round((Date.now() - session.startedAt) / 60000))
    };

    this.state.active = null;
    this.state.completed.push(ended);
    this.state.totalMinutes += ended.durationMinutes;
    this.state.streak = ended.coherence >= 0.9 ? this.state.streak + 1 : 0;

    return ended;
  }

  getState(): SessionState {
    return { ...this.state };
  }

  private classifyDepth(coherence: number): FocusSession['depth'] {
    if (coherence >= 0.9) return 'hyperzen';
    if (coherence >= 0.7) return 'flow';
    return 'surface';
  }
}
