import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { donorApi } from '../lib/api';
import type { Donor } from '../types';
import { Droplet, Phone, Mail, MapPin, Zap, Trash2 } from 'lucide-react';
import { Button } from './ui/Button';
import { Card } from './ui/Card';

const AdminDashboard = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [donors, setDonors] = useState<Donor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Check if user is admin
  useEffect(() => {
    if (!isAuthenticated || !user?.isAdmin) {
      navigate('/');
      return;
    }
    fetchAdminDonors();
  }, [isAuthenticated, user, navigate]);

  const fetchAdminDonors = async () => {
    setLoading(true);
    setError(null);
    try {
      const adminDonors = await donorApi.getAdminDonors();
      setDonors(adminDonors || []);
    } catch (err: any) {
      setError(err.message || 'Failed to load donors');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleAvailability = async (donor: Donor) => {
    setUpdatingId(donor._id);
    try {
      const updatedDonor = await donorApi.updateDonorAvailability(donor._id, { isAvailable: !donor.isAvailable });
      setDonors(donors.map(d => (d._id === donor._id ? updatedDonor : d)));
    } catch (err: any) {
      alert('Failed to update availability');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeleteDonor = async (donorId: string) => {
    if (!confirm('Are you sure you want to delete this donor?')) return;
    
    try {
      await donorApi.deleteDonor(donorId);
      setDonors(donors.filter(d => d._id !== donorId));
    } catch (err: any) {
      alert('Failed to delete donor');
    }
  };

  if (!isAuthenticated || !user?.isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="mt-3 text-xl text-gray-600">Manage all registered donors</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-6 text-red-700">
            {error}
          </div>
        )}

        <div className="mb-6 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              Total Donors: <span className="text-red-600">{donors.length}</span>
            </h2>
            <p className="text-gray-600 mt-1">
              Available: <span className="font-semibold text-green-600">{donors.filter(d => d.isAvailable).length}</span> | 
              Unavailable: <span className="font-semibold text-red-600">{donors.filter(d => !d.isAvailable).length}</span>
            </p>
          </div>
          <Button onClick={() => navigate('/register-donor')} className="bg-red-600 hover:bg-red-700">
            + Add New Donor
          </Button>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-600">Loading donors...</p>
          </div>
        ) : donors.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600 text-lg">No donors registered yet</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {donors.map((donor) => (
              <Card key={donor._id} className="relative">
                {/* Availability Badge */}
                <div className="absolute top-4 right-4">
                  <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                    donor.isAvailable
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {donor.isAvailable ? '✓ Available' : '✗ Unavailable'}
                  </span>
                </div>

                {/* Blood Group */}
                <div className="flex items-center mb-3">
                  <Droplet className="w-5 h-5 text-red-500 mr-2" />
                  <span className="text-lg font-bold text-gray-900">{donor.bloodGroup}</span>
                </div>

                {/* Name */}
                <h3 className="text-xl font-semibold text-gray-900 mb-4">{donor.name}</h3>

                {/* Contact Info */}
                <div className="space-y-2 mb-4 text-sm">
                  <div className="flex items-center text-gray-600">
                    <Phone className="w-4 h-4 mr-2" />
                    <span>{donor.phoneNumber}</span>
                  </div>
                  <div className="flex items-center text-gray-600">
                    <Mail className="w-4 h-4 mr-2" />
                    <span className="truncate">{donor.email}</span>
                  </div>
                  <div className="flex items-center text-gray-600">
                    <MapPin className="w-4 h-4 mr-2" />
                    <span className="truncate">{donor.address}</span>
                  </div>
                </div>

                {/* Donor Info */}
                <div className="bg-gray-50 rounded p-2 mb-4 text-xs text-gray-600 space-y-1">
                  <div>Age: <span className="font-semibold">{donor.age}</span></div>
                  <div>Gender: <span className="font-semibold capitalize">{donor.gender}</span></div>
                  {donor.lastDonation && (
                    <div>Last Donation: <span className="font-semibold">{new Date(donor.lastDonation).toLocaleDateString()}</span></div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <button
                    onClick={() => handleToggleAvailability(donor)}
                    disabled={updatingId === donor._id}
                    className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-md font-medium transition ${
                      donor.isAvailable
                        ? 'bg-red-50 text-red-700 hover:bg-red-100'
                        : 'bg-green-50 text-green-700 hover:bg-green-100'
                    } disabled:opacity-50`}
                  >
                    <Zap className="w-4 h-4" />
                    {updatingId === donor._id ? 'Updating...' : donor.isAvailable ? 'Mark Unavail' : 'Mark Avail'}
                  </button>
                  <button
                    onClick={() => handleDeleteDonor(donor._id)}
                    className="flex items-center justify-center gap-2 py-2 px-3 rounded-md font-medium bg-red-50 text-red-700 hover:bg-red-100 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete
                  </button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
