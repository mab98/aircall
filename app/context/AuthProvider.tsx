"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";
import type { Call, User, CallFilterStatus } from "@/lib/api";
import {
  addCallNote,
  fetchCalls,
  fetchProfile,
  login,
  refreshToken,
  toggleCallArchive,
} from "@/lib/api";

const CALLS_PAGE_SIZE = 10;
const TOKEN_TTL_MS = 9 * 60 * 1000;
const REFRESH_BUFFER_MS = 30_000;

type AuthState = {
  token: string;
  user: User;
  expiresAt: number;
};

type AuthContextValue = {
  user: User | null;
  loginWithCredentials: (credentials: {
    username: string;
    password: string;
  }) => Promise<boolean>;
  logout: () => void;
  calls: Call[];
  isLoadingCalls: boolean;
  loadingArchive: Record<string, boolean>;
  loadingNotes: Record<string, boolean>;
  noteDrafts: Record<string, string>;
  handleDraftChange: (callId: string, value: string) => void;
  handleAddNote: (callId: string, content: string) => Promise<void>;
  handleArchiveToggle: (callId: string) => Promise<void>;
  page: number;
  totalCalls: number;
  itemsPerPage: number;
  handlePageChange: (page: number) => void;
  callFilter: CallFilterStatus;
  handleFilterChange: (nextFilter: CallFilterStatus) => void;
  sessionSummary: string;
  errorMessage: string | null;
  isLoggingIn: boolean;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export default function AuthProvider({ children }: { children: ReactNode }) {
  const [authState, setAuthState] = useState<AuthState | null>(null);
  const [calls, setCalls] = useState<Call[]>([]);
  const [isLoadingCalls, setIsLoadingCalls] = useState(false);
  const [loadingArchive, setLoadingArchive] = useState<Record<string, boolean>>(
    {},
  );
  const [loadingNotes, setLoadingNotes] = useState<Record<string, boolean>>({});
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [page, setPage] = useState(1);
  const [totalCalls, setTotalCalls] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [callFilter, setCallFilter] = useState<CallFilterStatus>("all");
  const offsetRef = useRef(0);

  const resetCallData = useCallback(() => {
    setCalls([]);
    offsetRef.current = 0;
    setNoteDrafts({});
    setLoadingArchive({});
    setLoadingNotes({});
    setPage(1);
    setTotalCalls(0);
    setCallFilter("all");
  }, []);

  const logout = useCallback(() => {
    setAuthState(null);
    setErrorMessage(null);
    resetCallData();
  }, [resetCallData]);

  const refreshSession = useCallback(
    async (token: string) => {
      try {
        const refreshed = await refreshToken(token);
        const profile =
          refreshed.user ?? (await fetchProfile(refreshed.access_token));
        setAuthState({
          token: refreshed.access_token,
          user: profile,
          expiresAt: Date.now() + TOKEN_TTL_MS,
        });
      } catch {
        logout();
      }
    },
    [logout],
  );

  useEffect(() => {
    if (!authState) {
      return undefined;
    }
    const timeUntilRefresh =
      authState.expiresAt - Date.now() - REFRESH_BUFFER_MS;
    if (timeUntilRefresh <= 0) {
      void refreshSession(authState.token);
      return undefined;
    }
    const timer = window.setTimeout(() => {
      void refreshSession(authState.token);
    }, timeUntilRefresh);
    return () => {
      window.clearTimeout(timer);
    };
  }, [authState, refreshSession]);

  const loadCalls = useCallback(
    async ({
      offsetOverride = 0,
      tokenOverride,
      filter = "all",
    }: {
      offsetOverride?: number;
      tokenOverride?: string;
      filter?: CallFilterStatus;
    } = {}) => {
      const token = tokenOverride ?? authState?.token;
      if (!token) {
        return;
      }
      setIsLoadingCalls(true);
      setErrorMessage(null);
      try {
        const { nodes, totalCount } = await fetchCalls(
          token,
          offsetOverride,
          CALLS_PAGE_SIZE,
          filter,
        );
        setCalls(nodes);
        offsetRef.current = offsetOverride + nodes.length;
        setTotalCalls(totalCount);
      } catch {
        setErrorMessage("Unable to load calls.");
      } finally {
        setIsLoadingCalls(false);
      }
    },
    [authState],
  );

  const loginWithCredentials = useCallback(
    async ({ username, password }: { username: string; password: string }) => {
      setIsLoggingIn(true);
      setErrorMessage(null);
      try {
        const authResult = await login({ username, password });
        const profile =
          authResult.user ?? (await fetchProfile(authResult.access_token));
        const newState = {
          token: authResult.access_token,
          user: profile,
          expiresAt: Date.now() + TOKEN_TTL_MS,
        };
        setAuthState(newState);
        await loadCalls({
          offsetOverride: 0,
          tokenOverride: newState.token,
          filter: callFilter,
        });
        return true;
      } catch {
        setErrorMessage("Invalid credentials or network error.");
        return false;
      } finally {
        setIsLoggingIn(false);
      }
    },
    [callFilter, loadCalls],
  );

  const handleArchiveToggle = useCallback(
    async (callId: string) => {
      if (!authState) {
        return;
      }
      setLoadingArchive((prev) => ({ ...prev, [callId]: true }));
      try {
        const refreshedCall = await toggleCallArchive(authState.token, callId);
        setCalls((prev) =>
          prev.map((call) => (call.id === callId ? refreshedCall : call)),
        );
      } catch {
        setErrorMessage("Unable to update archive status.");
      } finally {
        setLoadingArchive((prev) => ({ ...prev, [callId]: false }));
      }
    },
    [authState],
  );

  const handleAddNote = useCallback(
    async (callId: string, content: string) => {
      if (!authState) {
        return;
      }
      setLoadingNotes((prev) => ({ ...prev, [callId]: true }));
      try {
        const refreshedCall = await addCallNote(
          authState.token,
          callId,
          content,
        );
        setCalls((prev) =>
          prev.map((call) => (call.id === callId ? refreshedCall : call)),
        );
        setNoteDrafts((prev) => ({ ...prev, [callId]: "" }));
      } catch {
        setErrorMessage("Unable to add note.");
      } finally {
        setLoadingNotes((prev) => ({ ...prev, [callId]: false }));
      }
    },
    [authState],
  );

  const handleDraftChange = useCallback((callId: string, nextValue: string) => {
    setNoteDrafts((prev) => ({ ...prev, [callId]: nextValue }));
  }, []);

  const handleFilterChange = useCallback(
    (nextFilter: CallFilterStatus) => {
      setCallFilter(nextFilter);
      setPage(1);
      offsetRef.current = 0;
      void loadCalls({ offsetOverride: 0, filter: nextFilter });
    },
    [loadCalls],
  );

  const handlePageChange = useCallback(
    (nextPage: number) => {
      setPage(nextPage);
      const offset = (nextPage - 1) * CALLS_PAGE_SIZE;
      void loadCalls({ offsetOverride: offset, filter: callFilter });
    },
    [callFilter, loadCalls],
  );

  const displayedFrom = totalCalls === 0 ? 0 : (page - 1) * CALLS_PAGE_SIZE + 1;
  const displayedTo = Math.min(totalCalls, page * CALLS_PAGE_SIZE);
  const sessionSummary =
    totalCalls === 0
      ? "No calls loaded yet."
      : `${displayedFrom} - ${displayedTo} of ${totalCalls} results`;

  const value = useMemo(
    () => ({
      user: authState?.user ?? null,
      loginWithCredentials,
      logout,
      calls,
      isLoadingCalls,
      loadingArchive,
      loadingNotes,
      noteDrafts,
      handleDraftChange,
      handleAddNote,
      handleArchiveToggle,
      page,
      totalCalls,
      itemsPerPage: CALLS_PAGE_SIZE,
      handlePageChange,
      callFilter,
      handleFilterChange,
      sessionSummary,
      errorMessage,
      isLoggingIn,
    }),
    [
      authState,
      loginWithCredentials,
      logout,
      calls,
      isLoadingCalls,
      loadingArchive,
      loadingNotes,
      noteDrafts,
      handleDraftChange,
      handleAddNote,
      handleArchiveToggle,
      page,
      totalCalls,
      handlePageChange,
      callFilter,
      handleFilterChange,
      sessionSummary,
      errorMessage,
      isLoggingIn,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
