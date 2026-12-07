import { apiRequest } from './client';

export interface TherapistUser {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  name: string;
  phone_number: string;
  is_verified: boolean;
  verified_at?: string | null;
}

export interface TherapistRegisterInput {
  name: string;
  email: string;
  phone_number: string;
  password: string;
  confirm_password: string;
  otp_channel?: 'email' | 'phone';
}

export interface TherapistRegisterResponse {
  success: boolean;
  message: string;
  otp_channel: 'email' | 'phone';
  user: TherapistUser;
  debug_otp?: string;
}

export interface TherapistAuthResponse {
  success: boolean;
  message?: string;
  token: string;
  user: TherapistUser;
}

export interface TherapistCheckAuthResponse {
  success: boolean;
  is_verified: boolean;
  user: TherapistUser;
}

export interface TherapistDashboardResponse {
  therapist: TherapistUser;
}

export async function registerTherapist(
  input: TherapistRegisterInput
): Promise<TherapistRegisterResponse> {
  return apiRequest<TherapistRegisterResponse>('/therapist/register/', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function verifyTherapistOtp(input: {
  email: string;
  otp: string;
}): Promise<TherapistAuthResponse> {
  return apiRequest<TherapistAuthResponse>('/therapist/verify-otp/', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function resendTherapistOtp(input: {
  email: string;
  channel?: 'email' | 'phone';
}): Promise<{ success: boolean; message: string; already_verified?: boolean; debug_otp?: string }> {
  return apiRequest('/therapist/resend-otp/', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function loginTherapist(input: {
  email: string;
  password: string;
}): Promise<TherapistAuthResponse> {
  return apiRequest<TherapistAuthResponse>('/therapist/login/', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function logoutTherapist(): Promise<void> {
  try {
    await apiRequest('/therapist/logout/', { method: 'POST' });
  } finally {
    localStorage.removeItem('theralink_therapist_token');
    localStorage.removeItem('theralink_therapist_email');
  }
}

export async function checkTherapistAuth(): Promise<TherapistCheckAuthResponse> {
  return apiRequest<TherapistCheckAuthResponse>('/therapist/check-auth/', {
    method: 'GET',
  });
}

export async function getTherapistDashboard(): Promise<TherapistDashboardResponse> {
  return apiRequest<TherapistDashboardResponse>('/therapist/dashboard/', {
    method: 'GET',
  });
}
