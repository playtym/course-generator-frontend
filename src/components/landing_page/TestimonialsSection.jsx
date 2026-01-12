import { useState, useEffect } from 'react';
import { getTestimonials } from '../../services/landingPageService';

const TestimonialsSection = () => {
  const [testimonials, setTestimonials] = useState([]);

  useEffect(() => {
    setTestimonials(getTestimonials());
  }, []);

  return (
    <section className="bg-gradient-to-br from-purple-900 via-purple-800 to-pink-900 py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Section header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-white mb-4">
            What Learners Are Saying
          </h2>
          <p className="text-purple-200 text-lg">
            Join thousands who are mastering new skills every day
          </p>
        </div>

        {/* Testimonials grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <div
              key={index}
              className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-8 hover:bg-white/15 transition-all duration-300 hover:transform hover:-translate-y-1"
            >
              {/* Quote icon */}
              <div className="text-4xl text-purple-300 mb-4">"</div>

              {/* Quote text */}
              <p className="text-white text-lg leading-relaxed mb-6">
                {testimonial.quote}
              </p>

              {/* Author */}
              <p className="text-purple-200 text-sm font-medium">
                {testimonial.author}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
