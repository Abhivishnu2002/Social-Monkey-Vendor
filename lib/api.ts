/**
 * Central API utility for Social Monkey Vendor Portal.
 * All requests go to the production Django REST backend.
 */

export const BASE_URL = "https://api.social-monkey.com/restaurant";

// ─── Token helpers ────────────────────────────────────────────────────────────

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("sm_vendor_token");
}

export function setToken(token: string): void {
  localStorage.setItem("sm_vendor_token", token);
}

export function clearToken(): void {
  localStorage.removeItem("sm_vendor_token");
  localStorage.removeItem("sm_vendor_restaurant");
}

// ─── Session helpers ──────────────────────────────────────────────────────────

export interface RestaurantSession {
  id: number;
  name: string;
  image: string;
  phone_number: string;
  owner_name: string;
  food_type: string | null;
  average_bill_for_two: string | null;
  location: string;
  map_link: string;
}

export function saveSession(token: string, restaurant: RestaurantSession): void {
  localStorage.setItem("sm_vendor_token", token);
  localStorage.setItem("sm_vendor_restaurant", JSON.stringify(restaurant));
}

export function getSession(): { token: string | null; restaurant: RestaurantSession | null } {
  if (typeof window === "undefined") return { token: null, restaurant: null };
  const token = localStorage.getItem("sm_vendor_token");
  const raw = localStorage.getItem("sm_vendor_restaurant");
  const restaurant = raw ? (JSON.parse(raw) as RestaurantSession) : null;
  return { token, restaurant };
}

export function clearSession(): void {
  localStorage.removeItem("sm_vendor_token");
  localStorage.removeItem("sm_vendor_restaurant");
}

// ─── Core fetch wrapper ────────────────────────────────────────────────────────

interface FetchOptions extends RequestInit {
  isFormData?: boolean; // if true, don't set Content-Type (let browser set multipart boundary)
}

export async function apiFetch<T = unknown>(
  path: string,
  options: FetchOptions = {}
): Promise<T> {
  const token = getToken();
  const { isFormData, ...rest } = options;

  const headers: HeadersInit = {
    ...(token ? { Authorization: `Token ${token}` } : {}),
    ...(!isFormData ? { "Content-Type": "application/json" } : {}),
    ...(rest.headers ?? {}),
  };

  const response = await fetch(`${BASE_URL}${path}`, {
    ...rest,
    headers,
  });

  if (!response.ok) {
    // Try to extract error message from the response
    let errorMsg = `Error ${response.status}`;
    try {
      const errData = await response.json();
      // DRF often returns {"error": "..."} or {"field": ["msg"]}
      if (errData && typeof errData === "object") {
        const messages = Object.entries(errData)
          .map(([key, val]) => {
            if (Array.isArray(val)) return `${key}: ${val.join(", ")}`;
            if (typeof val === "string") return key === "error" ? val : `${key}: ${val}`;
            return `${key}: ${JSON.stringify(val)}`;
          })
          .join(" | ");
        errorMsg = messages || errorMsg;
      }
    } catch {
      // ignore parse errors
    }
    throw new Error(errorMsg);
  }

  // Handle 204 No Content
  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}
