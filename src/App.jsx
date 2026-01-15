// src/App.jsx

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './components/landing_page/LandingPage';
import Dashboard from './components/Dashboard';
import CourseGenerator from './components/CourseGenerator';
import CourseViewerPage from './components/CourseViewerPage';
import MagicLinkVerify from './components/MagicLinkVerify';
import StyleGuideDemo from './components/StyleGuideDemo';
import { isAuthenticated } from './services/auth';
import './App.css';

/**
 * ProtectedRoute Component
 * Redirects to landing page if user is not authenticated
 * Saves the intended destination for redirect after login
 */
const ProtectedRoute = ({ children }) => {
  if (!isAuthenticated()) {
    // Save the current URL to redirect back after login
    sessionStorage.setItem('redirectAfterLogin', window.location.pathname + window.location.search);
    return <Navigate to="/" replace />;
  }
  return children;
};

/**
 * PublicRoute Component
 * Redirects to dashboard if user is already authenticated
 * OR redirects to saved URL if user came from a protected route
 */
const PublicRoute = ({ children }) => {
  if (isAuthenticated()) {
    // Check if there's a saved redirect URL
    const redirectUrl = sessionStorage.getItem('redirectAfterLogin');
    if (redirectUrl) {
      sessionStorage.removeItem('redirectAfterLogin');
      return <Navigate to={redirectUrl} replace />;
    }
    return <Navigate to="/dashboard" replace />;
  }
  return children;
};

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          {/* Landing page - public route */}
          <Route
            path="/"
            element={
              // Removed PublicRoute wrapper to allow authenticated users to see the landing page
              <LandingPage />
            }
          />

          {/* Style Guide Demo - Public for easy access */}
          <Route path="/demo" element={<StyleGuideDemo />} />

          {/* Magic link verification - public route */}
          <Route
            path="/auth/verify"
            element={<MagicLinkVerify />}
          />

          {/* Protected routes - require authentication */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard
                  onStartNewCourse={() => window.location.href = '/course'}
                  onSelectCourse={(courseId) => window.location.href = `/course?id=${courseId}`}
                  onViewCourse={(courseId) => window.location.href = `/view-course?id=${courseId}`}
                />
              </ProtectedRoute>
            }
          />

          <Route
            path="/course"
            element={
              <ProtectedRoute>
                <CourseGenerator />
              </ProtectedRoute>
            }
          />

          <Route
            path="/view-course"
            element={
              <ProtectedRoute>
                <CourseViewerPage />
              </ProtectedRoute>
            }
          />

          {/* 404 - redirect to home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;