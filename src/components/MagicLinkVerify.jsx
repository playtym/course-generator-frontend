// components/MagicLinkVerify.jsx

import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { verifyMagicLink } from '../services/auth';

/**
 * MagicLinkVerify Component
 * Handles magic link verification from email
 * Automatically extracts token from URL and verifies it
 * Redirects to dashboard on success or shows error
 */
const MagicLinkVerify = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState('verifying'); // 'verifying', 'success', 'error'
  const [error, setError] = useState('');

  useEffect(() => {
    const token = searchParams.get('token');
    let isMounted = true;
    let redirectTimeout = null;

    if (!token) {
      setStatus('error');
      setError('No verification token found in URL. Please request a new magic link.');
      return;
    }

    const verify = async () => {
      try {
        await verifyMagicLink(token);
        if (!isMounted) return;

        setStatus('success');

        // Redirect to dashboard after short delay
        redirectTimeout = setTimeout(() => {
          if (isMounted) {
            navigate('/dashboard');
          }
        }, 1500);

      } catch (err) {
        if (!isMounted) return;
        setStatus('error');
        setError(err.message || 'Verification failed. The link may have expired.');
      }
    };

    verify();

    // Cleanup to prevent state updates on unmounted component
    return () => {
      isMounted = false;
      if (redirectTimeout) {
        clearTimeout(redirectTimeout);
      }
    };
  }, [searchParams, navigate]);

  if (status === 'verifying') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center p-4">
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-8 max-w-md w-full text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <h2 className="text-2xl font-bold text-white mb-2">Verifying...</h2>
          <p className="text-gray-400">Please wait while we sign you in</p>
        </div>
      </div>
    );
  }

  if (status === 'success') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center p-4">
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-8 max-w-md w-full text-center">
          <div className="text-green-400 text-6xl mb-4">✓</div>
          <h2 className="text-2xl font-bold text-white mb-2">Success!</h2>
          <p className="text-gray-400">Redirecting to your dashboard...</p>
        </div>
      </div>
    );
  }

  // Error state
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center p-4">
      <div className="bg-gray-800 border border-gray-700 rounded-lg p-8 max-w-md w-full">
        <div className="text-red-400 text-6xl mb-4 text-center">✗</div>
        <h2 className="text-2xl font-bold text-white mb-4 text-center">Verification Failed</h2>

        <div className="bg-red-950/20 border border-red-800/50 rounded-lg p-4 mb-6">
          <p className="text-red-300 text-sm">{error}</p>
        </div>

        <button
          onClick={() => navigate('/')}
          className="w-full py-3 px-4 bg-gray-700 hover:bg-gray-600
                   text-white font-medium rounded-lg
                   transition-colors duration-200"
        >
          Back to Home
        </button>
      </div>
    </div>
  );
};

export default MagicLinkVerify;
