import { useState, useEffect } from 'react';
import { getDonorsByBloodGroup } from '../services/donorService';
import type { Donor, BloodGroup } from '../types';
import { Search, Droplet, Phone, Mail, MapPin } from 'lucide-react';
import { Button } from './ui/Button';
import { Card } from './ui/Card';

const SearchDonors = () => {
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>('A+');
  const [donors, setDonors] = useState<Donor[]>([]);
  const [loading, setLoading] = useState(false);
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [range, setRange] = useState<number>(50); // Start with 50km range
  const [locationLoading, setLocationLoading] = useState<boolean>(true);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [noResultsMessage, setNoResultsMessage] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Capture user location on component mount
  useEffect(() => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLatitude(position.coords.latitude);
          setLongitude(position.coords.longitude);
          setLocationLoading(false);
          setLocationError(null);
        },
        (error) => {
          console.error('Location error:', error);
          setLocationError('Unable to access location. Searching without distance filtering.');
          setLocationLoading(false);
        },
        { enableHighAccuracy: true, timeout: 10000 }
      );
    } else {
      setLocationError('Geolocation not supported by your browser');
      setLocationLoading(false);
    }
  }, []);

  const handleSearch = async () => {
    if (!bloodGroup) return;

    setLoading(true);
    setNoResultsMessage(false);
    setError(null);
    try {
      // Pass location and range to search if available
      const foundDonors = await getDonorsByBloodGroup(
        bloodGroup,
        latitude ?? undefined,
        longitude ?? undefined,
        range
      );
      
      setDonors(foundDonors || []); // Ensure donors is always an array
      
      // Show message if no results found
      if ((!foundDonors || foundDonors.length === 0) && latitude && longitude) {
        setNoResultsMessage(true);
      }
    } catch (error) {
      console.error('Error:', error);
      const errorMsg = error instanceof Error ? error.message : 'Failed to find donors. Please try again.';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleIncreaseRange = async () => {
    const newRange = range + 50;
    setRange(newRange);
    
    setLoading(true);
    setNoResultsMessage(false);
    setError(null);
    try {
      const foundDonors = await getDonorsByBloodGroup(
        bloodGroup,
        latitude ?? undefined,
        longitude ?? undefined,
        newRange
      );
      
      setDonors(foundDonors || []);
      
      if ((!foundDonors || foundDonors.length === 0) && latitude && longitude) {
        setNoResultsMessage(true);
      }
    } catch (error) {
      console.error('Error:', error);
      const errorMsg = error instanceof Error ? error.message : 'Failed to find donors. Please try again.';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  // Calculate distance between two coordinates (Haversine formula)
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371; // Earth's radius in km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c); // Return distance in km
  };

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-900 sm:text-4xl">
            Find Blood Donors
          </h2>
          <p className="mt-3 text-xl text-gray-500">
            Search for blood donors by blood group {latitude && longitude && `within ${range}km of your location`}
          </p>
        </div>

        {/* Location Status */}
        <div className={`mt-6 rounded-md p-4 max-w-2xl mx-auto ${
          locationLoading
            ? 'bg-blue-50 border border-blue-200'
            : locationError
            ? 'bg-yellow-50 border border-yellow-200'
            : 'bg-green-50 border border-green-200'
        }`}>
          <div className="flex items-center gap-2">
            <MapPin className={`h-5 w-5 ${
              locationLoading
                ? 'text-blue-600 animate-spin'
                : locationError
                ? 'text-yellow-600'
                : 'text-green-600'
            }`} />
            <div className="text-sm">
              {locationLoading ? (
                <span className="text-blue-700 font-medium">📍 Detecting your location...</span>
              ) : locationError ? (
                <span className="text-yellow-700 font-medium">{locationError}</span>
              ) : (
                <span className="text-green-700 font-medium">
                  ✓ Location captured: ({latitude?.toFixed(4)}, {longitude?.toFixed(4)})
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="mt-10">
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <select
              value={bloodGroup}
              onChange={(e) => setBloodGroup(e.target.value as BloodGroup)}
              className="block w-full sm:w-auto px-4 py-2 text-base border-gray-300 focus:outline-none focus:ring-red-500 focus:border-red-500 sm:text-sm rounded-md"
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

            <Button
              onClick={handleSearch}
              disabled={loading}
              icon={<Search className="w-4 h-4" />}
            >
              {loading ? 'Searching...' : 'Search Donors'}
            </Button>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mt-6 bg-red-50 border border-red-200 rounded-md p-4 max-w-2xl mx-auto">
              <p className="text-red-700 font-medium">❌ {error}</p>
            </div>
          )}

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {donors.map((donor) => (
              <Card key={donor._id}>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center">
                    <Droplet className="w-5 h-5 text-red-500 mr-2" />
                    <span className="text-lg font-semibold">{donor.bloodGroup}</span>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-sm ${
                    donor.isAvailable
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {donor.isAvailable ? 'Available' : 'Not Available'}
                  </span>
                </div>

                <h3 className="text-xl font-medium text-gray-900">{donor.name}</h3>
                
                <div className="mt-4 space-y-2">
                  <div className="flex items-center text-gray-600">
                    <Phone className="w-4 h-4 mr-2" />
                    <span>{donor.phoneNumber}</span>
                  </div>
                  <div className="flex items-center text-gray-600">
                    <Mail className="w-4 h-4 mr-2" />
                    <span>{donor.email}</span>
                  </div>
                  <div className="flex items-center text-gray-600">
                    <MapPin className="w-4 h-4 mr-2" />
                    <span>{donor.address}</span>
                  </div>
                  
                  {/* Show distance if location is available */}
                  {latitude && longitude && donor.latitude && donor.longitude && (
                    <div className="flex items-center text-blue-600 font-medium">
                      <MapPin className="w-4 h-4 mr-2" />
                      <span>
                        📍 {calculateDistance(latitude, longitude, donor.latitude, donor.longitude)}km away
                      </span>
                    </div>
                  )}
                </div>

                {donor.lastDonation && (
                  <div className="mt-4 text-sm text-gray-500">
                    Last donation: {new Date(donor.lastDonation).toLocaleDateString()}
                  </div>
                )}
              </Card>
            ))}
          </div>

          {/* No results message with option to increase range */}
          {noResultsMessage && (
            <div className="text-center mt-10 bg-yellow-50 border border-yellow-200 rounded-md p-6 max-w-2xl mx-auto">
              <p className="text-gray-700 font-medium mb-4">
                No donors found within {range}km. Try expanding your search range.
              </p>
              <Button
                onClick={handleIncreaseRange}
                disabled={loading}
                className="bg-yellow-600 hover:bg-yellow-700"
              >
                {loading ? 'Searching...' : `Search ${range + 50}km radius`}
              </Button>
            </div>
          )}

          {donors.length === 0 && !loading && !noResultsMessage && (
            <div className="text-center mt-10">
              <p className="text-gray-500">No donors found. Try searching for a different blood group.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchDonors;