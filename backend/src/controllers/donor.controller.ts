import { Request, Response } from 'express';
import { Donor } from '../models/donor.model';
import { User } from '../models/user.model';

// Helper function to calculate distance between two coordinates (Haversine formula)
// Returns distance in kilometers
const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

export const donorController = {
  // Get all donors
  getAllDonors: async (_req: Request, res: Response) => {
    try {
      const donors = await Donor.find().sort({ createdAt: -1 });
      res.json({ data: donors });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  },

  // Get donors by blood group with distance filtering
  getDonorsByBloodGroup: async (req: Request, res: Response) => {
    try {
      // Blood group comes from route parameter, location params from query
      const { bloodGroup } = req.params;
      const { latitude, longitude, range = 50 } = req.query;
      
      if (!bloodGroup) {
        return res.status(400).json({ error: 'Blood group is required' });
      }

      // If location provided, filter by distance
      if (latitude !== undefined && longitude !== undefined) {
        const lat = parseFloat(latitude as string);
        const lon = parseFloat(longitude as string);
        const rangeKm = parseInt(range as string) || 50;

        if (isNaN(lat) || isNaN(lon)) {
          return res.status(400).json({ error: 'Invalid latitude or longitude' });
        }

        // Get all donors with matching blood group (both available and unavailable)
        const allDonors = await Donor.find({ 
          bloodGroup: (bloodGroup as string).toUpperCase()
        }).sort({ createdAt: -1 });

        // Filter by distance and sort available donors first
        const donorsWithinRange = allDonors
          .filter(donor => {
            const distance = calculateDistance(lat, lon, donor.latitude, donor.longitude);
            return distance <= rangeKm;
          })
          .sort((a, b) => {
            // Sort available donors first, then by distance
            if (a.isAvailable !== b.isAvailable) {
              return a.isAvailable ? -1 : 1;
            }
            return 0;
          });

        res.json({ 
          data: donorsWithinRange,
          count: donorsWithinRange.length,
          range: rangeKm,
          message: donorsWithinRange.length === 0 ? `No donors found within ${rangeKm}km` : undefined
        });
      } else {
        // No location provided, return all donors with blood group, sorted by availability
        const donors = await Donor.find({ 
          bloodGroup: (bloodGroup as string).toUpperCase()
        }).sort({ isAvailable: -1, createdAt: -1 });

        res.json({ data: donors });
      }
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  },

  // Create new donor
  createDonor: async (req: Request, res: Response) => {
    try {
      const { name, bloodGroup, phoneNumber, email, address, age, gender, latitude, longitude } = req.body;

      if (!name || !bloodGroup || !phoneNumber || !email || !address || !age || !gender || latitude === undefined || longitude === undefined) {
        return res.status(400).json({ error: 'All fields including location are required' });
      }

      // Validate coordinates
      if (typeof latitude !== 'number' || typeof longitude !== 'number' || latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
        return res.status(400).json({ error: 'Invalid coordinates' });
      }

      // Require authenticated user
      const userId = (req as any).user?.id;
      if (!userId) {
        return res.status(401).json({ error: 'Authentication required to register a donor' });
      }

      const user = await User.findById(userId);
      if (!user) {
        return res.status(401).json({ error: 'User not found' });
      }

      // Developer/Admin bypass - allow infinite registrations including duplicates
      const isDeveloper = user.email === 'visu835483@gmail.com';
      const isAdmin = user.isAdmin === true;

      // If user is individual, prevent creating more than one donor record (unless developer or admin)
      if (user.accountType === 'individual' && !isDeveloper && !isAdmin) {
        const existing = await Donor.findOne({ createdBy: user._id });
        if (existing) {
          return res.status(400).json({ error: 'Individual users can only register one donor record' });
        }
      }

      const donorData: any = {
        name,
        bloodGroup: bloodGroup.toUpperCase(),
        phoneNumber,
        email,
        address,
        age,
        gender,
        latitude,
        longitude,
        createdBy: user._id,
      };

      if (user.accountType === 'organization') {
        donorData.organizationName = user.orgName || user.name;
      }

      const donor = new Donor(donorData);
      const savedDonor = await donor.save();
      res.status(201).json({ data: savedDonor });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  },

  // Update donor availability
  updateDonorAvailability: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { isAvailable, lastDonation } = req.body;

      const donor = await Donor.findByIdAndUpdate(
        id,
        { 
          isAvailable,
          lastDonation: lastDonation ? new Date(lastDonation) : undefined,
          updatedAt: new Date()
        },
        { new: true }
      );

      if (!donor) {
        return res.status(404).json({ error: 'Donor not found' });
      }

      res.json({ data: donor });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  },

  // Delete donor
  deleteDonor: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const donor = await Donor.findByIdAndDelete(id);

      if (!donor) {
        return res.status(404).json({ error: 'Donor not found' });
      }

      res.json({ message: 'Donor deleted successfully' });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  },

  // Get all donors for admin dashboard
  getAdminDonors: async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        return res.status(401).json({ error: 'Authentication required' });
      }

      const user = await User.findById(userId);
      if (!user || !user.isAdmin) {
        return res.status(403).json({ error: 'Admin access required' });
      }

      // Get all donors registered by this admin
      const donors = await Donor.find({ createdBy: userId }).sort({ isAvailable: -1, createdAt: -1 });
      res.json({ data: donors, count: donors.length });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }
};
