import type { StaffRole } from "../types";

export const STAFF_AUTH_STORAGE_KEY = "finago.staff-auth";

export interface StaffAuthSession {
  accessToken: string;
  username: string;
  role: StaffRole;
  expiresAtUtc: string;
}

function isStaffRole(value: unknown): value is StaffRole {
  return value === "Staff" || value === "Admin";
}

function isValidSession(value: unknown): value is StaffAuthSession {
  if (!value || typeof value !== "object") {
    return false;
  }

  const session = value as Partial<StaffAuthSession>;
  return (
    typeof session.accessToken === "string" &&
    typeof session.username === "string" &&
    isStaffRole(session.role) &&
    typeof session.expiresAtUtc === "string"
  );
}

export function loadStaffAuthSession(): StaffAuthSession | null {
  if (typeof window === "undefined") {
    return null;
  }

  const rawValue = window.localStorage.getItem(STAFF_AUTH_STORAGE_KEY);
  if (!rawValue) {
    return null;
  }

  try {
    const parsedValue: unknown = JSON.parse(rawValue);
    if (!isValidSession(parsedValue)) {
      window.localStorage.removeItem(STAFF_AUTH_STORAGE_KEY);
      return null;
    }

    const expiresAt = Date.parse(parsedValue.expiresAtUtc);
    if (Number.isNaN(expiresAt) || expiresAt <= Date.now()) {
      window.localStorage.removeItem(STAFF_AUTH_STORAGE_KEY);
      return null;
    }

    return parsedValue;
  } catch {
    window.localStorage.removeItem(STAFF_AUTH_STORAGE_KEY);
    return null;
  }
}

export function saveStaffAuthSession(session: StaffAuthSession): void {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(STAFF_AUTH_STORAGE_KEY, JSON.stringify(session));
}

export function clearStaffAuthSession(): void {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem(STAFF_AUTH_STORAGE_KEY);
}
