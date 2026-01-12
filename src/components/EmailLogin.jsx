// components/EmailLogin.jsx

import { useState, useMemo } from 'react';
import { requestMagicLink } from '../services/auth';

// Common personal email domains for live UX feedback
// (Mirrors backend/utils/email_validator.py common_providers)
const PERSONAL_DOMAINS = new Set([
  'gmail.com',
  'yahoo.com',
  'outlook.com',
  'hotmail.com',
  'icloud.com',
  'aol.com',
]);

/**
 * EmailLogin Component
 * Allows users to sign in with corporate email via magic link
 * Features:
 * - Email validation with personal domain blocking
 * - Clear error messages
 */
const EmailLogin = ({ onSuccess }) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  // Check if the email is a personal domain
  const isPersonalEmail = useMemo(() => {
    if (!email || !email.includes('@')) return false;
    const domain = email.split('@')[1]?.toLowerCase();
    return PERSONAL_DOMAINS.has(domain);
  }, [email]);

  // Determine if the form can be submitted
  const canSubmit = email && !isPersonalEmail && !loading;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;

    setError('');
    setLoading(true);

    try {
      await requestMagicLink(email);
      setSent(true);
      // Note: Don't call onSuccess here - user isn't authenticated yet
      // They need to click the magic link in their email first
    } catch (err) {
      setError(err.message || 'Failed to send magic link. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSendAgain = () => {
    setSent(false);
    setEmail('');
    setError('');
  };

  if (sent) {
    return (
      <div className="w-full">
        <div className="text-center py-4">
          {/* Success icon */}
          <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-green-500/20 flex items-center justify-center">
            <svg className="w-6 h-6 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <p className="text-white font-medium">
            Login link sent!
          </p>
          <p className="text-gray-400 text-sm mt-2">
            Check your inbox at <span className="text-blue-400">{email}</span>
          </p>
          <button
            onClick={handleSendAgain}
            className="text-sm text-blue-400 hover:text-blue-300 mt-4 underline"
          >
            Send again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="work@company.com"
            required
            className="w-full h-12 px-4 bg-gray-800 border border-gray-700 rounded-lg
                     text-white placeholder-gray-500
                     focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                     transition-all"
            disabled={loading}
          />
          {/* Helper text / Warning */}
          {isPersonalEmail ? (
            <p className="text-xs text-amber-400 mt-2 flex items-start gap-1.5">
              <span className="shrink-0">⚠️</span>
              <span>Personal emails are not supported for creator accounts. Please use a work email.</span>
            </p>
          ) : (
            <p className="text-xs text-gray-500 mt-2">
              Work email address
            </p>
          )}
        </div>

        {error && (
          <div className="bg-red-950/20 border border-red-800/50 rounded-lg p-3">
            <p className="text-red-300 text-sm">{error}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={!canSubmit}
          className={`w-full h-12 px-4 font-medium rounded-lg
                   transition-all duration-300
                   flex items-center justify-center gap-2
                   ${canSubmit
                     ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/30 hover:shadow-blue-500/40'
                     : 'bg-blue-800/50 text-blue-200/60 cursor-not-allowed border border-blue-700/40'
                   }`}
        >
          {loading ? (
            <>
              <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Sending...
            </>
          ) : (
            'Continue with Email'
          )}
        </button>
      </form>
    </div>
  );
};

export default EmailLogin;
