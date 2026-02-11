export type BookingSource = "Website" | "Phone" | "ThirdParty" | "FrontDesk";
export type StaffRole = "Staff" | "Admin";

export interface RoomCategory {
  id: number;
  name: string;
  description: string;
  baseRatePerNight: number;
  maxGuests: number;
  roomCount: number;
}

export interface RoomAvailability {
  roomId: number;
  roomNumber: string;
  floor: number;
  categoryId: number;
  categoryName: string;
  maxGuests: number;
  ratePerNight: number;
}

export interface AvailabilityResponse {
  checkInDate: string;
  checkOutDate: string;
  nights: number;
  totalAvailable: number;
  rooms: RoomAvailability[];
}

export interface CreateBookingRequest {
  fullName: string;
  email: string;
  phone: string;
  identificationNo: string;
  isLoyaltyMember: boolean;
  loyaltyPointsToRedeem: number;
  checkInDate: string;
  checkOutDate: string;
  guests: number;
  source: BookingSource;
  categoryId?: number;
  roomId?: number;
  notes?: string;
}

export interface BookingDetails {
  bookingId: number;
  status: string;
  checkInDate: string;
  checkOutDate: string;
  nights: number;
  guests: number;
  totalAmount: number;
  loyaltyPointsRedeemed: number;
  loyaltyPointsEarned: number;
  paymentStatus: string;
  amountPaid: number;
  paymentReference?: string;
  paymentUpdatedAtUtc?: string;
  source: string;
  createdAtUtc: string;
  cancelledAtUtc?: string;
  roomId: number;
  roomNumber: string;
  roomCategory: string;
  customerId: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerIdentificationNo: string;
  isLoyaltyMember: boolean;
  loyaltyPoints: number;
  notes?: string;
}

export interface BookingListItem {
  bookingId: number;
  status: string;
  checkInDate: string;
  checkOutDate: string;
  guests: number;
  totalAmount: number;
  loyaltyPointsRedeemed: number;
  paymentStatus: string;
  amountPaid: number;
  source: string;
  roomId: number;
  roomNumber: string;
  roomCategory: string;
  customerId: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerIdentificationNo: string;
  createdAtUtc: string;
}

export interface RoomHistoryItem {
  occurredAtUtc: string;
  eventType: string;
  details: string;
  bookingId?: number;
  customerId?: number;
  customerName?: string;
}

export interface RoomStatus {
  roomId: number;
  roomNumber: string;
  category: string;
  status: string;
  blockReason?: string;
  guestName?: string;
  checkInDate?: string;
  checkOutDate?: string;
}

export interface StaffDashboard {
  date: string;
  totalRooms: number;
  occupiedRooms: number;
  availableRooms: number;
  blockedRooms: number;
  checkInsToday: number;
  checkOutsToday: number;
  occupancyRate: number;
  rooms: RoomStatus[];
  recentBookings: BookingListItem[];
  recentAuditEvents: RoomHistoryItem[];
}

export interface StaffLoginRequest {
  username: string;
  password: string;
}

export interface StaffLoginResponse {
  accessToken: string;
  tokenType: string;
  expiresAtUtc: string;
  username: string;
  role: StaffRole;
}

export interface StaffUser {
  id: number;
  username: string;
  role: StaffRole;
  isActive: boolean;
  createdAtUtc: string;
}

export interface CreateStaffUserRequest {
  username: string;
  password: string;
  isActive: boolean;
}

export interface RoomManagement {
  roomId: number;
  roomNumber: string;
  floor: number;
  categoryId: number;
  categoryName: string;
  baseRatePerNight: number;
  pricePerNight?: number;
  discountPercent: number;
  effectiveRatePerNight: number;
  isBlocked: boolean;
  blockReason?: string;
}

export interface CreateRoomCategoryRequest {
  name: string;
  description: string;
  baseRatePerNight: number;
  maxGuests: number;
}

export interface CreateRoomRequest {
  number: string;
  floor: number;
  roomCategoryId: number;
  pricePerNight?: number;
  discountPercent: number;
}

export interface UpdateRoomPricingRequest {
  pricePerNight?: number;
  discountPercent: number;
}

export interface UpdateRoomBlockRequest {
  isBlocked: boolean;
  reason?: string;
}

export interface RecordBookingPaymentRequest {
  amountPaid: number;
  loyaltyPointsToRedeem: number;
  paymentReference?: string;
}

export interface LoyaltyCustomer {
  customerId: number;
  fullName: string;
  email: string;
  phone: string;
  identificationNo: string;
  membershipApprovedAtUtc?: string;
  loyaltyPoints: number;
  totalBookings: number;
  lifetimeValue: number;
}

export interface CustomerLookup {
  customerId: number;
  fullName: string;
  email: string;
  phone: string;
  identificationNo: string;
  isLoyaltyMember: boolean;
  isLoyaltyPending: boolean;
  loyaltyPoints: number;
}

export interface CustomerMembership {
  customerId: number;
  fullName: string;
  email: string;
  phone: string;
  identificationNo: string;
  isLoyaltyMember: boolean;
  isMembershipApprovalPending: boolean;
  membershipFeePaid: number;
  membershipApprovedAtUtc?: string;
}

export interface ApproveMembershipRequest {
  identificationNo: string;
  amountPaid: number;
}
