import React, { useState, useEffect } from 'react';
import { addDonor } from '../services/donorService';
import type { BloodGroup } from '../types';

// Form shape used in this component (DonorInput from types includes extra fields in the app
// and may not match the UI-only form shape). Keep a local form type to avoid type errors.
type FormData = {
  name: string;
  age: number;
  gender: 'male' | 'female' | 'other';
  bloodGroup: BloodGroup;
  phoneNumber: string;
  email: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
};
import { MapPin } from 'lucide-react';
import { Button } from './ui/Button';
import { Card } from './ui/Card';

const DonorRegistration = () => {
  const [formData, setFormData] = useState<FormData>({
    name: '',
    age: 18,
    gender: 'male',
    bloodGroup: 'A+',
    phoneNumber: '',
    email: '',
    address: '',
    latitude: null,
    longitude: null,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [locationLoading, setLocationLoading] = useState(true);

  // Capture user's location on component mount
  useEffect(() => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setFormData(prev => ({
            ...prev,
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          }));
          setLocationLoading(false);
        },
        (error) => {
          console.error('Location error:', error);
          setLocationLoading(false);
        },
        { enableHighAccuracy: true, timeout: 10000 }
      );
    } else {
      setLocationLoading(false);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccessMessage(null);

    try {
      // Validate location is available
      if (formData.latitude === null || formData.longitude === null) {
        throw new Error('Location is required. Please enable location access in your browser.');
      }

      // Cast to required type since we've validated non-null values above
      await addDonor({
        ...formData,
        latitude: formData.latitude,
        longitude: formData.longitude,
      });
      setSuccessMessage('Successfully registered as a donor!');
      setFormData({
        name: '',
        age: 18,
        gender: 'male',
        bloodGroup: 'A+',
        phoneNumber: '',
        email: '',
        address: '',
        latitude: formData.latitude,
        longitude: formData.longitude,
      });
    } catch (error) {
        // Show server / thrown error message when available to help user fix input (eg. duplicate email)
        const message = error instanceof Error ? error.message : String(error);
        setError(message || 'Failed to register as a donor. Please try again.');
        console.error('Error registering donor:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-900 sm:text-4xl">
            Register as a Blood Donor
          </h2>
          <p className="mt-3 text-xl text-gray-500">
            Join our community of life-savers
          </p>
        </div>

        <Card className="mt-10">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 gap-y-6 sm:grid-cols-2 sm:gap-x-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                  Full Name
                </label>
                <input
                  type="text"
                  id="name"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-red-500 focus:ring-red-500"
                />
              </div>

              <div>
                <label htmlFor="age" className="block text-sm font-medium text-gray-700">
                  Age
                </label>
                <input
                  type="number"
                  id="age"
                  required
                  min="18"
                  max="65"
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: parseInt(e.target.value) })}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-red-500 focus:ring-red-500"
                />
              </div>

              <div>
                <label htmlFor="gender" className="block text-sm font-medium text-gray-700">
                  Gender
                </label>
                <select
                  id="gender"
                  required
                  value={formData.gender}
                  onChange={(e) => setFormData({ ...formData, gender: e.target.value as 'male' | 'female' | 'other' })}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-red-500 focus:ring-red-500"
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label htmlFor="bloodGroup" className="block text-sm font-medium text-gray-700">
                  Blood Group
                </label>
                <select
                  id="bloodGroup"
                  required
                  value={formData.bloodGroup}
                  onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value as BloodGroup })}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-red-500 focus:ring-red-500"
                >
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="AB+">AB+</option>
                  <option value="AB-">AB-</option>
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                </select>
              </div>

              <div>
                <label htmlFor="phoneNumber" className="block text-sm font-medium text-gray-700">
                  Phone Number
                </label>
                <input
                  type="tel"
                  id="phoneNumber"
                  required
                  value={formData.phoneNumber}
                  onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-red-500 focus:ring-red-500"
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                  Email
                </label>
                <input
                  type="email"
                  id="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-red-500 focus:ring-red-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="address" className="block text-sm font-medium text-gray-700">
                  Address
                </label>
                <div className="mt-1 relative">
                  <textarea
                    id="address"
                    required
                    rows={3}
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-red-500 focus:ring-red-500"
                  />
                  <div className="absolute right-3 top-3 text-gray-400">
                    <MapPin className="h-5 w-5" />
                  </div>
                </div>
              </div>
            </div>

            {/* Location Status */}
            <div className={`rounded-md p-4 ${
              locationLoading 
                ? 'bg-blue-50 border border-blue-200' 
                : formData.latitude && formData.longitude
                ? 'bg-green-50 border border-green-200'
                : 'bg-yellow-50 border border-yellow-200'
            }`}>
              <div className="flex items-center gap-2">
                <MapPin className={`h-5 w-5 ${
                  locationLoading 
                    ? 'text-blue-600 animate-spin' 
                    : formData.latitude && formData.longitude
                    ? 'text-green-600'
                    : 'text-yellow-600'
                }`} />
                <div className="text-sm">
                  {locationLoading ? (
                    <span className="text-blue-700 font-medium">📍 Detecting your location...</span>
                  ) : formData.latitude && formData.longitude ? (
                    <span className="text-green-700 font-medium">
                      ✓ Location captured: ({formData.latitude.toFixed(4)}, {formData.longitude.toFixed(4)})
                    </span>
                  ) : (
                    <span className="text-yellow-700 font-medium">
                      ⚠ Location not available. Please enable location access in browser settings.
                    </span>
                  )}
                </div>
              </div>
            </div>

            {error && (
              <div className="rounded-md bg-red-50 p-4">
                <div className="text-sm text-red-700">{error}</div>
              </div>
            )}

            {successMessage && (
              <div className="rounded-md bg-green-50 p-4">
                <div className="text-sm text-green-700">{successMessage}</div>
              </div>
            )}

            <div className="flex justify-end">
              <Button
                type="submit"
                disabled={loading}
              >
                {loading ? 'Registering...' : 'Register as Donor'}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default DonorRegistration;
