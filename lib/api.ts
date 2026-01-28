export const API_BASE_URL = "https://frontend-test-api.aircall.dev";

export type Note = {
  id: string;
  content: string;
};

export type Call = {
  id: string;
  direction: "inbound" | "outbound";
  from: string;
  to: string;
  duration: number;
  is_archived: boolean;
  call_type: string;
  via: string;
  created_at: string;
  notes: Note[];
};

export type CallFilterStatus = "all" | "archived" | "unarchived";

export type User = {
  id: string;
  username: string;
};

export type AuthResponse = {
  access_token: string;
  user: User;
};

type PaginatedCalls = {
  nodes: Call[];
  totalCount: number;
  hasNextPage: boolean;
};

const parseJson = async <T>(response: Response): Promise<T> => {
  const raw = await response.text();
  if (!response.ok) {
    const message = raw?.trim() || response.statusText || "Request failed";
    throw new Error(message);
  }
  if (!raw) {
    return {} as T;
  }
  return JSON.parse(raw) as T;
};

const authenticatedFetch = async <T>(
  token: string,
  input: string,
  init: RequestInit = {},
): Promise<T> => {
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${token}`);

  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(input, {
    ...init,
    headers,
  });

  return parseJson<T>(response);
};

export type LoginPayload = {
  username: string;
  password: string;
};

export const login = async (payload: LoginPayload): Promise<AuthResponse> => {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  return parseJson<AuthResponse>(response);
};

export const refreshToken = async (token: string): Promise<AuthResponse> => {
  return authenticatedFetch<AuthResponse>(
    token,
    `${API_BASE_URL}/auth/refresh-token`,
    {
      method: "POST",
    },
  );
};

export const fetchCalls = async (
  token: string,
  offset = 0,
  limit = 20,
  filter: CallFilterStatus = "all",
): Promise<PaginatedCalls> => {
  const params = new URLSearchParams({
    offset: offset.toString(),
    limit: limit.toString(),
  });
  if (filter === "archived") {
    params.set("is_archived", "true");
  } else if (filter === "unarchived") {
    params.set("is_archived", "false");
  }
  return authenticatedFetch<PaginatedCalls>(
    token,
    `${API_BASE_URL}/calls?${params}`,
  );
};

export const fetchCall = async (
  token: string,
  callId: string,
): Promise<Call | null> => {
  return authenticatedFetch<Call>(token, `${API_BASE_URL}/calls/${callId}`);
};

export const fetchProfile = async (token: string): Promise<User> => {
  return authenticatedFetch<User>(token, `${API_BASE_URL}/me`);
};

export const addCallNote = async (
  token: string,
  callId: string,
  content: string,
): Promise<Call> => {
  return authenticatedFetch<Call>(
    token,
    `${API_BASE_URL}/calls/${callId}/note`,
    {
      method: "POST",
      body: JSON.stringify({ content }),
    },
  );
};

export const toggleCallArchive = async (
  token: string,
  callId: string,
): Promise<Call> => {
  return authenticatedFetch<Call>(
    token,
    `${API_BASE_URL}/calls/${callId}/archive`,
    {
      method: "PUT",
    },
  );
};
