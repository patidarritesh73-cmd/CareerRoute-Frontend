import { useCallback, useEffect, useRef, useState } from "react";
import AuthContext from "./AuthContextValue";
import { getCurrentUser } from "../services/authService";

const TOKEN_KEY = "careerconnect_token";
const USER_KEY = "careerconnect_user";

function saveUser(user) {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function AuthProvider({ children }) {
  const initialToken = localStorage.getItem(TOKEN_KEY);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(initialToken));
  const [sessionError, setSessionError] = useState("");
  const generationRef = useRef(0);
  const sessionTokenRef = useRef(initialToken);
  const refreshRequestRef = useRef(null);

  const invalidateRefreshes = useCallback((token) => {
    generationRef.current += 1;
    sessionTokenRef.current = token;
    refreshRequestRef.current = null;
  }, []);

  const resetSession = useCallback(() => {
    invalidateRefreshes(null);
    clearSession();
    setUser(null);
    setSessionError("");
    setLoading(false);
  }, [invalidateRefreshes]);

  const refreshSession = useCallback(
    async ({ force = false } = {}) => {
      const token = localStorage.getItem(TOKEN_KEY);

      if (!token) {
        if (sessionTokenRef.current !== null || refreshRequestRef.current) {
          invalidateRefreshes(null);
        }

        setUser(null);
        setSessionError("");
        setLoading(false);
        return null;
      }

      if (force || token !== sessionTokenRef.current) {
        invalidateRefreshes(token);
        localStorage.removeItem(USER_KEY);
        setUser(null);
      }

      const generation = generationRef.current;
      const pendingRequest = refreshRequestRef.current;

      if (
        pendingRequest?.token === token &&
        pendingRequest.generation === generation
      ) {
        return pendingRequest.promise;
      }

      setLoading(true);
      setSessionError("");

      let request;
      request = (async () => {
        try {
          const currentUser = await getCurrentUser();
          const sessionIsCurrent =
            generation === generationRef.current &&
            token === localStorage.getItem(TOKEN_KEY);

          if (!sessionIsCurrent) {
            return null;
          }

          saveUser(currentUser);
          setUser(currentUser);
          return currentUser;
        } catch (error) {
          const sessionIsCurrent =
            generation === generationRef.current &&
            token === localStorage.getItem(TOKEN_KEY);

          if (!sessionIsCurrent) {
            return null;
          }

          setUser(null);

          if (error.status === 401) {
            resetSession();
            return null;
          }

          setSessionError(error.message || "Unable to validate your session.");
          throw error;
        } finally {
          if (
            generation === generationRef.current &&
            token === localStorage.getItem(TOKEN_KEY)
          ) {
            setLoading(false);
          }

          if (refreshRequestRef.current?.promise === request) {
            refreshRequestRef.current = null;
          }
        }
      })();

      refreshRequestRef.current = {
        token,
        generation,
        promise: request,
      };

      return request;
    },
    [invalidateRefreshes, resetSession]
  );

  const logout = useCallback(() => {
    resetSession();
  }, [resetSession]);

  useEffect(() => {
    function refreshInBackground() {
      refreshSession().catch(() => {
        // refreshSession records errors for the current session before rejecting.
      });
    }

    function handleUnauthorized() {
      resetSession();
    }

    function handleForbidden() {
      refreshInBackground();
    }

    function handleStorage(event) {
      if (
        event.key !== TOKEN_KEY &&
        event.key !== USER_KEY &&
        event.key !== null
      ) {
        return;
      }

      const token = localStorage.getItem(TOKEN_KEY);

      if (event.key === TOKEN_KEY || event.key === null) {
        if (token === sessionTokenRef.current) {
          if (event.key === null && !token) {
            resetSession();
          }
          return;
        }

        if (!token) {
          resetSession();
          return;
        }

        invalidateRefreshes(token);
        localStorage.removeItem(USER_KEY);
        setUser(null);
        setSessionError("");
        setLoading(true);
        refreshInBackground();
        return;
      }

      if (event.key === USER_KEY && event.newValue === null) {
        if (!token) {
          resetSession();
        } else {
          refreshInBackground();
        }
      }
    }

    window.addEventListener("careerconnect:unauthorized", handleUnauthorized);
    window.addEventListener("careerconnect:forbidden", handleForbidden);
    window.addEventListener("storage", handleStorage);

    if (localStorage.getItem(TOKEN_KEY)) {
      refreshInBackground();
    }

    return () => {
      invalidateRefreshes(localStorage.getItem(TOKEN_KEY));
      window.removeEventListener(
        "careerconnect:unauthorized",
        handleUnauthorized
      );
      window.removeEventListener("careerconnect:forbidden", handleForbidden);
      window.removeEventListener("storage", handleStorage);
    };
  }, [invalidateRefreshes, refreshSession, resetSession]);

  return (
    <AuthContext.Provider
      value={{ user, loading, sessionError, refreshSession, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}
