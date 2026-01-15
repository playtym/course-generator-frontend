// components/CourseViewerPage.jsx

import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import CourseViewer from './CourseViewer';
import { getCourse } from '../services/api';

/**
 * CourseViewerPage Component
 * Wrapper component that fetches course data and renders CourseViewer
 */
const CourseViewerPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const courseId = searchParams.get('id');

  const [courseData, setCourseData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!courseId) {
      navigate('/dashboard');
      return;
    }

    const loadCourse = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await getCourse(courseId);

        // Check if course has an outline (backend returns course_outline)
        if (!data.course_outline) {
          setError('Course outline not found. The course may still be generating.');
          return;
        }

        setCourseData(data);
      } catch (err) {
        console.error('Failed to load course:', err);
        setError(err.message || 'Failed to load course');
      } finally {
        setLoading(false);
      }
    };

    loadCourse();
  }, [courseId, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
          <p className="mt-4 text-gray-400">Loading course...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-[#111111] border border-gray-800 rounded-lg shadow-xl shadow-black/50 p-6">
          <div className="text-center">
            <div className="text-red-400 text-5xl mb-4">⚠️</div>
            <h2 className="text-xl font-bold text-gray-100 mb-2">Error Loading Course</h2>
            <p className="text-gray-400 mb-6">{error}</p>
            <button
              onClick={() => navigate('/dashboard')}
              className="px-6 py-2 bg-gray-800 text-gray-100 border border-gray-700 rounded-lg hover:bg-gray-700 hover:shadow-lg hover:shadow-orange-500/20 transition-all"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!courseData) {
    return null;
  }

  return (
    <CourseViewer
      courseId={courseId}
      courseOutline={courseData.course_outline}
      isTechnicalCourse={courseData.is_technical || false}
      isOwner={courseData.is_owner || false}
      bannerImageUrl={courseData.banner_image_url || null}
    />
  );
};

export default CourseViewerPage;
