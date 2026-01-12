// Landing page service - simulates API calls with randomized data

import {
  courseExamples,
  liveActivity,
  companies,
  testimonials,
  valueProps,
  stats
} from '../data/landingPageData';

/**
 * Shuffle array using Fisher-Yates algorithm
 */
const shuffleArray = (array) => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

/**
 * Get a random subset of items from an array
 */
const getRandomSubset = (array, count) => {
  const shuffled = shuffleArray(array);
  return shuffled.slice(0, count);
};

/**
 * Get random courses for the rotating card display
 * @param {number} count - Number of courses to return
 * @returns {Array} Random course examples
 */
export const getRandomCourses = (count = 6) => {
  return getRandomSubset(courseExamples, count);
};

/**
 * Get live activity feed with randomized order
 * @param {number} count - Number of activity items to return
 * @returns {Array} Random activity items
 */
export const getLiveActivity = (count = 5) => {
  return getRandomSubset(liveActivity, count);
};

/**
 * Get a single random live activity item (for ticker)
 * @returns {Object} Single activity item
 */
export const getRandomLiveActivityItem = () => {
  const randomIndex = Math.floor(Math.random() * liveActivity.length);
  return liveActivity[randomIndex];
};

/**
 * Get company logos in random order
 * @returns {Array} Shuffled company names
 */
export const getCompanies = () => {
  return shuffleArray(companies);
};

/**
 * Get testimonials
 * @returns {Array} All testimonials
 */
export const getTestimonials = () => {
  return testimonials;
};

/**
 * Get value propositions
 * @returns {Array} All value props
 */
export const getValueProps = () => {
  return valueProps;
};

/**
 * Get stats with slight randomization to feel dynamic
 * @returns {Object} Stats object with randomized values
 */
export const getStats = () => {
  return {
    coursesCreatedToday: stats.coursesCreatedToday + Math.floor(Math.random() * 50),
    totalLearners: stats.totalLearners + Math.floor(Math.random() * 100),
    completionRate: stats.completionRate
  };
};

/**
 * Simulate fetching all landing page data
 * Returns a promise to mimic async API behavior
 * @returns {Promise<Object>} All landing page data
 */
export const fetchLandingPageData = () => {
  return new Promise((resolve) => {
    // Simulate network delay
    setTimeout(() => {
      resolve({
        courses: getRandomCourses(6),
        activity: getLiveActivity(5),
        companies: getCompanies(),
        testimonials: getTestimonials(),
        valueProps: getValueProps(),
        stats: getStats()
      });
    }, 300);
  });
};

/**
 * Get a stream of rotating courses (for continuous card rotation)
 * @returns {Array} All courses shuffled
 */
export const getRotatingCourses = () => {
  return shuffleArray(courseExamples);
};
