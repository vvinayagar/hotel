import axios from "axios";
import type {
  ApproveMembershipRequest,
  AvailabilityResponse,
  BookingDetails,
  BookingListItem,
  CustomerLookup,
  CustomerMembership,
  CreateBookingRequest,
  CreateRoomCategoryRequest,
  CreateRoomRequest,
  CreateStaffUserRequest,
  LoyaltyCustomer,
  RecordBookingPaymentRequest,
  RoomCategory,
  RoomHistoryItem,
  RoomManagement,
  StaffDashboard,
  StaffLoginRequest,
  StaffLoginResponse,
  StaffUser,
  UpdateRoomBlockRequest,
  UpdateRoomPricingRequest,
} from "../types";

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:5265";

const apiClient = axios.create({
  baseURL: apiBaseUrl,
  timeout: 15000,
});

export function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const payload = error.response?.data as { message?: string } | undefined;
    if (payload?.message) {
      return payload.message;
    }

    if (error.message) {
      return error.message;
    }
  }

  return "Unexpected error.";
}

function buildStaffAuthHeaders(accessToken?: string) {
  return accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined;
}

export async function getRoomCategories(): Promise<RoomCategory[]> {
  const response = await apiClient.get<RoomCategory[]>("/api/rooms/categories");
  return response.data;
}

export async function getAvailability(params: {
  checkInDate: string;
  checkOutDate: string;
  categoryId?: number;
}): Promise<AvailabilityResponse> {
  const response = await apiClient.get<AvailabilityResponse>("/api/rooms/availability", { params });
  return response.data;
}

export async function createBooking(payload: CreateBookingRequest): Promise<BookingDetails> {
  const response = await apiClient.post<BookingDetails>("/api/bookings", payload);
  return response.data;
}

export async function lookupCustomerByIdentification(
  identificationNo: string,
): Promise<CustomerLookup | null> {
  try {
    const response = await apiClient.get<CustomerLookup>(
      `/api/customers/lookup/${encodeURIComponent(identificationNo)}`,
    );
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      return null;
    }

    throw error;
  }
}

export async function loginStaff(payload: StaffLoginRequest): Promise<StaffLoginResponse> {
  const response = await apiClient.post<StaffLoginResponse>("/api/staff/login", payload);
  return response.data;
}

export async function getStaffDashboard(date?: string, accessToken?: string): Promise<StaffDashboard> {
  const response = await apiClient.get<StaffDashboard>("/api/staff/dashboard", {
    params: date ? { date } : undefined,
    headers: buildStaffAuthHeaders(accessToken),
  });
  return response.data;
}

export async function getRoomHistory(roomId: number, accessToken?: string): Promise<RoomHistoryItem[]> {
  const response = await apiClient.get<RoomHistoryItem[]>(`/api/rooms/${roomId}/history`, {
    headers: buildStaffAuthHeaders(accessToken),
  });
  return response.data;
}

export async function getBookings(
  accessToken?: string,
  params?: { from?: string; to?: string; source?: string },
): Promise<BookingListItem[]> {
  const response = await apiClient.get<BookingListItem[]>("/api/bookings", {
    params,
    headers: buildStaffAuthHeaders(accessToken),
  });
  return response.data;
}

export async function searchBookings(
  accessToken: string | undefined,
  params: { phone?: string; identificationNo?: string; source?: string },
): Promise<BookingListItem[]> {
  const response = await apiClient.get<BookingListItem[]>("/api/bookings/search", {
    params,
    headers: buildStaffAuthHeaders(accessToken),
  });
  return response.data;
}

export async function cancelBooking(
  bookingId: number,
  reason: string | undefined,
  accessToken?: string,
): Promise<BookingDetails> {
  const response = await apiClient.post<BookingDetails>(
    `/api/bookings/${bookingId}/cancel`,
    reason?.trim() ? { reason: reason.trim() } : {},
    {
      headers: buildStaffAuthHeaders(accessToken),
    },
  );

  return response.data;
}

export async function recordBookingPayment(
  bookingId: number,
  payload: RecordBookingPaymentRequest,
  accessToken?: string,
): Promise<BookingDetails> {
  const response = await apiClient.post<BookingDetails>(`/api/bookings/${bookingId}/payment`, payload, {
    headers: buildStaffAuthHeaders(accessToken),
  });

  return response.data;
}

export async function getRoomsForManagement(accessToken?: string): Promise<RoomManagement[]> {
  const response = await apiClient.get<RoomManagement[]>("/api/rooms/manage", {
    headers: buildStaffAuthHeaders(accessToken),
  });
  return response.data;
}

export async function createRoomCategory(
  payload: CreateRoomCategoryRequest,
  accessToken?: string,
): Promise<RoomCategory> {
  const response = await apiClient.post<RoomCategory>("/api/rooms/categories", payload, {
    headers: buildStaffAuthHeaders(accessToken),
  });
  return response.data;
}

export async function createRoom(payload: CreateRoomRequest, accessToken?: string): Promise<RoomManagement> {
  const response = await apiClient.post<RoomManagement>("/api/rooms", payload, {
    headers: buildStaffAuthHeaders(accessToken),
  });
  return response.data;
}

export async function updateRoomPricing(
  roomId: number,
  payload: UpdateRoomPricingRequest,
  accessToken?: string,
): Promise<RoomManagement> {
  const response = await apiClient.put<RoomManagement>(`/api/rooms/${roomId}/pricing`, payload, {
    headers: buildStaffAuthHeaders(accessToken),
  });
  return response.data;
}

export async function updateRoomBlock(
  roomId: number,
  payload: UpdateRoomBlockRequest,
  accessToken?: string,
): Promise<RoomManagement> {
  const response = await apiClient.put<RoomManagement>(`/api/rooms/${roomId}/block`, payload, {
    headers: buildStaffAuthHeaders(accessToken),
  });
  return response.data;
}

export async function getStaffUsers(accessToken?: string): Promise<StaffUser[]> {
  const response = await apiClient.get<StaffUser[]>("/api/staff/users", {
    headers: buildStaffAuthHeaders(accessToken),
  });
  return response.data;
}

export async function createStaffUser(
  payload: CreateStaffUserRequest,
  accessToken?: string,
): Promise<StaffUser> {
  const response = await apiClient.post<StaffUser>("/api/staff/users", payload, {
    headers: buildStaffAuthHeaders(accessToken),
  });
  return response.data;
}

export async function getLoyaltyCustomers(accessToken?: string): Promise<LoyaltyCustomer[]> {
  const response = await apiClient.get<LoyaltyCustomer[]>("/api/customers/loyalty", {
    headers: buildStaffAuthHeaders(accessToken),
  });
  return response.data;
}

export async function getPendingMembershipRequests(accessToken?: string): Promise<CustomerMembership[]> {
  const response = await apiClient.get<CustomerMembership[]>("/api/customers/loyalty/requests", {
    headers: buildStaffAuthHeaders(accessToken),
  });
  return response.data;
}

export async function getMembershipByIdentification(
  identificationNo: string,
  accessToken?: string,
): Promise<CustomerMembership> {
  const response = await apiClient.get<CustomerMembership>(
    `/api/customers/loyalty/${encodeURIComponent(identificationNo)}`,
    {
      headers: buildStaffAuthHeaders(accessToken),
    },
  );
  return response.data;
}

export async function approveMembership(
  payload: ApproveMembershipRequest,
  accessToken?: string,
): Promise<CustomerMembership> {
  const response = await apiClient.post<CustomerMembership>("/api/customers/loyalty/approve", payload, {
    headers: buildStaffAuthHeaders(accessToken),
  });
  return response.data;
}
