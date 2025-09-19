export interface HttpClient {
  request<R>(url: string, options: FetchOptions): Promise<R | null>;
}

type HTTPMethod = "GET" | "POST" | "PUT" | "DELETE";

export interface FetchOptions {
  method?: HTTPMethod;
  body?: unknown;
  query?: Record<string, any>;
  headers?: HeadersInit;
  signal?: AbortSignal;
}
