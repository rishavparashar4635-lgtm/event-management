
export type UserRole = "customer" | "venue_owner" | "service_provider";

export interface User {
  id: string;
  username: string;
  email: string;
  fullName: string;
  phone?: string;
  address?: string;
  role: UserRole;
  avatar?: string;
  memberSince?: string;
  eventsBooked?: number;
}

export interface Venue {
  id: string;
  name: string;
  description: string;
  location: string;
  capacity: number;
  price: number;
  ownerId: string;
  images: string[];
  amenities: string[];
  availableDates: string[];
}

export interface Service {
  id: string;
  name: string;
  category: "catering" | "photography" | "music" | "decoration" | "other";
  description: string;
  providerId: string;
  price: number;
  minCapacity: number;
  maxCapacity: number;
  location: string;
  images: string[];
  availableDates: string[]; // Added field for date filtering
  preferredLocations: string[]; // Added field for location filtering
}

export interface EventPackage {
  id: string;
  name: string;
  description: string;
  price: number;
  services: string[];
  suggestedVenues: string[];
  minCapacity: number;
  maxCapacity: number;
}

export type PaymentStatus = "pending" | "advance_paid" | "fully_paid" | "refunded";

export interface Event {
  id: string;
  name: string;
  type: string;
  date: string;
  time: string;
  location: string;
  guestCount: number;
  customerId: string;
  venueId: string;
  venueName?: string;
  serviceIds: string[];
  services?: string[];
  status: "pending" | "confirmed" | "completed" | "cancelled";
  totalPrice: number;
  advanceAmount?: number; // 50% of totalPrice
  balanceAmount?: number; // Remaining 50%
  paymentStatus?: PaymentStatus; // Advanced payment tracking
  advancePaymentDate?: string; // When advance was paid
  balancePaymentDate?: string; // When balance was paid (if applicable)
  feedback?: string;
  rating?: number;
}
