import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden bg-cl-bg">
      {/* Background mesh gradient */}
      <div className="absolute inset-0 gradient-mesh" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-cl-primary/5 rounded-full blur-[120px]" />

      <div className="relative z-10 max-w-5xl text-center space-y-8 px-6">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 bg-cl-primary/10 border border-cl-primary/20 rounded-full px-5 py-2 text-sm text-indigo-300 animate-fade-in">
          <span className="w-2 h-2 bg-cl-primary rounded-full animate-pulse" />
          Powered by Gemini Flash + Live Job Market Data
        </div>

        {/* Hero heading */}
        <h1 className="text-7xl md:text-8xl font-display font-bold tracking-tight animate-slide-up">
          Career<span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-violet-400 to-purple-400">Lens</span>{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">AI</span>
        </h1>

        {/* Subtitle */}
        <p className="text-xl md:text-2xl text-cl-muted max-w-2xl mx-auto leading-relaxed animate-slide-up" style={{ animationDelay: "100ms" }}>
          Upload your resume. Get a real-time ATS score, identify skill gaps,
          and receive AI-powered suggestions backed by live job market data.
        </p>

        {/* Stats row */}
        <div className="flex items-center justify-center gap-8 text-sm text-cl-muted animate-fade-in" style={{ animationDelay: "200ms" }}>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-cl-success" />
            <span>Real-time ATS Scoring</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-cl-warning" />
            <span>Live Job Market Data</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-cl-primary" />
            <span>AI Skill Gap Analysis</span>
          </div>
        </div>

        {/* CTA Buttons */}
        <div className="flex gap-4 justify-center animate-slide-up" style={{ animationDelay: "300ms" }}>
          <Link
            href="/auth/register"
            className="bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 px-8 py-3.5 rounded-xl font-semibold transition-all duration-300 shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:-translate-y-0.5"
          >
            Get Started Free
          </Link>
          <Link
            href="/auth/login"
            className="bg-white/5 hover:bg-white/10 px-8 py-3.5 rounded-xl font-semibold transition-all duration-300 border border-white/10 hover:border-white/20 hover:-translate-y-0.5"
          >
            Sign In
          </Link>
        </div>

        {/* Bottom feature pills */}
        <div className="flex flex-wrap justify-center gap-3 pt-4 animate-fade-in" style={{ animationDelay: "400ms" }}>
          {["ATS Score", "Skill Gaps", "Resume Rewrite", "Salary Intel", "Cover Letter AI", "Job Tracker"].map((feature) => (
            <span
              key={feature}
              className="px-4 py-1.5 rounded-full text-xs font-medium bg-surface border border-cl-border text-cl-muted"
            >
              {feature}
            </span>
          ))}
        </div>
      </div>
    </main>
  );
}
