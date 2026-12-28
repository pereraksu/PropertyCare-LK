export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  createdAt?: string;
  lastLogin?: string | null;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  isAuthenticated: boolean;
  error: string | null;

  login: (
    credentials: LoginCredentials
  ) => Promise<void>;

  logout: () => Promise<void>;

  refreshUser: () => Promise<void>;
}