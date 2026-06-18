export interface Booking {
  _id?: string;
  id?: string;
  packageId?: string;
  packageTitle?: string;
  userId?: string;
  userName?: string;
  userEmail?: string;
  userPhone?: string;
  travelers?: number;
  totalPrice?: number;
  bookingDate?: Date;
  travelDate?: Date;
  travelMethod?: string;
  status?: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  specialRequests?: string;
  paymentStatus?: 'pending' | 'paid' | 'refunded';
  createdAt?: Date;
  updatedAt?: Date;

  // Backend fields (server/models/Booking.js)
  user?: any;
  package?: any;
  totalAmount?: number;
  subject?: string;
  message?: string;
  contactInfo?: {
    name?: string;
    email?: string;
    phone?: string;
  };
}
