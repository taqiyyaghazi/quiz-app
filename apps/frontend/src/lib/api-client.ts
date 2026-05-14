import { CONFIG, HTTP_STATUS } from "@/config";

interface ApiClientOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  responseType?: "json" | "blob";
}

export interface ApiError {
  message?: string;
  code?: string;
  statusCode?: number;
}

export async function apiClient<T>(
  endpoint: string,
  options: ApiClientOptions = {},
): Promise<T> {
  const { body, headers, responseType = "json", ...customConfig } = options;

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

    const isPublicRoute = ["/", "/auth/register"].includes(
      window.location.pathname,
    );

    if (
      response.status === HTTP_STATUS.UNAUTHORIZED &&
      error.code === "UNAUTHORIZED" &&
      !isPublicRoute
    ) {
      const returnTo = window.location.pathname;
      window.location.href = `/?expired=true&returnTo=${encodeURIComponent(returnTo)}`;
      return new Promise(() => {}) as unknown as T;
    }

    throw error;
  }

  if (responseType === "blob") {
    return (await response.blob()) as unknown as T;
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
