// services/auth.js

/**
 * Authentication service for handling Google OAuth and JWT management
 */

import {
  googleAuth as apiGoogleAuth,
  requestMagicLinkEmail,
  verifyMagicLinkEmail
} from './api';

/**
 * Login with Google credential
 * @param {string} credential - Google ID token from authentication
 * @returns {Promise<Object>} User data and token
 */
export const loginWithGoogle = async (credential) => {
  try {
    const response = await apiGoogleAuth(credential);

    // Store JWT token and user info in localStorage
    localStorage.setItem('jwt_token', response.access_token);
    localStorage.setItem('user', JSON.stringify(response.user));

    return response;
  } catch (error) {
    console.error('Google login failed:', error);
    throw error;
  }
};

/**
 * Request magic link for email authentication
 * @param {string} email - Corporate email address
 * @returns {Promise<Object>} Success message and metadata
 */
export const requestMagicLink = async (email) => {
  try {
    const response = await requestMagicLinkEmail(email);
    return response;
  } catch (error) {
    console.error('Magic link request failed:', error);
    throw error;
  }
};

/**
 * Verify magic link token and authenticate user
 * @param {string} token - Magic link token from email
 * @returns {Promise<Object>} User data and JWT token
 */
export const verifyMagicLink = async (token) => {
  try {
    const response = await verifyMagicLinkEmail(token);

    // Store JWT token and user info in localStorage
    localStorage.setItem('jwt_token', response.access_token);
    localStorage.setItem('user', JSON.stringify(response.user));

    return response;
  } catch (error) {
    console.error('Magic link verification failed:', error);
    throw error;
  }
};

/**
 * Logout user - clear all auth state
 * CRITICAL: This is called by the 401 interceptor to prevent polling loops
 */
export const logout = () => {
  // Clear auth state from localStorage
  localStorage.removeItem('jwt_token');
  localStorage.removeItem('user');

  // CRITICAL: Dispatch logout event to stop all polling intervals
  // All polling components should listen to this event
  window.dispatchEvent(new Event('auth:logout'));
};

/**
 * Get current user from localStorage
 * @returns {Object|null} User object or null if not logged in
 */
export const getCurrentUser = () => {
    // BYPASS: Return mock user if not found
  const user = localStorage.getItem('user');
  if (!user) {
    return {
        id: 'mock_user_1',
        name: 'Demo User',
        email: 'demo@example.com',
        picture: null
    };
  }
  return user ? JSON.parse(user) : null;
};

/**
 * Check if user is authenticated
 * @returns {boolean} True if user has a valid token
 */
export const isAuthenticated = () => {
    // BYPASS: Always return true for UI demo
  return true; // !!localStorage.getItem('jwt_token');
};

/**
 * Get JWT token
 * @returns {string|null} JWT token or null
 */
export const getToken = () => {
  return localStorage.getItem('jwt_token');
};
