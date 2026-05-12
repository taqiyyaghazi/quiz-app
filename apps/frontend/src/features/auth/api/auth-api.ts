import { RegisterValues } from "../types/auth-types";

export const registerUser = async (values: RegisterValues) => {
  const response = await fetch(`${import.meta.env.VITE_API_URL}/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(values),
  });

  if (!response.ok) {
    const error = await response.json();
    throw error;
  }

  if (response.status === 201) {
    return null;
  }

  return response.json();
};
