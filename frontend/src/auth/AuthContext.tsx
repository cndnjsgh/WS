import { useEffect, useState, type ReactNode } from 'react';
import { api } from '../api/client';
import { AuthContext, type Me } from './auth-context';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [me, setMe] = useState<Me | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchMe = async (): Promise<Me | null> => {
    try {
      return (await api.get<Me>('/auth/me')).data;
    } catch {
      return null;
    }
  };

  const reload = async () => {
    setMe(await fetchMe());
    setLoading(false);
  };

  const logout = async () => {
    await api.post('/auth/logout');
    setMe(null);
  };

  useEffect(() => {
    let active = true;
    fetchMe().then((user) => {
      if (!active) return;
      setMe(user);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  return <AuthContext.Provider value={{ me, loading, reload, logout }}>{children}</AuthContext.Provider>;
}
