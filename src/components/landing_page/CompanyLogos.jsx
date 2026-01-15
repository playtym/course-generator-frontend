const CompanyLogos = () => {
  return (
    <section className="py-10 overflow-hidden border-b border-white/5 bg-black">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="text-center text-xs font-semibold text-gray-400 uppercase tracking-[0.2em] mb-8">
          Trusted by forward-thinking teams
        </p>
        <div className="flex justify-center gap-12 md:gap-20 items-center opacity-30 grayscale hover:opacity-100 transition-opacity duration-500">
            {/* Simple Text Logos for the minimal look - replaced with real-sounding placeholders */}
            <span className="text-xl font-bold text-white tracking-tighter">Notion</span>
            <span className="text-xl font-bold text-white font-serif">Rippling</span>
            <span className="text-xl font-bold text-white font-mono">Linear</span>
            <span className="text-xl font-black text-white italic">Vercel</span>
            <span className="text-xl font-bold text-white tracking-widest">Retool</span>
        </div>
      </div>
    </section>
  );
};

export default CompanyLogos;
