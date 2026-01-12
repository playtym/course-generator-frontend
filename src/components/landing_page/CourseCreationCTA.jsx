import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';

const CourseCreationCTA = () => {
  const navigate = useNavigate();

  const handleCreateCourse = () => {
    // Check if user is authenticated
    const token = localStorage.getItem('jwt_token');
    if (token) {
      navigate('/course');
    } else {
      // Scroll to top to show sign in
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <section className="bg-gradient-to-b from-black via-gray-900 to-black py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        {/* Main CTA */}
        <div className="text-center">
          <h2 className="text-4xl lg:text-5xl font-bold text-white mb-4">
            What do you want to learn?
          </h2>
          <p className="text-gray-400 text-lg mb-8">
            Start with a single prompt. Give your personal requirements and let our AI build a tailored course for you.
          </p>

          {/* Input with create button */}
          <div className="max-w-2xl mx-auto relative">
            <div className="bg-gray-900/50 border border-gray-700 rounded-2xl p-2 backdrop-blur-sm hover:border-gray-600 transition-colors">
              <div className="flex items-center gap-3">
                <button
                  onClick={handleCreateCourse}
                  className="flex items-center justify-center w-8 h-8 bg-gray-800 hover:bg-gray-700 rounded-lg transition-all flex-shrink-0"
                >
                  <Plus className="w-4 h-4 text-gray-400" />
                </button>
                <input
                  type="text"
                  placeholder="Ask AI to build..."
                  onClick={handleCreateCourse}
                  readOnly
                  className="flex-1 bg-transparent text-white placeholder-gray-500 outline-none text-lg cursor-pointer"
                />
              </div>
            </div>
            <p className="text-xs text-gray-600 mt-3 text-left pl-4">
              Input becomes active after sign-in
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CourseCreationCTA;
