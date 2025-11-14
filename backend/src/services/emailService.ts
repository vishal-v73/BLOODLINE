import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

// Create transporter
const transporter = nodemailer.createTransport({
  service: process.env.EMAIL_SERVICE || 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

export const sendEmail = async (options: EmailOptions) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_FROM || 'noreply@bloodline.com',
      to: options.to,
      subject: options.subject,
      html: options.html,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email sent:', info.response);
    return info;
  } catch (error) {
    console.error('❌ Email send error:', error);
    throw error;
  }
};

// Email templates
export const emailTemplates = {
  verificationEmail: (name: string, verificationLink: string) => `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: linear-gradient(135deg, #f97316 0%, #dc2626 100%); padding: 20px; text-align: center; color: white;">
        <h1>Welcome to Bloodline, ${name}!</h1>
      </div>
      <div style="padding: 20px; background: #f9fafb;">
        <p>Thank you for registering with Bloodline. Please verify your email address to activate your account.</p>
        <div style="margin: 30px 0; text-align: center;">
          <a href="${verificationLink}" style="background: linear-gradient(135deg, #f97316 0%, #dc2626 100%); color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold;">
            Verify Email
          </a>
        </div>
        <p style="color: #666; font-size: 14px;">Or copy this link: <br/>${verificationLink}</p>
        <p style="color: #666; font-size: 12px;">This link expires in 24 hours.</p>
      </div>
      <div style="background: #f3f4f6; padding: 15px; text-align: center; color: #666; font-size: 12px;">
        <p>© 2025 Bloodline. All rights reserved.</p>
      </div>
    </div>
  `,

  passwordResetEmail: (name: string, resetLink: string) => `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: linear-gradient(135deg, #f97316 0%, #dc2626 100%); padding: 20px; text-align: center; color: white;">
        <h1>Password Reset Request</h1>
      </div>
      <div style="padding: 20px; background: #f9fafb;">
        <p>Hi ${name},</p>
        <p>You requested a password reset. Click the button below to reset your password.</p>
        <div style="margin: 30px 0; text-align: center;">
          <a href="${resetLink}" style="background: linear-gradient(135deg, #f97316 0%, #dc2626 100%); color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold;">
            Reset Password
          </a>
        </div>
        <p style="color: #666; font-size: 14px;">Or copy this link: <br/>${resetLink}</p>
        <p style="color: #d32f2f; font-size: 12px;"><strong>This link expires in 1 hour.</strong></p>
        <p style="color: #666; font-size: 12px;">If you didn't request this, please ignore this email.</p>
      </div>
      <div style="background: #f3f4f6; padding: 15px; text-align: center; color: #666; font-size: 12px;">
        <p>© 2025 Bloodline. All rights reserved.</p>
      </div>
    </div>
  `,

  welcomeEmail: (name: string) => `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: linear-gradient(135deg, #f97316 0%, #dc2626 100%); padding: 20px; text-align: center; color: white;">
        <h1>Welcome to Bloodline!</h1>
      </div>
      <div style="padding: 20px; background: #f9fafb;">
        <p>Hi ${name},</p>
        <p>Your email has been verified successfully! You can now:</p>
        <ul style="color: #333; line-height: 1.8;">
          <li>Register as a blood donor</li>
          <li>Search for available donors in your area</li>
          <li>Save lives through blood donation</li>
        </ul>
        <p>Thank you for being part of our mission to save lives!</p>
      </div>
      <div style="background: #f3f4f6; padding: 15px; text-align: center; color: #666; font-size: 12px;">
        <p>© 2025 Bloodline. All rights reserved.</p>
      </div>
    </div>
  `,
};
