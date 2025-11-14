import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { CheckCircle, AlertCircle, Loader } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui/Button';

const VerifyEmail = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { verifyEmail } = useAuth();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('');

  const token = searchParams.get('token');
  const email = searchParams.get('email');

  useEffect(() => {
    const verify = async () => {
      try {
        if (!token || !email) {
          setStatus('error');
          setMessage('Invalid verification link');
          return;
        }

        await verifyEmail(token, email);
        setStatus('success');
        setMessage('Email verified successfully!');

        setTimeout(() => {
          navigate('/signin');
        }, 3000);
      } catch (error: any) {
        setStatus('error');
        setMessage(error.message || 'Email verification failed');
      }
    };

    verify();
  }, [token, email, verifyEmail, navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 to-pink-50 flex items-center justify-center px-4">
      <div className="text-center">
        {status === 'loading' && (
          <div>
            <Loader className="h-16 w-16 text-rose-600 mx-auto mb-4 animate-spin" />
            <p className="text-xl text-gray-600">Verifying your email...</p>
          </div>
        )}

        {status === 'success' && (
          <div>
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Email Verified!</h1>
            <p className="text-gray-600 mb-6">{message}</p>
            <p className="text-gray-500 text-sm">Redirecting to sign in...</p>
          </div>
        )}

        {status === 'error' && (
          <div>
            <AlertCircle className="h-16 w-16 text-red-600 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Verification Failed</h1>
            <p className="text-gray-600 mb-6">{message}</p>
            <Button
              onClick={() => navigate('/signin')}
              className="bg-rose-600 text-white hover:bg-rose-700"
            >
              Back to Sign In
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default VerifyEmail;
