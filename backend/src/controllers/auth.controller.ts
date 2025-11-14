import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../models/user.model';
import { sendEmail, emailTemplates } from '../services/emailService';

const generateToken = (id: string) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'your-secret-key', {
    expiresIn: '7d',
  });
};

export const authController = {
  // Sign Up
  signup: async (req: Request, res: Response) => {
    try {
      const { name, email, password, bloodType, phoneNumber, accountType, orgName, orgType } = req.body;

      // Basic Validation
      if (!name || !email || !password || !bloodType || !phoneNumber || !accountType) {
        return res.status(400).json({ error: 'All fields are required' });
      }

      if (!['individual', 'organization'].includes(accountType)) {
        return res.status(400).json({ error: 'Invalid account type' });
      }

      // Check if user exists
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ error: 'User already exists with this email' });
      }

      // Create user
      const userData: any = {
        name,
        email,
        password,
        bloodType,
        phoneNumber,
        accountType,
      };

      // Set as admin if developer email
      if (email === 'visu835483@gmail.com') {
        userData.isAdmin = true;
      }

      if (accountType === 'organization') {
        userData.orgName = orgName;
        userData.orgType = orgType;
      }

      const user = new User(userData);

      // Generate verification token
      const verificationToken = user.generateEmailVerificationToken();
      await user.save();

      // Send verification email
      const verificationLink = `${process.env.FRONTEND_URL}/verify-email?token=${verificationToken}&email=${email}`;
      try {
        await sendEmail({
          to: email,
          subject: 'Verify Your Bloodline Account',
          html: emailTemplates.verificationEmail(name, verificationLink),
        });
      } catch (emailError) {
        console.error('Email send failed:', emailError);
        // Don't fail signup if email fails
      }

      // Generate token
      const token = generateToken(user._id.toString());

      res.status(201).json({
        message: 'User registered successfully. Please verify your email.',
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          bloodType: user.bloodType,
          phoneNumber: user.phoneNumber,
          accountType: user.accountType,
          orgName: user.orgName,
          orgType: user.orgType,
          isAdmin: user.isAdmin,
          isEmailVerified: user.isEmailVerified,
        },
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  },

  // Sign In
  signin: async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;

      // Validation
      if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
      }

      // Find user and select password
      const user = await User.findOne({ email }).select('+password');
      if (!user) {
        return res.status(401).json({ error: 'Invalid email or password' });
      }

      // Compare password
      const isPasswordValid = await user.comparePassword(password);
      if (!isPasswordValid) {
        return res.status(401).json({ error: 'Invalid email or password' });
      }

      // Generate token
      const token = generateToken(user._id.toString());

      res.json({
        message: 'Signed in successfully',
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          bloodType: user.bloodType,
          phoneNumber: user.phoneNumber,
          accountType: user.accountType,
          orgName: user.orgName,
          orgType: user.orgType,
          isAdmin: user.isAdmin,
          isEmailVerified: user.isEmailVerified,
        },
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  },

  // Verify Email
  verifyEmail: async (req: Request, res: Response) => {
    try {
      const { token, email } = req.body;

      if (!token || !email) {
        return res.status(400).json({ error: 'Token and email are required' });
      }

      const user = await User.findOne({ email });
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      // Check token validity
      if (user.emailVerificationToken !== token) {
        return res.status(400).json({ error: 'Invalid verification token' });
      }

      if (!user.emailVerificationTokenExpiry || user.emailVerificationTokenExpiry < new Date()) {
        return res.status(400).json({ error: 'Verification token expired' });
      }

      // Mark email as verified
      user.isEmailVerified = true;
      user.emailVerificationToken = undefined;
      user.emailVerificationTokenExpiry = undefined;
      await user.save();

      // Send welcome email
      try {
        await sendEmail({
          to: email,
          subject: 'Welcome to Bloodline!',
          html: emailTemplates.welcomeEmail(user.name),
        });
      } catch (emailError) {
        console.error('Welcome email failed:', emailError);
      }

      res.json({ message: 'Email verified successfully' });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  },

  // Request Password Reset
  requestPasswordReset: async (req: Request, res: Response) => {
    try {
      const { email } = req.body;

      if (!email) {
        return res.status(400).json({ error: 'Email is required' });
      }

      const user = await User.findOne({ email });
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      // Generate reset token
      const resetToken = user.generatePasswordResetToken();
      await user.save();

      // Send reset email
      const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}&email=${email}`;
      try {
        await sendEmail({
          to: email,
          subject: 'Password Reset Request',
          html: emailTemplates.passwordResetEmail(user.name, resetLink),
        });
      } catch (emailError) {
        console.error('Email send failed:', emailError);
        user.passwordResetToken = undefined;
        user.passwordResetTokenExpiry = undefined;
        await user.save();
        return res.status(500).json({ error: 'Failed to send reset email' });
      }

      res.json({ message: 'Password reset link sent to your email' });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  },

  // Reset Password
  resetPassword: async (req: Request, res: Response) => {
    try {
      const { token, email, newPassword, confirmPassword } = req.body;

      if (!token || !email || !newPassword || !confirmPassword) {
        return res.status(400).json({ error: 'All fields are required' });
      }

      if (newPassword !== confirmPassword) {
        return res.status(400).json({ error: 'Passwords do not match' });
      }

      const user = await User.findOne({ email });
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      // Check token validity
      if (user.passwordResetToken !== token) {
        return res.status(400).json({ error: 'Invalid reset token' });
      }

      if (!user.passwordResetTokenExpiry || user.passwordResetTokenExpiry < new Date()) {
        return res.status(400).json({ error: 'Reset token expired' });
      }

      // Update password
      user.password = newPassword;
      user.passwordResetToken = undefined;
      user.passwordResetTokenExpiry = undefined;
      await user.save();

      res.json({ message: 'Password reset successfully' });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  },

  // Get Current User
  getCurrentUser: async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.json({
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          bloodType: user.bloodType,
          phoneNumber: user.phoneNumber,
          accountType: user.accountType,
          orgName: user.orgName,
          orgType: user.orgType,
          isEmailVerified: user.isEmailVerified,
        },
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  },
};
