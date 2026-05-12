import { apiClient } from "@/lib/api-client";
import { RegisterValues, LoginValues, User } from "../types/auth-types";

export const registerUser = async (values: RegisterValues) => {
  return apiClient<null>("/auth/register", {
    method: "POST",
    body: values,
  });
};

export const loginUser = async (values: LoginValues) => {
  return apiClient<null>("/auth/login", {
    method: "POST",
    body: values,
  });
};

export const getMe = async () => {
  return apiClient<User>("/auth/me", {
    method: "GET",
  });
};

export const logoutUser = async () => {
  return apiClient<null>("/auth/logout", {
    method: "POST",
  });
};

