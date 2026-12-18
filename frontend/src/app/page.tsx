import Link from "next/link";

const categories = [
  { number: "01", title: "Complexion", detail: "Foundation ? Concealer ? Powder", icon: "?" },
  { number: "02", title: "Lips", detail: "Lipstick ? Lip care", icon: "?" },
  { number: "03", title: "Cheeks", detail: "Blush ? Highlighter", icon: "?" },
  { number: "04", title: "Eyes", detail: "Eyeshadow ? Eyeliner ? Mascara", icon: "?" },
];


const seasons = [
  {
    name: "Spring",
    badge: "Warm & Bright",
    icon: "local_florist",
    iconColor: "text-secondary",
    description:
      "Rona hangat, segar, dan bercahaya dengan sentuhan peach, coral, serta emas lembut.",
    swatches: [
      { name: "Warm Peach", hex: "#F7A072" },
      { name: "Apricot", hex: "#F4C095" },
      { name: "Coral", hex: "#E88D67" },
      { name: "Soft Gold", hex: "#F2D388" },
    ],
  },
  {
    name: "Summer",
    badge: "Cool & Soft",
    icon: "water_drop",
    iconColor: "text-primary",
    description:
      "Nuansa sejuk, lembut, dan elegan dengan dominasi pastel rose, mauve, serta lavender.",
    swatches: [
      { name: "Rose Petal", hex: "#E08B9B" },
      { name: "Soft Mauve", hex: "#C9A9B8" },
      { name: "Powder Blue", hex: "#B4C5E4" },
      { name: "Dusty Rose", hex: "#D8C1C4" },
    ],
  },
  {
    name: "Autumn",
    badge: "Warm & Muted",
    icon: "eco",
    iconColor: "text-secondary",
    description:
      "Kedalaman warna bumi yang hangat seperti terracotta, cinnamon, olive, dan bronze.",
    swatches: [
      { name: "Terracotta", hex: "#B85D43" },
      { name: "Cinnamon", hex: "#C48A69" },
      { name: "Warm Olive", hex: "#8A8968" },
      { name: "Warm Caramel", hex: "#D4A373" },
    ],
  },
  {
    name: "Winter",
    badge: "Cool & Deep",
    icon: "ac_unit",
    iconColor: "text-primary",
    description:
      "Kontras tinggi yang tegas dan mewah dengan sentuhan berry, crimson, plum, dan icy silver.",
    swatches: [
      { name: "Deep Berry", hex: "#904857" },
      { name: "Burgundy", hex: "#622433" },
      { name: "Plum", hex: "#4A333B" },
      { name: "Icy Silver", hex: "#E5E7EB" },
    ],
  },
];

