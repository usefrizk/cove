import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { clearSession } from "../serives/AuthServies";
import { getMyProfile } from "../serives/UserServies";
import type { IUser } from "../types/postsType";

interface AuthContextValue {
  user: IUser | null;
  isReady: boolean;
  refreshUser: () => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function readCachedUser(): IUser | null {
  const raw = localStorage.getItem("UserData");
  if (!raw) return null;

  try {
    return JSON.parse(raw) as IUser;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<IUser | null>(readCachedUser);
  const [isReady, setIsReady] = useState(false);

  const refreshUser = useCallback(async () => {
    if (!localStorage.getItem("UserToken")) {
      setUser(null);
      setIsReady(true);
      return;
    }

    try {
      const profile = await getMyProfile();
      setUser(profile.user);
      localStorage.setItem("UserData", JSON.stringify(profile.user));
    } catch {
      // keep the cached user; the axios interceptor handles a dead token
    } finally {
      setIsReady(true);
    }
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setUser(null);
    window.location.assign(`${import.meta.env.BASE_URL}login`);
  }, []);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  // sign-in happens in a service, so it announces the new session with an event
  useEffect(() => {
    function onAuthChanged() {
      setUser(readCachedUser());
      void refreshUser();
    }

    window.addEventListener("auth:changed", onAuthChanged);
    return () => window.removeEventListener("auth:changed", onAuthChanged);
  }, [refreshUser]);

  const value = useMemo(
    () => ({ user, isReady, refreshUser, logout }),
    [user, isReady, refreshUser, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }

  return context;
}
