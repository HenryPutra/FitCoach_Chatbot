import Link from "next/link";
import Navbar from "@/components/navbar";
import { Dumbbell, Sparkles, BrainCircuit, Activity, ChevronRight, Check } from "lucide-react";

export default function Home() {
  return (
    <div className="flex-1 flex flex-col bg-background-base">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative pt-20 pb-24 overflow-hidden flex flex-col items-center justify-center text-center px-4">
        {/* Glow Spheres */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full bg-primary-orange/5 blur-[120px] pointer-events-none" />
        <div className="absolute top-1/3 left-1/3 w-[300px] h-[300px] rounded-full bg-accent-lime/5 blur-[120px] pointer-events-none" />

        <div className="max-w-4xl mx-auto z-10 space-y-8 flex flex-col items-center">
          {/* Tagline */}
          <div className="inline-flex items-center space-x-2 px-3 py-1 bg-white/5 border border-white/5 rounded-full backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-accent-lime animate-pulse" />
            <span className="text-[10px] font-bold tracking-wider text-zinc-300 uppercase">
              Didukung oleh Google Gemini Flash
            </span>
          </div>

          {/* Main Title */}
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight font-outfit max-w-3xl leading-[1.1] text-white">
            Tubuh Anda. <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-orange to-red-500">Kecerdasan AI.</span><br />
            Rencana Sempurna.
          </h1>

          {/* Subtitle */}
          <p className="max-w-xl mx-auto text-zinc-400 text-sm sm:text-base leading-relaxed">
            FitCoach AI merancang program latihan yang sangat personal berdasarkan target kebugaran, peralatan yang Anda miliki, serta kendala fisik Anda. Pantau perkembangan latihan secara dinamis dan berkonsultasi langsung dengan Pelatih AI pribadi Anda.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4 w-full max-w-md">
            <Link
              href="/login"
              className="w-full sm:w-auto px-8 py-3.5 text-xs font-semibold glass-btn-primary flex items-center justify-center space-x-2 cursor-pointer shadow-lg shadow-primary-orange/10 hover:shadow-primary-orange/20"
            >
              <span>Buat Program Latihan</span>
              <ChevronRight className="h-4 w-4" />
            </Link>
            <Link
              href="/login"
              className="w-full sm:w-auto px-8 py-3.5 text-xs font-semibold glass-btn-secondary flex items-center justify-center cursor-pointer text-zinc-300 hover:text-white"
            >
              Masuk Akun
            </Link>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 border-t border-white/5 bg-black/20">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center space-y-3">
            <h2 className="text-2xl sm:text-3xl font-extrabold font-outfit text-white">
              Fitur Unggulan Kami
            </h2>
            <p className="text-zinc-500 text-xs sm:text-sm max-w-lg mx-auto">
              Semua yang Anda butuhkan untuk merancang, menjalankan, dan memantau performa latihan dalam satu antarmuka web yang modern.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
            {/* Feature 1 */}
            <div className="glass-panel glass-panel-hover rounded-2xl p-6 border border-white/5 space-y-4">
              <div className="h-10 w-10 rounded-xl bg-primary-orange/10 border border-primary-orange/20 flex items-center justify-center">
                <BrainCircuit className="h-5 w-5 text-primary-orange" />
              </div>
              <h3 className="text-base font-bold font-outfit text-white">Program Latihan Kustom</h3>
              <p className="text-zinc-400 text-xs leading-relaxed">
                Bukan template kaku. Perencana AI mengevaluasi ketersediaan alat Anda (gym, rumah, beban tubuh) dan riwayat cedera untuk menyusun program mingguan yang sesuai dengan jadwal Anda.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="glass-panel glass-panel-hover rounded-2xl p-6 border border-white/5 space-y-4">
              <div className="h-10 w-10 rounded-xl bg-accent-lime/10 border border-accent-lime/20 flex items-center justify-center">
                <Activity className="h-5 w-5 text-accent-lime" />
              </div>
              <h3 className="text-base font-bold font-outfit text-white">Pencatatan Latihan Interaktif</h3>
              <p className="text-zinc-400 text-xs leading-relaxed">
                Alat panduan latihan langkah demi langkah. Catat set, repetisi, dan gerakan latihan Anda dengan timer istirahat otomatis yang dioptimalkan untuk HP maupun laptop.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="glass-panel glass-panel-hover rounded-2xl p-6 border border-white/5 space-y-4">
              <div className="h-10 w-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
                <Dumbbell className="h-5 w-5 text-cyan-400" />
              </div>
              <h3 className="text-base font-bold font-outfit text-white">Konsultasi Pelatih AI</h3>
              <p className="text-zinc-400 text-xs leading-relaxed">
                Butuh alternatif gerakan karena alat di gym penuh? Mengalami nyeri lutut? Kirim chat ke Pelatih AI pribadi Anda untuk memodifikasi program atau bertanya tentang menu makanan sehat.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Technical Advantages Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 border-t border-white/5 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div className="space-y-6">
          <h2 className="text-3xl font-extrabold font-outfit text-white">
            Didesain untuk Performa & Konsistensi Latihan
          </h2>
          <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed">
            Dengan memadukan kecerdasan AI dan pencatatan riwayat latihan, FitCoach AI belajar dari setiap volume latihan Anda untuk memastikan perkembangan yang konsisten.
          </p>
          
          <ul className="space-y-3.5 text-xs text-zinc-300">
            <li className="flex items-center space-x-3">
              <div className="h-5 w-5 rounded-full bg-primary-orange/15 border border-primary-orange/20 flex items-center justify-center flex-shrink-0">
                <Check className="h-3 w-3 text-primary-orange" />
              </div>
              <span>Pemantauan kelebihan beban bertahap (progressive overload) melalui grafik otomatis</span>
            </li>
            <li className="flex items-center space-x-3">
              <div className="h-5 w-5 rounded-full bg-primary-orange/15 border border-primary-orange/20 flex items-center justify-center flex-shrink-0">
                <Check className="h-3 w-3 text-primary-orange" />
              </div>
              <span>Pemberian rekomendasi latihan alternatif yang adaptif berdasarkan masukan latihan</span>
            </li>
            <li className="flex items-center space-x-3">
              <div className="h-5 w-5 rounded-full bg-primary-orange/15 border border-primary-orange/20 flex items-center justify-center flex-shrink-0">
                <Check className="h-3 w-3 text-primary-orange" />
              </div>
              <span>Keamanan akun terjamin dan sinkronisasi data database Postgres instan</span>
            </li>
          </ul>
        </div>
        
        <div className="relative glass-panel rounded-2xl p-8 border border-white/5 space-y-6 shadow-2xl bg-zinc-950/20">
          <div className="absolute inset-0 bg-gradient-to-tr from-primary-orange/5 via-transparent to-transparent pointer-events-none rounded-2xl" />
          
          <div className="flex items-center justify-between pb-4 border-b border-white/5">
            <div className="flex items-center space-x-2">
              <div className="h-2 w-2 rounded-full bg-primary-orange animate-ping" />
              <span className="text-2xs font-semibold text-zinc-400 uppercase tracking-wider">Program Aktif</span>
            </div>
            <span className="text-3xs font-mono text-zinc-500">v1.0.4</span>
          </div>

          <div className="space-y-4">
            <h4 className="text-sm font-bold text-white font-outfit">Hari 1: Latihan Push (Dada & Bahu)</h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-xl bg-white/2 border border-white/3 text-xs">
                <span className="text-zinc-300 font-medium">1. Incline DB Bench Press</span>
                <span className="text-zinc-500 font-mono">4 set x 8-12 rep</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-white/2 border border-white/3 text-xs">
                <span className="text-zinc-300 font-medium">2. Overhead Barbell Press</span>
                <span className="text-zinc-500 font-mono">3 set x 8-10 rep</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-white/2 border border-white/3 text-xs">
                <span className="text-zinc-300 font-medium">3. Cable Lateral Raises</span>
                <span className="text-zinc-500 font-mono">4 set x 12-15 rep</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 mt-auto px-4 sm:px-6 lg:px-8 text-center text-xs text-zinc-600">
        <p>© 2026 FitCoach AI. Didesain untuk atlet dan pengguna yang ingin berkembang secara konsisten.</p>
      </footer>
    </div>
  );
}