export default function Home() {
  return (
    <div className="relative overflow-x-hidden flex-1 flex flex-col">
      {/* Soft Ambient Background Glows */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-32 -left-32 w-[36rem] h-[36rem] rounded-full bg-surface-container opacity-70 blur-3xl" />
        <div className="absolute top-1/3 -right-40 w-[32rem] h-[32rem] rounded-full bg-primary-fixed opacity-40 blur-3xl" />
        <div className="absolute -bottom-32 left-1/4 w-[28rem] h-[28rem] rounded-full bg-surface-container-low opacity-80 blur-3xl" />
      </div>

      {/* TopNavBar */}
      <header className="sticky top-0 z-50 w-full bg-surface/85 backdrop-blur-md shadow-sm">
        <div className="w-full max-w-7xl mx-auto px-6 md:px-8 py-4 flex justify-between items-center">
          <Link
            href="/"
            className="font-serif text-2xl font-bold text-on-surface tracking-tight flex items-center gap-2"
          >
            <span>
              colormate.{" "}
              <span className="font-sans text-[11px] tracking-widest text-primary font-semibold align-middle">
                BEAUTY STUDIO
              </span>
            </span>
          </Link>

          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-8"
          >
            <a
              href="#about"
              className="text-on-surface-variant text-sm font-semibold tracking-wide hover:text-primary transition-colors"
            >
              About
            </a>

<a
  href="#categories"
  className="text-on-surface-variant text-sm font-semibold tracking-wide hover:text-primary transition-colors"
>
  Makeup Categories
</a>
            <a
              href="#color-seasons"
              className="text-on-surface-variant text-sm font-semibold tracking-wide hover:text-primary transition-colors"
            >
              Color Seasons
            </a>
            <a
              href="#how-it-works"
              className="text-on-surface-variant text-sm font-semibold tracking-wide hover:text-primary transition-colors"
            >
              How It Works
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/scan"
              className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-primary text-on-primary text-sm font-semibold tracking-wide shadow-sm hover:bg-on-primary-fixed-variant active:scale-[0.98] transition-all"
            >
              Mulai Analisis
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section
          id="about"
          className="w-full max-w-7xl mx-auto px-6 md:px-8 pt-10 pb-16 lg:pt-16 lg:pb-24"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* Left Column */}
            <div className="lg:col-span-6 flex flex-col items-start space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-surface-container-low border border-primary-container/30">
                <span className="w-2 h-2 rounded-full bg-secondary-container" />
                <span className="text-[11px] font-semibold text-primary tracking-widest uppercase">
                  AI PERSONALIZED SKIN &amp; SHADE ANALYSIS
                </span>
              </div>

              <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.25rem] font-semibold text-on-surface leading-[1.15] tracking-tight">
                Temukan Warna Terbaik Kulitmu
              </h1>

              <p className="text-base sm:text-[1.0625rem] text-on-surface-variant max-w-xl leading-relaxed">
                Ungkap musim warna personal, undertone alami kulit, dan
                rekomendasi shade makeup virtual yang dikurasi khusus dengan
                presisi AI untuk memancarkan pesona terbaikmu.
              </p>

              {/* Primary Action Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full sm:w-auto pt-2">
                <Link
                  href="/scan"
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-4 min-h-[56px] rounded-full bg-primary text-on-primary text-sm font-semibold tracking-wide shadow-md hover:bg-on-primary-fixed-variant active:scale-[0.98] transition-all"
                >
                  <span className="material-symbols-outlined text-[20px]">
                    face_retouching_natural
                  </span>
                  <span>Mulai Scan Wajah</span>
                </Link>

                <Link
                  href="/scan"
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-4 min-h-[56px] rounded-full glass-card border border-primary-container/40 text-on-surface text-sm font-semibold tracking-wide hover:bg-surface-container-low active:scale-[0.98] transition-all"
                >
                  <span className="material-symbols-outlined text-[20px] text-primary">
                    add_a_photo
                  </span>
                  <span>Upload Foto</span>
                </Link>
              </div>

              {/* 3 Brief Stats / Highlights Row */}
              <div className="grid grid-cols-3 gap-4 sm:gap-8 pt-6 border-t border-outline-variant/40 w-full max-w-lg">
                <div className="flex flex-col gap-1">
                  <span className="text-sm sm:text-base font-semibold text-on-surface flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[18px] text-primary">
                      auto_awesome
                    </span>
                    AI Face Analysis
                  </span>
                  <span className="text-xs text-on-surface-variant">
                    Presisi Real-Time
                  </span>
                </div>

                <div className="flex flex-col gap-1">
                  <span className="text-sm sm:text-base font-semibold text-on-surface flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[18px] text-primary">
                      palette
                    </span>
                    4 Color Seasons
                  </span>
                  <span className="text-xs text-on-surface-variant">
                    Kurasi Undertone
                  </span>
                </div>

                <div className="flex flex-col gap-1">
                  <span className="text-sm sm:text-base font-semibold text-on-surface flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[18px] text-primary">
                      brush
                    </span>
                    Virtual Try-On
                  </span>
                  <span className="text-xs text-on-surface-variant">
                    Simulasi Shade
                  </span>
                </div>
              </div>
            </div>

            {/* Right Column: Curved Arch Frame & Floating Glassmorphic Card */}
            <div className="lg:col-span-6 relative flex justify-center lg:justify-end">
              <div className="relative w-full max-w-md lg:max-w-lg">
                <div className="absolute -inset-4 bg-gradient-to-tr from-primary-fixed/50 via-surface-container/60 to-secondary-fixed/30 rounded-t-full blur-2xl -z-10" />

                <div className="relative rounded-t-full rounded-b-xl overflow-hidden glass-card p-3">
                  <div className="rounded-t-full rounded-b-lg overflow-hidden aspect-[4/4.6] bg-surface-container-low">
                    <img
                      alt="ColorMate Atelier Beauty Model"
                      className="w-full h-full object-cover object-center"
                      src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=1000&auto=format&fit=crop"
                    />
                  </div>
                </div>

                {/* Floating Glassmorphic Card */}
                <div className="glass-floating rounded-xl p-4 sm:p-5 absolute -bottom-5 -left-2 sm:-left-8 max-w-[270px] flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-full bg-secondary-container/80 flex items-center justify-center shrink-0 text-on-secondary-container">
                    <span
                      className="material-symbols-outlined text-[22px]"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      verified
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-primary uppercase tracking-wider">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary-container" />
                      AI Match Ready
                    </span>
                    <span className="font-serif text-lg text-on-surface italic">
                      Personalized For You
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Petunjuk Sebelum Analisis (3 Langkah Mudah) */}
        <section
          id="how-it-works"
          className="w-full max-w-7xl mx-auto px-6 md:px-8 py-16"
        >
          <div className="glass-card rounded-2xl p-8 md:p-12">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <span className="text-xs font-semibold text-primary tracking-widest uppercase">
                Panduan Persiapan
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-medium text-on-surface mt-2">
                Petunjuk Sebelum Analisis
              </h2>
              <p className="text-sm sm:text-base text-on-surface-variant mt-2">
                3 Langkah Mudah untuk hasil diagnosis warna kulit yang akurat.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
              <div className="bg-surface-container-low/70 rounded-xl p-6 border border-outline-variant/30 flex flex-col items-start gap-4 hover:bg-surface-container-low transition-colors">
                <div className="w-12 h-12 rounded-full bg-surface-container-lowest flex items-center justify-center text-primary shadow-sm border border-primary-container/30">
                  <span className="material-symbols-outlined text-[24px]">
                    wb_sunny
                  </span>
                </div>
                <div>
                  <span className="text-[11px] font-semibold text-primary tracking-wider">
                    LANGKAH 01
                  </span>
                  <h3 className="text-lg font-semibold text-on-surface mt-1">
                    Pencahayaan Cukup
                  </h3>
                  <p className="text-sm text-on-surface-variant mt-2 leading-relaxed">
                    Pastikan wajah mendapat cahaya alami atau lampu terang
                    merata tanpa bayangan keras.
                  </p>
                </div>
              </div>

              <div className="bg-surface-container-low/70 rounded-xl p-6 border border-outline-variant/30 flex flex-col items-start gap-4 hover:bg-surface-container-low transition-colors">
                <div className="w-12 h-12 rounded-full bg-surface-container-lowest flex items-center justify-center text-primary shadow-sm border border-primary-container/30">
                  <span className="material-symbols-outlined text-[24px]">
                    center_focus_strong
                  </span>
                </div>
                <div>
                  <span className="text-[11px] font-semibold text-primary tracking-wider">
                    LANGKAH 02
                  </span>
                  <h3 className="text-lg font-semibold text-on-surface mt-1">
                    Wajah Terlihat Jelas
                  </h3>
                  <p className="text-sm text-on-surface-variant mt-2 leading-relaxed">
                    Tanpa filter kamera agar AI membaca rona kulit asli secara
                    optimal.
                  </p>
                </div>
              </div>

              <div className="bg-surface-container-low/70 rounded-xl p-6 border border-outline-variant/30 flex flex-col items-start gap-4 hover:bg-surface-container-low transition-colors">
                <div className="w-12 h-12 rounded-full bg-surface-container-lowest flex items-center justify-center text-primary shadow-sm border border-primary-container/30">
                  <span className="material-symbols-outlined text-[24px]">
                    face
                  </span>
                </div>
                <div>
                  <span className="text-[11px] font-semibold text-primary tracking-wider">
                    LANGKAH 03
                  </span>
                  <h3 className="text-lg font-semibold text-on-surface mt-1">
                    Lepaskan Kacamata &amp; Makeup Tebal
                  </h3>
                  <p className="text-sm text-on-surface-variant mt-2 leading-relaxed">
                    Agar analisis undertone wajah dan area mata jauh lebih
                    akurat.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-outline-variant/40 flex flex-col sm:flex-row items-center justify-center gap-2.5 text-center">
              <span className="material-symbols-outlined text-[18px] text-primary">
                lock
              </span>
              <p className="text-xs text-on-surface-variant">
                Privasi Terjaga: Foto Anda diproses secara real-time oleh AI
                dan tidak disimpan secara permanen di server kami.
              </p>
            </div>
          </div>
        </section>


      {/* Makeup Categories */}
      <section
        id="categories"
        className="w-full max-w-7xl mx-auto px-6 md:px-8 py-16"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-semibold text-primary tracking-widest uppercase">
              Explore Your Beauty Essentials
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-on-surface mt-2">
              A Little Detail, A Whole New Feeling
            </h2>
          </div>
          <p className="text-sm text-on-surface-variant max-w-md leading-relaxed">
            Jelajahi kategori makeup dan temukan pilihan warna yang selaras
            dengan karakter personal colormu.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {categories.map((item) => (
            <Link
              href="/scan"
              key={item.number}
              className="glass-card rounded-xl p-6 flex flex-col justify-between min-h-[210px] hover:-translate-y-1 transition-transform duration-300"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-primary tracking-widest">
                  {item.number} / CATEGORY
                </span>
                <span className="w-10 h-10 rounded-full bg-primary-fixed/50 flex items-center justify-center text-primary text-xl">
                  {item.icon}
                </span>
              </div>
              <div>
                <h3 className="font-serif text-2xl font-semibold text-on-surface">
                  {item.title}
                </h3>
                <p className="text-sm text-on-surface-variant mt-2">
                  {item.detail}
                </p>
                <span className="text-xs font-semibold text-primary mt-5 inline-flex items-center gap-2">
                  EXPLORE MATCHES <span>?</span>
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* The Four Color Seasons */}
        <section
          id="color-seasons"
          className="w-full max-w-7xl mx-auto px-6 md:px-8 py-16 pb-24"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-semibold text-primary tracking-widest uppercase">
                Palet Harmoni
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-medium text-on-surface mt-2">
                The Four Color Seasons
              </h2>
            </div>
            <p className="text-sm text-on-surface-variant max-w-md leading-relaxed">
              Setiap musim memiliki spektrum warna unik yang selaras dengan
              undertone hangat, sejuk, cerah, maupun lembut kulit Anda.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {seasons.map((season) => (
              <div
                key={season.name}
                className="glass-card rounded-xl p-6 flex flex-col justify-between gap-6 hover:-translate-y-1 transition-transform duration-300"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[11px] font-semibold text-primary bg-primary-fixed/50 px-3 py-1 rounded-full">
                      {season.badge}
                    </span>
                    <span
                      className={`material-symbols-outlined text-[20px] ${season.iconColor}`}
                    >
                      {season.icon}
                    </span>
                  </div>
                  <h3 className="font-serif text-2xl font-semibold text-on-surface">
                    {season.name}
                  </h3>
                  <p className="text-sm text-on-surface-variant mt-2 leading-relaxed">
                    {season.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-outline-variant/30">
                  <span className="text-xs font-medium text-on-surface-variant block mb-3">
                    Palet Utama
                  </span>
                  <div className="flex items-center gap-2.5">
                    {season.swatches.map((swatch) => (
                      <span
                        key={swatch.name}
                        className="w-9 h-9 rounded-full ring-2 ring-surface-container-lowest shadow-sm"
                        style={{ backgroundColor: swatch.hex }}
                        title={swatch.name}
                      />
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-surface-container-low w-full border-t border-outline-variant/30">
        <div className="w-full max-w-7xl mx-auto px-8 py-12 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex flex-col items-center md:items-start gap-1">
            <span className="font-serif text-xl font-bold text-on-surface">
              colormate. BEAUTY STUDIO
            </span>
            <span className="text-sm text-on-surface-variant">
              AI Personal Color &amp; Virtual Makeup Studio
            </span>
          </div>

          <nav
            aria-label="Footer Navigation"
            className="flex items-center gap-6"
          >
            <a
              href="#about"
              className="text-on-surface-variant text-xs font-medium hover:text-primary transition-colors"
            >
              About
            </a>

<a
  href="#categories"
  className="text-on-surface-variant text-sm font-semibold tracking-wide hover:text-primary transition-colors"
>
  Makeup Categories
</a>
            <a
              href="#color-seasons"
              className="text-on-surface-variant text-xs font-medium hover:text-primary transition-colors"
            >
              Color Seasons
            </a>
            <a
              href="#how-it-works"
              className="text-on-surface-variant text-xs font-medium hover:text-primary transition-colors"
            >
              How It Works
            </a>
          </nav>

          <p className="text-xs text-on-surface-variant text-center md:text-right">
            © 2026 ColorMate Atelier. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}