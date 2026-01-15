import { Quote, Building2, ShieldCheck, FileText } from 'lucide-react';

const TestimonialsSection = () => {
  // Hardcoded Dense Learning Testimonials
  const testimonials = [
    {
      quote: "We converted our entire Sales Playbook into a certification track in 30 minutes. New hires are ramping 2x faster.",
      author: "VP of Sales",
      company: "Rippling",
      icon: FileText
    },
    {
      quote: "Finally, a way to verify that our engineers have actually read the compliance policies. The audit logs are a lifesaver.",
      author: "CISO",
      company: "Retool",
      icon: ShieldCheck
    },
    {
      quote: "It turned our messy Google Docs into a clean, professional training portal. The employees actually enjoy doing the compliance training now.",
      author: "HR Director",
      company: "Vercel",
      icon: Building2
    }
  ];

  return (
    <section className="bg-black py-24 px-4 sm:px-6 lg:px-8 border-t border-white/5 relative overflow-hidden">
      {/* Dense Learning Ambient Background */}
      <div className="absolute top-0 right-0 w-1/3 h-full bg-orange-500/5 blur-3xl pointer-events-none"></div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Section header */}
        <div className="mb-20 md:text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-block px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 text-xs font-mono mb-4 uppercase tracking-widest">
            Enterprise Grade
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-white tracking-tight">
            Built for <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-yellow-400">dense learning</span>.
          </h2>
          <p className="text-xl text-gray-400 font-light max-w-2xl mx-auto">
            Engineers don't want fluff. They want structured knowledge graphs.
          </p>
        </div>

        {/* Testimonials grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((testimonial, index) => {
             const Icon = testimonial.icon;
             return (
                <div
                  key={index}
                  className="group relative flex flex-col justify-between bg-[#0A0A0A] border border-white/5 hover:border-orange-500/30 rounded-2xl p-8 transition-all duration-300 hover:bg-orange-950/[0.05]"
                >
                  <div>
                    {/* Header with Icon */}
                    <div className="flex justify-between items-start mb-6">
                        <Quote className="w-8 h-8 text-orange-500/20 group-hover:text-orange-500 transition-colors" />
                        <div className="p-2 rounded-lg bg-white/5 border border-white/5 group-hover:border-orange-500/20 transition-colors">
                            <Icon size={16} className="text-gray-500 group-hover:text-orange-400 transition-colors" />
                        </div>
                    </div>

                    {/* Quote text */}
                    <p className="text-lg text-gray-300 leading-relaxed mb-8 font-light italic">
                      "{testimonial.quote}"
                    </p>
                  </div>

                  {/* Author */}
                  <div className="flex items-center gap-4 border-t border-white/5 pt-6">
                    <div className="w-10 h-10 rounded-full bg-[#111] border border-white/10 flex items-center justify-center font-bold text-sm text-white group-hover:border-orange-500/50 group-hover:text-orange-500 transition-colors">
                        {testimonial.company.charAt(0)}
                    </div>
                    <div>
                        <p className="text-white text-sm font-bold tracking-wide group-hover:text-orange-100 transition-colors">
                            {testimonial.author}
                        </p>
                        <p className="text-gray-500 text-xs uppercase tracking-wider font-mono mt-0.5">
                            {testimonial.company}
                        </p>
                    </div>
                  </div>
                </div>
             );
          })}
        </div>
      </div>
    </section>
  );
};


export default TestimonialsSection;
