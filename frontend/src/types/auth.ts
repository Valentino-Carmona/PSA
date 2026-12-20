export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  // TODO: Add user details if backend returns them later
}
