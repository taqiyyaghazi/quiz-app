import { CONFIG, HTTP_STATUS } from "@/config";
import { RegisterValues, LoginValues } from "../types/auth-types";

export const registerUser = async (values: RegisterValues) => {
  const response = await fetch(`${CONFIG.apiUrl}/auth/register`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(values),
  });

  if (!response.ok) {
    const error = await response.json();
    throw error;
  }

  if (response.status === HTTP_STATUS.CREATED) {
    return null;
  }

  return response.json();
};

export const loginUser = async (values: LoginValues) => {
  const response = await fetch(`${CONFIG.apiUrl}/auth/login`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(values),
  });

  if (!response.ok) {
    const error = await response.json();
    throw error;
  }

  if (response.status === HTTP_STATUS.OK) {
    return null;
  }

  return response.json();
};

export const getMe = async () => {
  const response = await fetch(`${CONFIG.apiUrl}/auth/me`, {
    method: "GET",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    const error = await response.json();
    throw error;
  }

  return response.json();
};

export const logoutUser = async () => {
  const response = await fetch(`${CONFIG.apiUrl}/auth/logout`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    const error = await response.json();
    throw error;
  }

  if (response.status === HTTP_STATUS.OK) {
    return null;
  }

  return response.json();
};
