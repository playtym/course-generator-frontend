import { useState, useEffect } from 'react';
import { getRotatingCourses } from '../../services/landingPageService';

// Colorful gradient combinations
const cardGradients = [
  'from-blue-500 to-cyan-500',
  'from-purple-500 to-pink-500',
  'from-green-500 to-emerald-500',
  'from-orange-500 to-red-500',
  'from-indigo-500 to-purple-500',
];

const CourseCard = ({ course, stackPosition, gradientIndex }) => {
  // 3D stack positioning
  const getStackStyle = () => {
    const positions = {
      0: { translateZ: 0, translateY: 0, scale: 1, opacity: 1, zIndex: 5 },
      1: { translateZ: -40, translateY: 10, scale: 0.95, opacity: 0.8, zIndex: 4 },
      2: { translateZ: -80, translateY: 20, scale: 0.9, opacity: 0.6, zIndex: 3 },
      3: { translateZ: -120, translateY: 30, scale: 0.85, opacity: 0.4, zIndex: 2 },
      4: { translateZ: -160, translateY: 40, scale: 0.8, opacity: 0.2, zIndex: 1 },
    };

    const pos = positions[stackPosition] || positions[4];

    return {
      transform: `translateZ(${pos.translateZ}px) translateY(${pos.translateY}px) scale(${pos.scale})`,
      opacity: pos.opacity,
      zIndex: pos.zIndex,
    };
  };

  const gradient = cardGradients[gradientIndex % cardGradients.length];

  return (
    <div
      className={`absolute w-full max-w-md bg-gradient-to-br ${gradient} rounded-2xl p-6 shadow-2xl border border-white/20`}
      style={{
        ...getStackStyle(),
        transition: 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
        transformStyle: 'preserve-3d',
      }}
    >
      <div className="flex flex-col h-full">
        <h3 className="text-xl font-bold text-white mb-3 line-clamp-2">
          {course.title}
        </h3>
        <p className="text-white/90 text-sm mb-4 flex-grow line-clamp-2">
          {course.description}
        </p>
        <div className="flex items-center justify-between">
          <div className="text-white/70 text-xs">
            <span className="font-medium text-white">{course.creator.split(' from ')[0]}</span>
            <span className="mx-1">·</span>
            <span>{course.timeAgo}</span>
          </div>
        </div>
        <div className="flex gap-2 mt-3 flex-wrap">
          {course.tags.map((tag, idx) => (
            <span
              key={idx}
              className="px-3 py-1 bg-white/20 text-white text-xs rounded-full border border-white/30 backdrop-blur-sm"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

const RotatingCourseCards = () => {
  const [courses, setCourses] = useState([]);
  const [activeIndices, setActiveIndices] = useState([0, 1, 2, 3, 4]);

  useEffect(() => {
    // Load courses on mount
    const loadedCourses = getRotatingCourses();
    setCourses(loadedCourses);
  }, []);

  useEffect(() => {
    if (courses.length === 0) return;

    // Rotate cards every 3 seconds
    const interval = setInterval(() => {
      setActiveIndices(prev =>
        prev.map(index => (index + 1) % courses.length)
      );
    }, 3000);

    return () => clearInterval(interval);
  }, [courses]);

  if (courses.length === 0) return null;

  return (
    <div
      className="relative w-full h-full min-h-[600px] flex items-center justify-center"
      style={{
        perspective: '1000px',
      }}
    >
      {/* Simplified background glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-purple-500/10 via-pink-500/10 to-blue-500/10 rounded-full blur-3xl"></div>
      </div>

      {/* 3D Stacked Course Cards */}
      <div
        className="relative"
        style={{
          transformStyle: 'preserve-3d',
          width: '100%',
          maxWidth: '28rem',
          height: '400px',
        }}
      >
        {activeIndices.map((courseIndex, stackPosition) => {
          const course = courses[courseIndex];

          return (
            <CourseCard
              key={`${courseIndex}-${stackPosition}`}
              course={course}
              stackPosition={stackPosition}
              gradientIndex={courseIndex}
            />
          );
        })}
      </div>
    </div>
  );
};

export default RotatingCourseCards;
