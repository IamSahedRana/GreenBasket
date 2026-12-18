export type ApiResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

type ApiOptions = {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined | null>;
  signal?: AbortSignal;
};

function buildUrl(path: string, query?: ApiOptions["query"]) {
  const apiUrl = process.env.API_URL ?? "http://localhost:5000";
  const base = typeof window === "undefined" ? `${apiUrl}/api` : "/api";
  const params = new URLSearchParams();

  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== "") {
        params.set(key, String(value));
      }
    }
  }

  const qs = params.toString();
  return `${base}${path}${qs ? `?${qs}` : ""}`;
}

export async function api<T>(
  path: string,
  options: ApiOptions = {},
): Promise<ApiResponse<T>> {
  const { method = "GET", body, query, signal } = options;
  const response = await fetch(buildUrl(path, query), {
    method,
    credentials: "include",
    headers: body !== undefined ? { "Content-Type": "application/json" } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal,
  });

  const parsed = (await response.json().catch(() => null)) as
    | ApiResponse<T>
    | { success?: boolean; message?: string; code?: string }
    | null;

  if (!response.ok || !parsed || parsed.success === false) {
    const message =
      (parsed && "message" in parsed && typeof parsed.message === "string"
        ? parsed.message
        : null) ?? "Something went wrong. Please try again.";
    const code =
      parsed && "code" in parsed && typeof parsed.code === "string"
        ? parsed.code
        : undefined;
    throw new ApiError(message, response.status, code);
  }

  return parsed as ApiResponse<T>;
}
