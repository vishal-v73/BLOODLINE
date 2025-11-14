import axios from 'axios';
import type { Donor, BloodGroup } from '../types';

// API Response Types
interface ServerResponse<T> {
  data: T;
  message?: string;
}

// API Configuration
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request interceptor - add Authorization header
api.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch (err) {
    // ignore localStorage errors
  }
  return config;
});

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Prefer server-provided `error` or `message` fields, fall back to axios message
    const serverData = error?.response?.data;
    const errorMessage = serverData?.error || serverData?.message || error?.message || 'An error occurred';
    throw new Error(errorMessage);
  }
);

// API methods
export const donorApi = {
  // Get all donors
  getAllDonors: async (): Promise<Donor[]> => {
    try {
      const response = await api.get<ServerResponse<Donor[]>>('/donors');
      return response.data.data;
    } catch (error) {
      throw error;
    }
  },

  // Get donors by blood group with optional location-based filtering
  getDonorsByBloodGroup: async (
    bloodGroup: BloodGroup,
    latitude?: number,
    longitude?: number,
    range?: number
  ): Promise<Donor[]> => {
    try {
      const params = new URLSearchParams();
      if (latitude !== undefined) params.append('latitude', latitude.toString());
      if (longitude !== undefined) params.append('longitude', longitude.toString());
      if (range !== undefined) params.append('range', range.toString());

      const response = await api.get<ServerResponse<Donor[]>>(
        `/donors/${bloodGroup}?${params.toString()}`
      );
      return response.data.data;
    } catch (error) {
      throw error;
    }
  },

  // Create new donor
  // Accept a plain object matching the server's expected donor fields
  createDonor: async (donor: Record<string, any>): Promise<Donor> => {
    try {
      const response = await api.post<ServerResponse<Donor>>('/donors', donor);
      return response.data.data;
    } catch (error) {
      throw error;
    }
  },

  // Update donor availability
  updateDonorAvailability: async (
    id: string,
    updateData: { isAvailable: boolean; lastDonation?: string }
  ): Promise<Donor> => {
    try {
      const response = await api.patch<ServerResponse<Donor>>(
        `/donors/${id}/availability`,
        updateData
      );
      return response.data.data;
    } catch (error) {
      throw error;
    }
  },

  // Delete donor
  deleteDonor: async (id: string): Promise<void> => {
    try {
      await api.delete(`/donors/${id}`);
    } catch (error) {
      throw error;
    }
  },

  // Get all donors for admin dashboard
  getAdminDonors: async (): Promise<Donor[]> => {
    try {
      const response = await api.get<ServerResponse<Donor[]>>('/donors/admin/my-donors');
      return response.data.data;
    } catch (error) {
      throw error;
    }
  },
};

export default api;
