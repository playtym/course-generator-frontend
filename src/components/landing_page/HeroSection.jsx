import { useNavigate } from 'react-router-dom';
import { Home } from 'lucide-react';
import GoogleLogin from '../GoogleLogin';
import EmailLogin from '../EmailLogin';
import RotatingCourseCards from './RotatingCourseCards';
import { isAuthenticated } from '../../services/auth';

const HeroSection = () => {
  const navigate = useNavigate();

  const handleLoginSuccess = () => {
    // Check if there's a saved redirect URL from a protected route
    const redirectUrl = sessionStorage.getItem('redirectAfterLogin');
    if (redirectUrl) {
      sessionStorage.removeItem('redirectAfterLogin');
      navigate(redirectUrl);
    } else {
      // Default to course page if no saved redirect
      navigate('/course');
    }
  };

  return (
    <section className="relative min-h-screen bg-black pt-20 pb-12 px-4 sm:px-6 lg:px-8">
      {/* Dashboard Button (only shown if authenticated) */}
      {isAuthenticated() && (
        <div className="absolute top-4 right-4 z-50">
          <button
            onClick={() => navigate('/dashboard')}
            className="px-4 py-2 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-lg hover:from-purple-600 hover:to-blue-600 transition-all shadow-lg shadow-purple-500/30 flex items-center gap-2 font-medium"
          >
            <Home className="w-4 h-4" />
            <span>Dashboard</span>
          </button>
        </div>
      )}

      {/* Background gradient effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl"></div>
      </div>

      <div className="relative max-w-7xl mx-auto min-h-[calc(100vh-8rem)]">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-center min-h-[calc(100vh-8rem)]">
          {/* Left side - Branding + Auth */}
          <div className="flex flex-col justify-center px-4 lg:px-12">
            {/* Part A: Branding (Outside the Card) */}
            <div className="mb-12">
              {/* Logo */}
              <div className="text-3xl font-bold mb-6">
                <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent">
                  DeepCoach
                </span>
              </div>

              {/* Headline */}
              <h1 className="text-5xl lg:text-6xl font-bold text-white leading-tight">
                Scale innovation by scaling learning
              </h1>

              {/* Sub-headline */}
              <p className="text-xl text-gray-400 mt-4">
                Build capabilities faster with AI-powered, personalized learning paths that adapt to your team's needs.
              </p>
            </div>

            {/* Part B: Auth Card (Action Box) */}
            <div className="w-full max-w-md">
              <div className="bg-gray-900/50 backdrop-blur-xl border border-white/10 shadow-2xl rounded-2xl p-8">
                {/* Authentication Options - Email First */}
                <div className="space-y-5">
                  {/* Primary Action: Email Login */}
                  <EmailLogin onSuccess={handleLoginSuccess} />

                  {/* Divider */}
                  <div className="flex items-center gap-4">
                    <div className="flex-1 border-t border-gray-700"></div>
                    <span className="text-gray-500 text-sm">or</span>
                    <div className="flex-1 border-t border-gray-700"></div>
                  </div>

                  {/* Secondary Action: Google Login (Ghost variant) */}
                  <GoogleLogin onSuccess={handleLoginSuccess} variant="ghost" />
                </div>

                {/* Micro copy */}
                <p className="text-xs text-gray-500 text-center mt-6">
                  Google sign-in provides learner access only. Use a work email to create courses.
                </p>
              </div>
            </div>
          </div>

          {/* Right side - Rotating Course Cards (50%) */}
          <div className="hidden lg:block h-[600px]">
            <RotatingCourseCards />
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
