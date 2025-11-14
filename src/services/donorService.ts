import { donorApi } from '../lib/api';
import type { Donor, BloodGroup } from '../types';

// Input shape expected by the backend for creating a donor
export type CreateDonorInput = {
  name: string;
  age: number;
  gender: 'male' | 'female' | 'other';
  bloodGroup: BloodGroup;
  phoneNumber: string;
  email: string;
  address: string;
  latitude: number;
  longitude: number;
};

export const addDonor = async (donor: CreateDonorInput): Promise<Donor> => {
  try {
    return await donorApi.createDonor(donor);
  } catch (error: unknown) {
    if (error instanceof Error) {
      console.error('Error adding donor:', error);
      throw new Error(`Failed to add donor: ${error.message}`);
    } else {
      console.error('Unknown error adding donor:', error);
      throw new Error('Failed to add donor: Unknown error');
    }
  }
};

export const getDonorsByBloodGroup = async (
  bloodGroup: BloodGroup,
  latitude?: number,
  longitude?: number,
  range?: number
): Promise<Donor[]> => {
  try {
    const response = await donorApi.getDonorsByBloodGroup(bloodGroup, latitude, longitude, range);
    return response; // Directly return the response if it's already an array of donors
  } catch (error) {
    throw new Error('Failed to fetch donors');
  }
};

export const getAllDonors = async (): Promise<Donor[]> => {
  try {
    return await donorApi.getAllDonors();
  } catch (error) {
    throw new Error('Failed to fetch donors');
  }
};

export const getDonorByEmail = async (email: string): Promise<Donor | null> => {
  try {
    const donors = await donorApi.getAllDonors();
    const match = donors.find((d) => d.email?.toLowerCase() === email.toLowerCase());
    return match || null;
  } catch (error) {
    throw new Error('Failed to fetch donor by email');
  }
};

export const updateDonorAvailability = async (
  id: string,
  isAvailable: boolean,
  lastDonation?: string
): Promise<Donor> => {
  try {
    return await donorApi.updateDonorAvailability(id, { isAvailable, lastDonation });
  } catch (error) {
    throw new Error('Failed to update donor availability');
  }
};