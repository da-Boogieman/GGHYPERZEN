import { createHash } from '../../utils/crypto';

interface TokenRecord {
  token: string;
  level: string;
  soulSignature: string;
  revoked: boolean;
}

interface KeyRecord {
  key: string;
  soulSignature: string;
  universal: boolean;
}

const ACCESS_LEVELS = ['basic', 'quantum', 'zen', 'admin'];

export class SecurityCore {
  private static instance: SecurityCore;
  private tokens = new Map<string, TokenRecord>();
  private keys = new Map<string, KeyRecord>();
  private initialized = false;

  private constructor() {}

  static getInstance(): SecurityCore {
    if (!SecurityCore.instance) {
      SecurityCore.instance = new SecurityCore();
    }
    return SecurityCore.instance;
  }

  async initialize(): Promise<void> {
    this.initialized = true;
  }

  isInitialized(): boolean {
    return this.initialized;
  }

  getTokenCount(): number {
    return this.tokens.size;
  }

  getMasterKeyCount(): number {
    return this.keys.size;
  }

  getUniversalKeyCount(): number {
    return [...this.keys.values()].filter(record => record.universal).length;
  }

  async generateSecurityToken(level: string, soulSignature: string): Promise<string> {
    if (!ACCESS_LEVELS.includes(level)) {
      throw new Error(`Invalid access level: ${level}`);
    }

    const token = createHash(`token::${level}::${soulSignature}`);
    this.tokens.set(token, { token, level, soulSignature, revoked: false });
    return token;
  }

  async validateAccess(token: string, soulSignature: string, level?: string): Promise<boolean> {
    const record = this.tokens.get(token);

    if (record) {
      if (record.revoked) return false;
      if (record.soulSignature !== soulSignature) return false;
      if (level !== undefined && record.level !== level) return false;
      return true;
    }

    return false;
  }

  async revokeAccess(token: string, soulSignature: string): Promise<void> {
    const record = this.tokens.get(token);
    if (!record) {
      throw new Error('Token not found');
    }
    if (record.soulSignature !== soulSignature) {
      throw new Error('Soul signature does not match token');
    }
    record.revoked = true;
  }

  async generateMasterKey(soulSignature: string): Promise<string> {
    const key = createHash(`master::${soulSignature}`);
    this.keys.set(key, { key, soulSignature, universal: false });
    return key;
  }

  async grantUniversalAccess(masterKey: string, soulSignature: string): Promise<void> {
    const record = this.keys.get(masterKey);
    if (!record) {
      throw new Error('Master key not found');
    }
    if (record.soulSignature !== soulSignature) {
      throw new Error('Soul signature does not match master key');
    }
    record.universal = true;
  }

  async validateKey(key: string, soulSignature: string): Promise<boolean> {
    const record = this.keys.get(key);
    if (!record) return false;
    return record.soulSignature === soulSignature;
  }

  hasUniversalAccess(key: string): boolean {
    return this.keys.get(key)?.universal ?? false;
  }
}
