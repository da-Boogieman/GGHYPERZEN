import { useState } from 'react';
import { SecurityCore } from '../services/security/SecurityCore';

export function useSecurity() {
  const [token, setToken] = useState<string | null>(null);
  const [masterKey, setMasterKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const security = SecurityCore.getInstance();

  const generateToken = async (level: string, soulSignature: string) => {
    try {
      const newToken = await security.generateSecurityToken(level, soulSignature);
      setToken(newToken);
      setError(null);
      return newToken;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate token');
      throw err;
    }
  };

  const generateKey = async (soulSignature: string) => {
    try {
      const key = await security.generateMasterKey(soulSignature);
      setMasterKey(key);
      setError(null);
      return key;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate key');
      throw err;
    }
  };

  return { token, masterKey, error, generateToken, generateKey };
}
