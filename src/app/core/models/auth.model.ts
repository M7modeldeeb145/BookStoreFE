export type UserRole = 'Admin' | 'Customer';

export interface UserDto {
  id: number;
  fullName: string;
  email: string;
  phoneNumber?: string;
  role: UserRole;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  expiresAt: string;
  user: UserDto;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
  phoneNumber?: string;
}

export interface UpdateProfileRequest {
  fullName: string;
  phoneNumber?: string;
}
