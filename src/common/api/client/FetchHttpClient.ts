import { ErrorHandlerStrategy } from "../error/ErrorHandlerStrategy";
import { FetchOptions, HttpClient } from "./HttpClient";

export class FetchHttpClient implements HttpClient {
  constructor(private readonly errorHandler: ErrorHandlerStrategy) {}

  async request<R>(
    url: string,
    { method = "GET", body, headers, signal }: FetchOptions
  ): Promise<R | null> {
    try {
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          ...headers,
        },
        body: body ? JSON.stringify(body) : undefined,
        signal,
      });

      if (res.status === 204 || res.headers.get("Content-Length") === "0")
        return null;

      if (!res.ok) {
        const contentType = res.headers.get("Content-Type") || "";
        const errorText = contentType.includes("application/json")
          ? JSON.stringify(await res.json().catch(() => ({})))
          : await res.text().catch(() => "Unknown error");
        throw new Error(`Request failed: ${res.status} - ${errorText}`);
      }

      return await res.json().catch(() => null);
    } catch (error) {
      this.errorHandler.handle(error);
      throw error;
    }
  }
}
