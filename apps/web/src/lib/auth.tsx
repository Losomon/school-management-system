import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  defaultPermissionsFor,
  type MeResponse,
  type PermissionKey,
  type RoleId,
} from '@hsms/shared';
import { api, refreshSession, setAccessToken } from './api';

/**
 * Dev-only preview: lets designers/QA click through every role's experience with sample data and no API.
 * Controlled by VITE_ENABLE_PREVIEW, which is set ONLY in apps/web/.env.development. Never enable it in staging or production.
 */
export const PREVIEW_ENABLED = import.meta.env.VITE_ENABLE_PREVIEW === 'true';
const PREVIEW_KEY = 'hsms_preview_role';

function previewUser(role: RoleId): MeResponse {
  return {
    id: `preview-${role}`,
    name: `Preview: ${role.replaceAll('_', ' ').toLowerCase()}`,
    email: null,
    roles: [role],
    permissions: defaultPermissionsFor([role]),
    must_change_password: false,
  };
}

interface AuthState {
  user: MeResponse | null;
  loading: boolean;
  isPreview: boolean;
  login: (identifier: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  /** Re-read /me (after a password change or role edit). */
  reloadUser: () => Promise<void>;
  /** UI convenience only: the API enforces permissions. */
  can: (permission: PermissionKey) => boolean;
  startPreview: (role: RoleId) => void;
}

const Ctx = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<MeResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [isPreview, setIsPreview] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const saved = PREVIEW_ENABLED
          ? (sessionStorage.getItem(PREVIEW_KEY) as RoleId | null)
          : null;
        if (saved) {
          setUser(previewUser(saved));
          setIsPreview(true);
        } else if (await refreshSession()) {
          setUser(await api<MeResponse>('/me'));
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const login = useCallback(async (identifier: string, password: string) => {
    const res = await api<{ access_token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password }),
    });
    setAccessToken(res.access_token);
    setUser(await api<MeResponse>('/me'));
  }, []);

  const logout = useCallback(async () => {
    if (isPreview) sessionStorage.removeItem(PREVIEW_KEY);
    else await api('/auth/logout', { method: 'POST' }).catch(() => undefined);
    setAccessToken(null);
    setUser(null);
    setIsPreview(false);
  }, [isPreview]);

  const reloadUser = useCallback(async () => {
    if (!isPreview) setUser(await api<MeResponse>('/me'));
  }, [isPreview]);

  const startPreview = useCallback((role: RoleId) => {
    if (!PREVIEW_ENABLED) return;
    sessionStorage.setItem(PREVIEW_KEY, role);
    setUser(previewUser(role));
    setIsPreview(true);
  }, []);

  const value = useMemo<AuthState>(
    () => ({
      user,
      loading,
      isPreview,
      login,
      logout,
      reloadUser,
      startPreview,
      can: (p) => (user?.permissions[p]?.length ?? 0) > 0,
    }),
    [user, loading, isPreview, login, logout, reloadUser, startPreview],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAuth must be used inside <AuthProvider>');
  return v;
}
