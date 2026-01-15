import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import HeroSection from './HeroSection';
import CompanyLogos from './CompanyLogos';
import BentoGrid from './BentoGrid';
import TestimonialsSection from './TestimonialsSection';

const LandingPage = () => {
  const navigate = useNavigate();

  // Redirect logic removed so you can view the Landing Page while logged in.
  // Access the dashboard via the "Go to Dashboard" button in the Hero section.

  return (
    <div className="min-h-screen bg-black text-white selection:bg-orange-500/30">
      {/* Hero Section with Auth and Rotating Cards */}
      <HeroSection />

      {/* Company Logos - Trusted By */}
      <div className="border-y border-white/5 bg-white/[0.02]">
        <CompanyLogos />
      </div>

      {/* Bento Grid Features */}
      <BentoGrid />

      {/* Testimonials */}
      <TestimonialsSection />

      {/* Footer */}
      <footer className="bg-black border-t border-white/10 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            {/* Brand */}
            <div className="text-2xl font-bold flex items-center gap-2">
                <div className="w-6 h-6 bg-white rounded flex items-center justify-center">
                    <span className="text-black font-serif italic text-xs font-bold">D</span>
                </div>
                <span>DeepCoach</span>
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
