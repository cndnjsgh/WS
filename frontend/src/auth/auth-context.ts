import { createContext, useContext } from 'react';

export type Me = { id: string; nickname: string; email: string | null; role: string };

export type AuthValue = {
  me: Me | null;
  loading: boolean;
  reload: () => Promise<void>;
  logout: () => Promise<void>;
};

export const AuthContext = createContext<AuthValue | null>(null);

export const useAuth = () => useContext(AuthContext)!;
