import { Schema, model, Document } from 'mongoose';

// Donor interface
export interface IDonor extends Document {
  name: string;
  bloodGroup: string;
  phoneNumber: string;
  email: string;
  address: string;
  lastDonation?: Date;
  isAvailable: boolean;
  age: number;
  gender: string;
  // Reference to the user who created this donor record (individual or organization account)
  createdBy?: any;
  // If created by an organization, store the org name for display
  organizationName?: string;
  // Location data (geospatial)
  latitude: number;
  longitude: number;
  createdAt: Date;
  updatedAt: Date;
}

// Donor schema
const donorSchema = new Schema<IDonor>({
  name: { 
    type: String, 
    required: true,
    trim: true
  },
  bloodGroup: { 
    type: String, 
    required: true,
    uppercase: true,
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
  },
  phoneNumber: { 
    type: String, 
    required: true,
    unique: true
  },
  email: { 
    type: String, 
    required: true,
    unique: true,
    lowercase: true
  },
  address: { 
    type: String, 
    required: true 
  },
  // Reference to user who created this donor
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: false,
  },
  organizationName: {
    type: String,
    required: false,
  },
  age: {
    type: Number,
    required: true,
    min: [18, 'Donor must be at least 18 years old'],
    max: [65, 'Donor must be at most 65 years old']
  },
  gender: {
    type: String,
    required: true,
    enum: ['male', 'female', 'other']
  },
  // Geolocation fields
  latitude: {
    type: Number,
    required: true,
  },
  longitude: {
    type: Number,
    required: true,
  },
  lastDonation: { 
    type: Date,
    default: null
  },
  isAvailable: { 
    type: Boolean, 
    default: true 
  }
}, {
  timestamps: true,
  versionKey: false
});

// Indexes
donorSchema.index({ bloodGroup: 1, isAvailable: 1 });
donorSchema.index({ email: 1 }, { unique: true });
donorSchema.index({ phoneNumber: 1 }, { unique: true });
// Geospatial index for location-based queries
donorSchema.index({ latitude: 1, longitude: 1 });

// Export model
export const Donor = model<IDonor>('Donor', donorSchema);
