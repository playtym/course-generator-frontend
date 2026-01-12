import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import HeroSection from './HeroSection';
import CompanyLogos from './CompanyLogos';
import CourseCreationCTA from './CourseCreationCTA';
import ValuePropsSection from './ValuePropsSection';
import TestimonialsSection from './TestimonialsSection';

const LandingPage = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // Check if user is already authenticated
    const token = localStorage.getItem('jwt_token');
    if (token) {
      // Check if there's a saved redirect URL
      const redirectUrl = sessionStorage.getItem('redirectAfterLogin');
      if (redirectUrl) {
        sessionStorage.removeItem('redirectAfterLogin');
        navigate(redirectUrl);
      } else {
        // Default to dashboard if already logged in
        navigate('/dashboard');
      }
    }
  }, [navigate]);

  return (
    <div className="min-h-screen bg-black">
      {/* Hero Section with Auth and Rotating Cards */}
      <HeroSection />

      {/* Company Logos */}
      <CompanyLogos />

      {/* Course Creation CTA */}
      <CourseCreationCTA />

      {/* Value Propositions */}
      <ValuePropsSection />

      {/* Testimonials */}
      <TestimonialsSection />

      {/* Footer */}
      <footer className="bg-black border-t border-gray-900 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            {/* Brand */}
            <div className="text-2xl font-bold">
              <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent">
                DeepCoach
              </span>
            </div>

            {/* Links */}
            <div className="flex gap-8">
              <a href="#" className="text-gray-500 hover:text-gray-300 transition-colors text-sm">
                About
              </a>
              <a href="#" className="text-gray-500 hover:text-gray-300 transition-colors text-sm">
                Privacy
              </a>
              <a href="#" className="text-gray-500 hover:text-gray-300 transition-colors text-sm">
                Terms
              </a>
            </div>
          </div>

          {/* Copyright */}
          <div className="text-center mt-8 text-gray-600 text-sm">
            © 2025 DeepCoach. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
