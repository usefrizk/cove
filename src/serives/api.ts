import axios, { AxiosError } from "axios";

/** Base URL of the backend API, kept in one place for every service. */
export const API_URL = "https://route-posts.routemisr.com";

const api = axios.create({ baseURL: API_URL });

/**
 * Every request carries the token saved at sign-in, so the services below
 * never repeat the Authorization header by hand.
 */
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("UserToken");
  const tokenType = localStorage.getItem("TokenType") || "Bearer";

  if (token) {
    config.headers.Authorization = `${tokenType} ${token}`;
  }

  return config;
});

/** An expired / rejected token sends the user back to the sign-in screen. */
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (
      error.response?.status === 401 &&
      localStorage.getItem("UserToken") &&
      !window.location.pathname.startsWith("/login")
    ) {
      localStorage.removeItem("UserToken");
      localStorage.removeItem("TokenType");
      localStorage.removeItem("UserData");
      window.location.assign(`${import.meta.env.BASE_URL}login`);
    }

    return Promise.reject(error);
  },
);

/** Turns any API / network failure into one readable line for a toast. */
export function getApiError(
  error: unknown,
  fallback = "Something went wrong. Please try again.",
): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | { message?: string; errors?: string }
      | undefined;

    return data?.message || data?.errors || error.message || fallback;
  }

  if (error instanceof Error && error.message) return error.message;

  return fallback;
}

export default api;
