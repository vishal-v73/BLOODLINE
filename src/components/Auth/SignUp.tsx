import React, { useState } from 'react';
import { Heart, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { useAuth } from '../../context/AuthContext';

interface SignUpProps {
  onSuccess?: () => void;
}

const SignUp: React.FC<SignUpProps> = ({ onSuccess }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    bloodType: 'O+',
    phoneNumber: '',
    accountType: 'individual',
    orgName: '',
    orgType: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signup } = useAuth();

  const bloodGroups = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Validation
      if (!formData.name || !formData.email || !formData.password || !formData.phoneNumber) {
        throw new Error('All fields are required');
      }
      if (formData.password !== formData.confirmPassword) {
        throw new Error('Passwords do not match');
      }
      if (formData.password.length < 6) {
        throw new Error('Password must be at least 6 characters');
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        throw new Error('Invalid email address');
      }

      // Call signup and wait for completion
      await signup(formData.name, formData.email, formData.password, formData.bloodType, formData.phoneNumber, formData.accountType, formData.orgName, formData.orgType);

      // Optionally store user-specific data locally (frontend-only cache)
      const userData = {
        name: formData.name,
        email: formData.email,
        bloodType: formData.bloodType,
        phoneNumber: formData.phoneNumber,
      };
      localStorage.setItem(`user_${formData.email}`, JSON.stringify(userData));

      onSuccess?.();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 to-pink-50 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Heart className="h-8 w-8 text-rose-600" />
            <h1 className="text-3xl font-black text-gray-900">Bloodline</h1>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Create Account</h2>
          <p className="text-gray-600">Join us to save lives</p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-100 border-l-4 border-red-600 text-red-700 rounded">
            <p className="font-semibold">Error</p>
            <p className="text-sm">{error}</p>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-xl p-8 border-2 border-rose-100">
          {/* Account Type */}
          <div className="mb-4">
            <label className="block text-sm font-semibold text-gray-700 mb-3">Account Type *</label>
            <div className="flex gap-3">
              <label className={`flex-1 px-4 py-3 border-2 rounded-lg cursor-pointer text-center font-medium transition-colors ${formData.accountType === 'individual' ? 'border-rose-500 bg-rose-50' : 'border-gray-200 bg-white hover:border-rose-300'}`}>
                <input type="radio" name="accountType" value="individual" checked={formData.accountType === 'individual'} onChange={handleChange} className="sr-only" />
                👤 Individual
              </label>
              <label className={`flex-1 px-4 py-3 border-2 rounded-lg cursor-pointer text-center font-medium transition-colors ${formData.accountType === 'organization' ? 'border-rose-500 bg-rose-50' : 'border-gray-200 bg-white hover:border-rose-300'}`}>
                <input type="radio" name="accountType" value="organization" checked={formData.accountType === 'organization'} onChange={handleChange} className="sr-only" />
                🏢 Organization
              </label>
            </div>
          </div>

          {/* Full Name */}
          <div className="mb-4">
            <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name *</label>
            <Input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="John Doe"
              className="w-full"
            />
          </div>

          {/* Email */}
          <div className="mb-4">
            <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address *</label>
            <Input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="you@example.com"
              className="w-full"
            />
          </div>

          {/* Blood Type */}
          <div className="mb-4">
            <label className="block text-sm font-semibold text-gray-700 mb-2">Blood Type *</label>
            <select
              name="bloodType"
              value={formData.bloodType}
              onChange={handleChange}
              className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-rose-500 focus:outline-none bg-white"
            >
              {bloodGroups.map((group) => (
                <option key={group} value={group}>
                  {group}
                </option>
              ))}
            </select>
          </div>

          {/* Phone Number */}
          <div className="mb-4">
            <label className="block text-sm font-semibold text-gray-700 mb-2">Phone Number *</label>
            <Input
              type="tel"
              name="phoneNumber"
              value={formData.phoneNumber}
              onChange={handleChange}
              placeholder="+91 9876543210"
              className="w-full"
            />
          </div>

          {/* Organization Fields (show only if organization type selected) */}
          {formData.accountType === 'organization' && (
            <>
              <div className="mb-4">
                <label className="block text-sm font-semibold text-gray-700 mb-2">Organization Name *</label>
                <Input
                  type="text"
                  name="orgName"
                  value={formData.orgName}
                  onChange={handleChange}
                  placeholder="Your School / NGO / Hospital name"
                  className="w-full"
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-semibold text-gray-700 mb-2">Organization Type</label>
                <Input
                  type="text"
                  name="orgType"
                  value={formData.orgType}
                  onChange={handleChange}
                  placeholder="e.g., School, Hospital, NGO, Blood Bank"
                  className="w-full"
                />
              </div>
            </>
          )}

          {/* Password */}
          <div className="mb-4 relative">
            <label className="block text-sm font-semibold text-gray-700 mb-2">Password *</label>
            <div className="relative">
              <Input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                className="w-full pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-gray-500 hover:text-gray-700"
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 mb-2">Confirm Password *</label>
            <Input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="••••••••"
              className="w-full"
            />
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-rose-600 to-red-600 text-white hover:from-rose-700 hover:to-red-700 font-bold py-3 rounded-lg"
          >
            {loading ? 'Creating Account...' : 'Create Account'}
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>

          {/* Sign In Link */}
          <div className="text-center mt-6">
            <p className="text-gray-600">
              Already have an account?{' '}
              <a href="/signin" className="text-rose-600 font-bold hover:underline">
                Sign In
              </a>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SignUp;
