import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
      <div className="max-w-2xl text-center px-6">
        {/* Title */}
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
          Geophysics AI App
        </h1>

        {/* Subtitle */}
        <p className="mt-6 text-lg text-slate-300 leading-relaxed">
          Platform berbasis kecerdasan buatan untuk membantu analisis dan
          interpretasi data geofisika secara cepat, akurat, dan efisien.
        </p>

        {/* Action Button */}
        <div className="mt-10 flex justify-center">
          <Link
            href="/upload"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-base font-semibold shadow-lg shadow-blue-600/30 transition-all duration-300 hover:bg-blue-500 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-400"
          >
            Mulai Upload Data
            <span aria-hidden>🚀</span>
          </Link>
        </div>

        {/* Footer note */}
        <p className="mt-8 text-sm text-slate-400">
          Mendukung data geofisika untuk analisis berbasis AI
        </p>
      </div>
    </main>
  );
}
