import { useState, useEffect } from 'react';
import { getCompanies } from '../../services/landingPageService';

const CompanyLogos = () => {
  const [companies, setCompanies] = useState([]);

  useEffect(() => {
    setCompanies(getCompanies());
  }, []);

  return (
    <section className="bg-gray-950 py-16 px-4 sm:px-6 lg:px-8 border-y border-gray-900">
      <div className="max-w-6xl mx-auto">
        {/* Section header */}
        <div className="text-center mb-12">
          <h3 className="text-gray-500 text-sm font-semibold uppercase tracking-wider mb-8">
            Trusted by learners from
          </h3>
        </div>

        {/* Company logos grid */}
        <div className="flex flex-wrap justify-center items-center gap-8 lg:gap-12">
          {companies.map((company, index) => (
            <div
              key={index}
              className="flex items-center justify-center min-w-[120px] h-12 px-6 bg-gray-900/50 border border-gray-800 rounded-xl hover:border-gray-700 transition-all group"
            >
              <span className="text-gray-400 font-semibold text-sm group-hover:text-gray-300 transition-colors">
                {company}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CompanyLogos;
