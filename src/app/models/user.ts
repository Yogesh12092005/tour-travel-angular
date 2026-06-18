export interface User {
  _id?: string;
  id?: string;
  name: string;
  fullName?: string;
  email: string;
  phone?: string;
  mobile?: string;
  password?: string;
  role?: 'user' | 'admin';
  avatar?: string;
  createdAt?: string | Date;
  updatedAt?: string | Date;
  lastLogin?: string;
  totalBookings?: number;
}
