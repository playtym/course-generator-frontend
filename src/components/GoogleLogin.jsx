// components/GoogleLogin.jsx

import { useEffect, useRef, useState } from 'react';
import { loginWithGoogle } from '../services/auth';

/**
 * GoogleLogin Component
 * Renders Google Sign-In with support for "ghost" variant styling
 *
 * Props:
 * - onSuccess: Callback on successful login
 * - onError: Callback on error
 * - variant: "default" | "ghost" - ghost renders a custom styled button
 */
const GoogleLogin = ({ onSuccess, onError, variant = 'default' }) => {
  const [isGoogleLoaded, setIsGoogleLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const buttonRef = useRef(null);
  const onSuccessRef = useRef(onSuccess);
  const onErrorRef = useRef(onError);
  const initializedRef = useRef(false);

  // Keep refs up to date
  useEffect(() => {
    onSuccessRef.current = onSuccess;
    onErrorRef.current = onError;
  }, [onSuccess, onError]);

  // Google Client ID from environment variable
  const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  useEffect(() => {
    // Check if Google Sign-In library is loaded
    const checkGoogleLoaded = setInterval(() => {
      if (window.google) {
        setIsGoogleLoaded(true);
        clearInterval(checkGoogleLoaded);
      }
    }, 100);

    return () => clearInterval(checkGoogleLoaded);
  }, []);

  useEffect(() => {
    if (!isGoogleLoaded || !GOOGLE_CLIENT_ID || initializedRef.current) {
      if (!GOOGLE_CLIENT_ID) {
        console.error('VITE_GOOGLE_CLIENT_ID not set in environment variables');
      }
      return;
    }

    // Mark as initialized to prevent re-runs
    initializedRef.current = true;

    // Handle credential response (used by both One Tap and button)
    const handleCredentialResponse = async (response) => {
      setIsLoading(true);
      try {
        const result = await loginWithGoogle(response.credential);
        onSuccessRef.current?.(result);
      } catch (error) {
        console.error('Login error:', error);
        onErrorRef.current?.(error);
      } finally {
        setIsLoading(false);
      }
    };

    // Initialize Google Sign-In
    window.google.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: handleCredentialResponse,
      auto_select: false,
      cancel_on_tap_outside: true,
    });

    // Try to render One Tap (may fail silently in dev/iframe)
    try {
      window.google.accounts.id.prompt();
    } catch (error) {
      // One Tap initialization failed (expected in dev)
    }

    // For default variant, render Google's button
    if (variant === 'default' && buttonRef.current) {
      window.google.accounts.id.renderButton(
        buttonRef.current,
        {
          theme: 'outline',
          size: 'large',
          width: 350,
          text: 'signin_with',
          shape: 'rectangular',
          logo_alignment: 'left',
        }
      );
    }
  }, [isGoogleLoaded, GOOGLE_CLIENT_ID, variant]);

  // Handle click for ghost variant
  const handleGhostClick = () => {
    if (!isGoogleLoaded || !window.google) return;

    // Trigger Google Sign-In prompt
    window.google.accounts.id.prompt();
  };

  if (!GOOGLE_CLIENT_ID) {
    return (
      <div className="text-red-400 bg-red-950/20 border border-red-800/50 p-4 rounded-lg">
        <p className="font-semibold">Configuration Error</p>
        <p className="text-sm mt-1">
          Google Client ID not found. Please set VITE_GOOGLE_CLIENT_ID in your .env file.
        </p>
      </div>
    );
  }

  // Ghost variant - custom styled button
  if (variant === 'ghost') {
    return (
      <div className="w-full">
        <button
          type="button"
          onClick={handleGhostClick}
          disabled={!isGoogleLoaded || isLoading}
          className="w-full h-12 px-4 font-medium rounded-lg
                   bg-transparent border border-gray-600 text-gray-300
                   hover:bg-gray-800/50 hover:border-gray-500 hover:text-white
                   disabled:opacity-50 disabled:cursor-not-allowed
                   transition-all duration-200
                   flex items-center justify-center gap-3"
        >
          {isLoading ? (
            <>
              <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Signing in...
            </>
          ) : (
            <>
              {/* Google "G" Logo */}
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              Continue with Google
            </>
          )}
        </button>
      </div>
    );
  }

  // Default variant - Google's rendered button
  return (
    <div className="flex flex-col items-center gap-4">
      <div ref={buttonRef} className="google-signin-button"></div>
      <p className="text-xs text-gray-600 max-w-sm text-center">
        A pop-up may appear for quick sign-in. If not, use the button above.
      </p>
    </div>
  );
};

export default GoogleLogin;
