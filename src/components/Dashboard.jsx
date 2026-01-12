// components/Dashboard.jsx

import { useEffect, useState } from 'react';
import { getDashboard, deleteCourse, getCourseScopingData } from '../services/api';
import { getCurrentUser, logout } from '../services/auth';
import ShareModal from './ShareModal';
import { Share2, Lock, Globe, ChevronDown, ChevronUp, MessageSquare } from 'lucide-react';

/**
 * Dashboard Component
 * Displays all courses for the current user with ability to:
 * - View course list
 * - Continue/view existing courses
 * - Delete courses
 * - Start new course
 */
const Dashboard = ({ onStartNewCourse, onSelectCourse, onViewCourse }) => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null);
  const [deletingCourseId, setDeletingCourseId] = useState(null);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [selectedCourseForShare, setSelectedCourseForShare] = useState(null);
  const [expandedCourseId, setExpandedCourseId] = useState(null);
  const [scopingData, setScopingData] = useState({});

  useEffect(() => {
    const currentUser = getCurrentUser();
    setUser(currentUser);
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getDashboard();
      setCourses(data.courses || []);
    } catch (err) {
      console.error('Failed to load dashboard:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCourse = async (courseId) => {
    if (!confirm('Are you sure you want to delete this course? This action cannot be undone.')) {
      return;
    }

    try {
      setDeletingCourseId(courseId);
      await deleteCourse(courseId);
      // Reload dashboard after deletion
      await loadDashboard();
    } catch (err) {
      console.error('Failed to delete course:', err);
      alert(`Failed to delete course: ${err.message}`);
    } finally {
      setDeletingCourseId(null);
    }
  };

  const handleLogout = () => {
    logout();
    window.location.href = '/login';
  };

  const handleShareCourse = (course) => {
    setSelectedCourseForShare(course);
    setShareModalOpen(true);
  };

  const closeShareModal = async () => {
    setShareModalOpen(false);
    setSelectedCourseForShare(null);
    // Reload dashboard to update privacy status
    await loadDashboard();
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getStageDisplay = (stage) => {
    const stageMap = {
      'waiting_for_user_input': 'Waiting for input',
      'processing_responses': 'Processing...',
      'agent_planning': 'Planning course...',
      'completed': 'Ready',
    };
    return stageMap[stage] || stage;
  };

  const getProgressPercentage = (course) => {
    if (course.blocks_total === 0) return 0;
    return Math.round((course.blocks_completed / course.blocks_total) * 100);
  };

  const toggleCourseDetails = async (courseId) => {
    if (expandedCourseId === courseId) {
      // Collapse if already expanded
      setExpandedCourseId(null);
    } else {
      // Expand and fetch scoping data if not already loaded
      setExpandedCourseId(courseId);
      if (!scopingData[courseId]) {
        try {
          const data = await getCourseScopingData(courseId);
          setScopingData(prev => ({
            ...prev,
            [courseId]: data
          }));
        } catch (err) {
          console.error('Failed to load scoping data:', err);
          setScopingData(prev => ({
            ...prev,
            [courseId]: { error: 'Failed to load details' }
          }));
        }
      }
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-black">
        <div className="text-center">
          <div className="relative w-16 h-16 mx-auto mb-6">
            <div className="absolute inset-0 rounded-full border-t-2 border-primary-500 animate-spin"></div>
            <div className="absolute inset-2 rounded-full border-r-2 border-secondary-500 animate-spin-slow"></div>
            <div className="absolute inset-4 rounded-full border-b-2 border-accent-cyan animate-pulse"></div>
          </div>
          <p className="text-gray-400 font-light tracking-wide animate-pulse">Loading intelligence...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-bg text-gray-100">
      {/* Header */}
      <div className="sticky top-0 z-50 backdrop-blur-xl bg-dark-bg/60 border-b border-dark-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2 group cursor-pointer">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-secondary-600 flex items-center justify-center shadow-lg shadow-primary-500/20 group-hover:scale-110 transition-transform">
                <span className="text-white font-bold text-lg">AI</span>
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-gray-100 to-gray-400 bg-clip-text text-transparent">DeepCoach</h1>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              {user && (
                <span className="text-sm text-gray-400 font-medium hidden sm:block">
                  {user.name}
                </span>
              )}
              <div className="h-6 w-px bg-dark-border hidden sm:block"></div>
              <button
                onClick={onStartNewCourse}
                className="group relative px-5 py-2 overflow-hidden rounded-full bg-primary-600 text-white shadow-lg shadow-primary-500/25 transition-all w-10 h-10 sm:w-auto sm:h-auto flex items-center justify-center sm:block"
              >
                <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-shimmer" />
                <span className="relative font-medium flex items-center gap-2">
                  <span className="sm:hidden text-lg">+</span>
                  <span className="hidden sm:inline">New Course</span>
                </span>
              </button>
              <button
                onClick={handleLogout}
                className="p-2 text-gray-400 hover:text-white transition-colors"
                title="Logout"
              >
                <div className="w-8 h-8 rounded-full bg-dark-card border border-dark-border flex items-center justify-center hover:bg-dark-elem-hover transition-colors">
                  <span className="text-xs">Esc</span>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {error && (
          <div className="mb-8 bg-red-500/10 border border-red-500/20 text-red-200 px-6 py-4 rounded-xl flex items-center gap-3">
             <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
            <p className="font-medium text-sm">{error}</p>
          </div>
        )}

        <div className="mb-10">
          <h2 className="text-3xl font-bold text-white mb-2">My Courses</h2>
          <p className="text-gray-400">Library of AI-generated learning materials</p>
        </div>

        {courses.length === 0 ? (
          <div className="relative group rounded-3xl border border-dark-border bg-dark-card/30 backdrop-blur-sm p-12 text-center overflow-hidden">
             <div className="absolute inset-0 bg-gradient-to-br from-primary-500/5 to-secondary-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <div className="relative z-10 flex flex-col items-center">
              <div className="w-20 h-20 rounded-2xl bg-dark-card border border-dark-border flex items-center justify-center mb-6 shadow-2xl shadow-primary-500/10 group-hover:scale-110 transition-transform duration-500">
                <svg className="w-10 h-10 text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-white mb-2">No Generation History</h3>
              <p className="text-gray-400 max-w-md mx-auto mb-8 text-sm leading-relaxed">
                Your creative canvas is empty. Start a new session to generate personalized course content with our AI.
              </p>
              <button
                onClick={onStartNewCourse}
                className="px-8 py-3 rounded-xl bg-white text-black font-semibold hover:bg-gray-100 transition-all hover:scale-105 active:scale-95 shadow-xl shadow-white/10"
              >
                Create First Course
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => (
              <div
                key={course.course_id}
                className="group relative bg-dark-card/50 backdrop-blur-md border border-dark-border rounded-2xl hover:border-primary-500/30 transition-all duration-300 hover:shadow-2xl hover:shadow-primary-500/10 flex flex-col h-full overflow-hidden"
              >
                 {/* Spotlight Effect */}
                 <div className="absolute -inset-px opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none z-0 bg-gradient-to-br from-primary-500/10 via-transparent to-transparent rounded-2xl" />

                <div className="relative z-10 p-6 flex flex-col h-full">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1 mr-4">
                      <h3 className="text-lg font-bold text-white leading-tight group-hover:text-primary-300 transition-colors mb-1 line-clamp-1">
                        {course.title || course.topic}
                      </h3>
                      <p className="text-xs text-gray-500 font-mono">
                        {formatDate(course.created_at)}
                      </p>
                    </div>
                    <span
                      className={`px-2.5 py-1 text-[10px] uppercase tracking-wider font-bold rounded-full border ${
                        course.current_stage === 'completed'
                          ? 'bg-green-500/10 text-green-400 border-green-500/20'
                          : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                      }`}
                    >
                      {getStageDisplay(course.current_stage)}
                    </span>
                  </div>

                  <div className="flex-grow">
                    <p className="text-sm text-gray-400 mb-6 line-clamp-3 leading-relaxed">
                      {course.topic}
                    </p>
                    
                    {/* Course Details Toggle Button */}
                  <button
                    onClick={() => toggleCourseDetails(course.course_id)}
                    className="flex items-center gap-1 text-xs text-primary-400 hover:text-primary-300 transition-colors mb-3 group/details w-full hover:bg-primary-500/5 p-1 rounded -ml-1"
                  >
                    <MessageSquare className="w-3 h-3 transition-transform group-hover/details:scale-110" />
                    <span>{expandedCourseId === course.course_id ? 'Hide Prompt & Context' : 'View Prompt & Context'}</span>
                    {expandedCourseId === course.course_id ? (
                      <ChevronUp className="w-3 h-3 ml-auto" />
                    ) : (
                      <ChevronDown className="w-3 h-3 ml-auto" />
                    )}
                  </button>

                  {/* Expandable Course Details Section */}
                  {expandedCourseId === course.course_id && (
                    <div className="mb-4 p-3 bg-black/40 border border-white/5 rounded-lg text-xs animate-slide-up backdrop-blur-sm">
                      {scopingData[course.course_id] ? (
                        scopingData[course.course_id].error ? (
                          <p className="text-red-400">{scopingData[course.course_id].error}</p>
                        ) : (
                          <div className="space-y-3">
                            {/* Original Prompt */}
                            {scopingData[course.course_id].user_request && (
                              <div>
                                <h4 className="font-semibold text-gray-300 mb-1">Original Prompt:</h4>
                                <p className="text-gray-400 italic font-mono text-[10px] leading-relaxed">"{scopingData[course.course_id].user_request}"</p>
                              </div>
                            )}

                            {/* Clarifications */}
                            {scopingData[course.course_id].clarifications && scopingData[course.course_id].clarifications.length > 0 && (
                              <div>
                                <h4 className="font-semibold text-gray-300 mb-2">Clarifications:</h4>
                                <div className="space-y-2 max-h-32 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-gray-800 scrollbar-track-transparent">
                                  {scopingData[course.course_id].clarifications.map((clarification, idx) => (
                                    <div key={idx} className="pl-3 border-l-2 border-primary-800">
                                      <p className="text-gray-400 mb-1">
                                        <span className="text-primary-400 font-bold">Q:</span> {clarification.question}
                                      </p>
                                      <p className="text-gray-300">
                                        <span className="text-secondary-400 font-bold">A:</span> {clarification.response}
                                      </p>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* No data message */}
                            {!scopingData[course.course_id].user_request && (!scopingData[course.course_id].clarifications || scopingData[course.course_id].clarifications.length === 0) && (
                              <p className="text-gray-500 italic">No additional context.</p>
                            )}
                          </div>
                        )
                      ) : (
                        <div className="flex items-center justify-center py-4">
                           <div className="w-4 h-4 border-2 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
                        </div>
                      )}
                    </div>
                  )}

                    {course.blocks_total > 0 && (
                       <div className="mb-6">
                        <div className="flex justify-between text-[10px] uppercase tracking-wider text-gray-500 mb-2">
                          <span className="font-semibold">Completion</span>
                          <span className="font-mono">{getProgressPercentage(course)}%</span>
                        </div>
                        <div className="w-full bg-dark-bg/80 rounded-full h-1.5 overflow-hidden">
                          <div
                            className="bg-gradient-to-r from-primary-500 to-secondary-500 h-full rounded-full transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(14,165,233,0.5)]"
                            style={{ width: `${getProgressPercentage(course)}%` }}
                          ></div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="pt-4 mt-auto border-t border-white/5 flex gap-2">
                    <button
                      onClick={() => {
                         if (course.current_stage === 'completed') {
                           onViewCourse(course.course_id);
                         } else {
                           onSelectCourse(course.course_id);
                         }
                       }}
                      className="flex-1 py-2.5 bg-white text-black text-xs font-bold rounded-lg hover:bg-gray-200 transition-colors shadow-lg shadow-white/5 active:scale-95"
                    >
                      {course.current_stage === 'completed' ? 'Open Course' : 'Continue Generation'}
                    </button>
                    
                    {course.current_stage === 'completed' && (
                       <button
                         onClick={() => handleShareCourse(course)}
                         className="p-2.5 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors border border-transparent hover:border-white/10"
                         title="Share"
                       >
                         <Share2 className="w-4 h-4" />
                       </button>
                    )}
                    
                     <button
                      onClick={() => handleDeleteCourse(course.course_id)}
                      disabled={deletingCourseId === course.course_id}
                      className="p-2.5 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors border border-transparent hover:border-red-500/20"
                      title="Delete"
                    >
                      {deletingCourseId === course.course_id ? (
                        <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                      ) : (
                         <div className="w-4 h-4 flex flex-col items-center justify-center gap-[2px]">
                           <div className="w-3 h-[2px] bg-current rounded-full"></div>
                           <div className="w-3 h-[2px] bg-current rounded-full"></div>
                         </div>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Share Modal */}
      {selectedCourseForShare && (
        <ShareModal
          courseId={selectedCourseForShare.course_id}
          courseTitle={selectedCourseForShare.topic}
          isOpen={shareModalOpen}
          onClose={closeShareModal}
          onPrivacyChange={loadDashboard}
        />
      )}
    </div>
  );
};

export default Dashboard;
