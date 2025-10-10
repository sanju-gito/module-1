// src/types.ts
export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

export type UserRole = 'Admin' | 'User' | 'Editor' | 'Manager';

export interface UserFormData {
  name: string;
  email: string;
  role: UserRole;
}
