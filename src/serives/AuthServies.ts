import type React from "react";
import toast from "react-hot-toast";
import type { NavigateFunction } from "react-router-dom";
import api, { getApiError } from "./api";
import type { IApiResponse, IAuthData } from "../types/postsType";

/** Saves the token + the signed-in user so a refresh keeps the session. */
export function saveSession(data: IAuthData): void {
  localStorage.setItem("UserToken", data.token);
  localStorage.setItem("TokenType", data.tokenType || "Bearer");
  localStorage.setItem("UserData", JSON.stringify(data.user));
  window.dispatchEvent(new Event("auth:changed"));
}

export function clearSession(): void {
  localStorage.removeItem("UserToken");
  localStorage.removeItem("TokenType");
  localStorage.removeItem("UserData");
}

export default async function RegisterData(
  userdata: Record<string, unknown>,
  setIsloading: React.Dispatch<React.SetStateAction<boolean>>,
  navigate: NavigateFunction,
): Promise<IAuthData | undefined> {
  try {
    setIsloading(true);
    const result = await api.post<IApiResponse<IAuthData>>(
      "/users/signup",
      userdata,
    );

    if (result.data.success) {
      toast.success("🎉 Welcome aboard! Your account has been created.");
      navigate("/login");
    }

    return result.data.data;
  } catch (error) {
    toast.error(getApiError(error, "Account was not created. Please try again."));
  } finally {
    setIsloading(false);
  }
}

export async function LoginData(
  data: { email: string; password: string },
  nav: NavigateFunction,
  setIsLoginloading: React.Dispatch<React.SetStateAction<boolean>>,
): Promise<void> {
  try {
    setIsLoginloading(true);
    const result = await api.post<IApiResponse<IAuthData>>(
      "/users/signin",
      data,
    );

    if (result.data.success) {
      saveSession(result.data.data);
      toast.success("🎉 Welcome back!");
      nav("/");
    }
  } catch (error) {
    toast.error(getApiError(error, "Email or password is not correct."));
  } finally {
    setIsLoginloading(false);
  }
}

export function logout(): void {
  clearSession();
}
