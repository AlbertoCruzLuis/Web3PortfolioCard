export function buildUrl(baseUrl: string, query?: Record<string, any>): string {
  if (!query) return baseUrl;

  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      params.append(key, String(value));
    }
  });

  return `${baseUrl}?${params.toString()}`;
}
