import { CONFIG, HTTP_STATUS } from "@/config";

interface ApiClientOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
}

export async function apiClient<T>(
  endpoint: string,
  options: ApiClientOptions = {},
): Promise<T> {
  const { body, headers, ...customConfig } = options;

  const config: RequestInit = {
    method: body ? "POST" : "GET",
    ...customConfig,
    headers: {
      "Content-Type": "application/json",
      ...headers,
    } as Record<string, string>,
    credentials: "include",
  };

  if (body !== undefined) {
    config.body = JSON.stringify(body);
  }

  const response = await fetch(`${CONFIG.apiUrl}${endpoint}`, config);

  if (!response.ok) {
    const error = await response.json().catch(() => ({
      message: "An unexpected error occurred.",
    }));
    throw error;
  }

  if (
    response.status === HTTP_STATUS.OK ||
    response.status === HTTP_STATUS.CREATED ||
    response.status === 204
  ) {
    const text = await response.text();
    if (!text) {
      return null as unknown as T;
    }
    try {
      const parsed = JSON.parse(text);
      if (parsed && typeof parsed === "object" && "result" in parsed) {
        return parsed.result as T;
      }
      return parsed as T;
    } catch {
      return null as unknown as T;
    }
  }

  try {
    const parsed = await response.json();
    if (parsed && typeof parsed === "object" && "result" in parsed) {
      return parsed.result as T;
    }
    return parsed as T;
  } catch {
    return null as unknown as T;
  }
}
