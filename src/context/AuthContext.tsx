import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { onAuthStateChanged, type User as FirebaseUser } from "firebase/auth";
import { auth } from "@/config/firebase";
import { authApi } from "@/api/auth";

interface AuthContextType {
  user: FirebaseUser | null;
  token: string | null;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  token: null,
  loading: true,
});

export function useAuth() {
  return useContext(AuthContext);
}

// Guarantees a backend profile exists for a Firebase session. Interrupted
// sign-ins or accounts from older deployments can leave a session without
// one; without this, the auth guard and the profile page disagree.
async function ensureBackendProfile(user: FirebaseUser, idToken: string) {
  try {
    await authApi.getUserByUid(user.uid, idToken);
    return;
  } catch {
    // profile missing (or backend unreachable) — fall through to create it
  }
  try {
    const [first, ...rest] = (user.displayName || user.email?.split("@")[0] || "").split(" ");
    await authApi.register({
      uid: user.uid,
      email: user.email || "",
      firstName: first || undefined,
      lastName: rest.join(" ") || undefined,
    });
  } catch (err) {
    console.error("Could not ensure backend profile exists:", err);
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem("token"));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const idToken = await firebaseUser.getIdToken();
        localStorage.setItem("token", idToken);
        // Heal incomplete sessions before exposing the user, so the route
        // guard, NavBar, and profile page all agree on auth state.
        await ensureBackendProfile(firebaseUser, idToken);
        setUser(firebaseUser);
        setToken(idToken);
      } else {
        localStorage.removeItem("token");
        setToken(null);
        setUser(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, loading }}>
      {children}
    </AuthContext.Provider>
  );
}
