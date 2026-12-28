
import type {
  RegisterInput,
  LoginInput,
  ChangePasswordInput,
} from "./auth.types.js";

function getBody(body: unknown): Record<string, unknown> {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new Error("Invalid request body.");
  }

  return body as Record<string, unknown>;
}

function isValidEmail(email: string): boolean {
  return (
    email.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  );
}

function validatePassword(password: string): void {
  if (password.length < 8) {
    throw new Error(
      "Password must contain at least 8 characters.",
    );
  }

  if (Buffer.byteLength(password, "utf8") > 72) {
    throw new Error("Password must not exceed 72 bytes.");
  }

  if (
    !/[A-Z]/.test(password) ||
    !/[a-z]/.test(password) ||
    !/[0-9]/.test(password)
  ) {
    throw new Error(
      "Password must contain uppercase, lowercase and numeric characters.",
    );
  }
}

export function validateRegister(body: unknown): RegisterInput {
  const data = getBody(body);
  const { name, email, password } = data;

  if (
    typeof name !== "string" ||
    name.trim().length < 2 ||
    name.trim().length > 100
  ) {
    throw new Error("Name must contain 2 to 100 characters.");
  }

  if (
    typeof email !== "string" ||
    !isValidEmail(email.trim())
  ) {
    throw new Error("Please enter a valid email address.");
  }

  if (typeof password !== "string") {
    throw new Error("Password is required.");
  }

  validatePassword(password);

  return {
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password,
  };
}

export function validateLogin(body: unknown): LoginInput {
  const data = getBody(body);
  const { email, password } = data;

  if (
    typeof email !== "string" ||
    !isValidEmail(email.trim())
  ) {
    throw new Error("Please enter a valid email address.");
  }

  if (
    typeof password !== "string" ||
    !password ||
    Buffer.byteLength(password, "utf8") > 72
  ) {
    throw new Error("Invalid password.");
  }

  return {
    email: email.trim().toLowerCase(),
    password,
  };
}

export function validateChangePassword(
  body: unknown,
): ChangePasswordInput {
  const data = getBody(body);
  const { currentPassword, newPassword } = data;

  if (
    typeof currentPassword !== "string" ||
    !currentPassword ||
    Buffer.byteLength(currentPassword, "utf8") > 72
  ) {
    throw new Error("Current password is required.");
  }

  if (typeof newPassword !== "string") {
    throw new Error("New password is required.");
  }

  validatePassword(newPassword);

  if (currentPassword === newPassword) {
    throw new Error(
      "New password must be different from the current password.",
    );
  }

  return {
    currentPassword,
    newPassword,
  };
}
