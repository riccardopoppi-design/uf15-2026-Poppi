export type UserRole = 'DOC' | 'INF' | 'AMM';

export interface StaffMember {
  id: number;
  username: string;
  role: UserRole;
  isActive: boolean;
}

export interface UsernameAvailabilityRes {
  available: boolean;
}

export interface CreateStaffDTO {
  username: string;
  password: string;
  role: UserRole;
}