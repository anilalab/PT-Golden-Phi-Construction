// Purely in-memory admin session token holder (never written to localStorage/sessionStorage)
let currentAuthToken: string | null = null;

export function setInMemoryAuthToken(token: string | null): void {
  currentAuthToken = token;
}

export function getInMemoryAuthToken(): string | null {
  return currentAuthToken;
}

export function getAuthHeaders(): Record<string, string> {
  return currentAuthToken
    ? {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${currentAuthToken}`,
      }
    : {
        'Content-Type': 'application/json',
      };
}
