import Link from "next/link";

const makeupLooks = [
  {
    name: "NATURAL GLOW",
    subtitle: "Fresh & effortless",
    image: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=700&auto=format&fit=crop",
    number: "01",
  },
  {
    name: "SOFT GLAM",
    subtitle: "Soft & elegant",
    image: "https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?w=700&auto=format&fit=crop",
    number: "02",
  },
  {
    name: "DAILY MAKEUP",
    subtitle: "Simple everyday look",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=700&auto=format&fit=crop",
    number: "03",
  },
  {
    name: "BOLD BEAUTY",
    subtitle: "Confident & expressive",
    image: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=700&auto=format&fit=crop",
    number: "04",
  },
];

const steps = [
  ["01", "Discover your features", "Kenali karakteristik wajah dan warna personal melalui analisis AI."],
  ["02", "Understand your colors", "Temukan kelompok warna yang selaras dengan karakter warna wajahmu."],
  ["03", "Find your makeup style", "Dapatkan inspirasi makeup dan rekomendasi shade yang sesuai."],
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#FFFAF7] text-[#39283D]">
      <header className="sticky top-0 z-50 border-b border-[#39283D]/10 bg-[#FFFAF7]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 md:px-10">
          <Link href="/" className="text-2xl font-semibold tracking-tight">
            color<span className="text-[#80617F]">mate.</span>
            <span className="ml-2 hidden text-[9px] font-medium tracking-[0.25em] text-[#887D89] sm:inline">
              BEAUTY STUDIO
            </span>
          </Link>

          <nav className="hidden items-center gap-8 text-xs tracking-wide text-[#887D89] md:flex">
            <a href="#about" className="transition hover:text-[#39283D]">About</a>
            <a href="#looks" className="transition hover:text-[#39283D]">Makeup Looks</a>
            <a href="#process" className="transition hover:text-[#39283D]">How It Works</a>
          </nav>

          <Link
            href="/scan"
            className="rounded-full bg-[#39283D] px-6 py-3 text-[10px] font-semibold tracking-[0.15em] text-white transition hover:bg-[#80617F]"
          >
            START ANALYSIS
          </Link>
        </div>
      </header>

      <section className="relative overflow-hidden px-5 pb-16 pt-14 md:px-10 md:pb-24 md:pt-20">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1fr_0.9fr]">
          <div className="relative z-10">
            <p className="text-[10px] font-semibold tracking-[0.32em] text-[#80617F]">
              YOUR PERSONAL BEAUTY DISCOVERY
            </p>

            <h1 className="mt-7 max-w-2xl text-5xl font-light leading-[1.12] tracking-[-0.045em] md:text-7xl">
              Discover your
              <span className="block font-semibold text-[#80617F]">best beauty</span>
              <span className="block">version.</span>
            </h1>

            <p className="mt-7 max-w-lg text-sm leading-8 text-[#887D89]">
              Setiap wajah memiliki keunikan tersendiri. Kenali karakteristik
              wajah, temukan personal color, dan eksplorasi gaya makeup yang
              terasa paling sesuai dengan dirimu bersama ColorMate.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                href="/scan"
                className="rounded-full bg-[#39283D] px-8 py-4 text-[10px] font-semibold tracking-[0.16em] text-white shadow-lg shadow-[#39283D]/15 transition hover:-translate-y-1 hover:bg-[#80617F]"
              >
                START YOUR ANALYSIS →
              </Link>
              <a
                href="#about"
                className="px-4 py-3 text-[10px] font-semibold tracking-[0.15em] text-[#80617F] transition hover:text-[#39283D]"
              >
                DISCOVER MORE
              </a>
            </div>

            <div className="mt-14 flex items-center gap-8 border-t border-[#39283D]/10 pt-6">
              <div>
                <p className="text-xl font-light">AI</p>
                <p className="mt-1 text-[9px] tracking-[0.15em] text-[#887D89]">FACE ANALYSIS</p>
              </div>
              <div className="h-9 w-px bg-[#39283D]/15" />
              <div>
                <p className="text-xl font-light">4</p>
                <p className="mt-1 text-[9px] tracking-[0.15em] text-[#887D89]">COLOR SEASONS</p>
              </div>
              <div className="h-9 w-px bg-[#39283D]/15" />
              <div>
                <p className="text-xl font-light">You</p>
                <p className="mt-1 text-[9px] tracking-[0.15em] text-[#887D89]">YOUR BEAUTY</p>
              </div>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[510px]">
            <div className="absolute -right-5 top-8 h-44 w-44 rounded-full bg-[#D9C9DF]/60 blur-3xl" />
            <div className="absolute -bottom-8 -left-8 h-48 w-48 rounded-full bg-[#F3E2E5] blur-3xl" />
            <div className="relative overflow-hidden rounded-t-[48%] rounded-b-[2rem] bg-[#F3E2E5] p-3">
              <div
                className="aspect-[4/5] rounded-t-[48%] rounded-b-[1.5rem] bg-cover bg-center"
                style={{
                  backgroundImage: "url('https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=1000&auto=format&fit=crop')",
                }}
              />
            </div>
            <div className="absolute -bottom-5 -left-5 rounded-2xl border border-white/80 bg-white/90 px-5 py-4 shadow-xl shadow-[#39283D]/10 backdrop-blur">
              <p className="text-[9px] tracking-[0.2em] text-[#887D89]">A JOURNEY TO</p>
              <p className="mt-1 text-sm font-medium">Your unique beauty ✦</p>
            </div>
            <p className="absolute right-0 top-8 rounded-full bg-white/90 px-4 py-2 text-[9px] tracking-[0.16em] text-[#80617F] shadow-lg">
              PERSONALIZED FOR YOU
            </p>
          </div>
        </div>
      </section>

      <section id="looks" className="bg-[#F3E2E5]/55 px-5 py-20 md:px-10 md:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <p className="text-[10px] font-semibold tracking-[0.3em] text-[#80617F]">
              FIND YOUR SIGNATURE LOOK
            </p>
            <h2 className="mt-4 text-3xl font-light tracking-tight md:text-5xl">
              Discover your best <span className="font-semibold">makeup style.</span>
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-[#887D89]">
              Mulai dengan mengenal berbagai inspirasi makeup. Temukan gaya
              yang membuatmu merasa nyaman dan percaya diri.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
            {makeupLooks.map((look) => (
              <Link
                href="/scan"
                key={look.number}
                className="group text-center"
              >
                <div className="relative overflow-hidden rounded-t-[48%] rounded-b-2xl bg-[#D9C9DF]">
                  <div
                    className="aspect-[3/4] bg-cover bg-center transition duration-700 group-hover:scale-105"
                    style={{ backgroundImage: `url('${look.image}')` }}
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[9px] tracking-widest text-[#39283D]">
                    {look.number}
                  </span>
                </div>
                <h3 className="mt-5 text-xs font-semibold tracking-[0.12em]">{look.name}</h3>
                <p className="mt-2 text-[10px] text-[#887D89]">{look.subtitle}</p>
              </Link>
            ))}
          </div>

          <div className="mt-12 text-center">
            <Link
              href="/scan"
              className="inline-flex rounded-full border border-[#80617F] px-9 py-4 text-[10px] font-semibold tracking-[0.16em] text-[#80617F] transition hover:bg-[#39283D] hover:text-white"
            >
              FIND MY MAKEUP STYLE →
            </Link>
          </div>
        </div>
      </section>

      <section id="about" className="px-5 py-20 md:px-10 md:py-28">
        <div className="mx-auto grid max-w-7xl items-center gap-12 md:grid-cols-2">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.3em] text-[#80617F]">
              WHAT IS COLORMATE?
            </p>
            <h2 className="mt-5 text-4xl font-light leading-tight tracking-tight md:text-5xl">
              Beauty is personal.
              <span className="block font-semibold text-[#80617F]">Your colors should be too.</span>
            </h2>
            <p className="mt-7 text-sm leading-8 text-[#887D89]">
              ColorMate membantu kamu memahami karakter warna personal dan
              mengeksplorasi rekomendasi makeup berdasarkan hasil analisis.
              Bukan untuk mengubah siapa dirimu, tetapi membantu menemukan
              pilihan yang paling mencerminkan dirimu.
            </p>
            <Link
              href="/scan"
              className="mt-8 inline-flex rounded-full bg-[#39283D] px-8 py-4 text-[10px] font-semibold tracking-[0.15em] text-white transition hover:bg-[#80617F]"
            >
              EXPLORE MY COLORS →
            </Link>
          </div>

          <div className="rounded-[2rem] bg-[#F3E2E5] p-7 md:p-10">
            <p className="text-[10px] font-semibold tracking-[0.25em] text-[#80617F]">THE FOUR COLOR SEASONS</p>
            <div className="mt-7 grid grid-cols-2 gap-4">
              {[
                ["SPRING", ["#E9B77D", "#E9A18F", "#C7B77D", "#F2D8B9"]],
                ["SUMMER", ["#C7B6D5", "#A9BBC7", "#D9AEBB", "#D9D5CC"]],
                ["AUTUMN", ["#A96D4F", "#C8955D", "#777D58", "#8C5145"]],
                ["WINTER", ["#454C78", "#A64F68", "#C6C8D9", "#465D68"]],
              ].map(([name, colors]) => (
                <div key={name as string} className="rounded-2xl bg-white/75 p-4">
                  <p className="text-[10px] font-semibold tracking-[0.18em]">{name}</p>
                  <div className="mt-3 flex gap-1.5">
                    {(colors as string[]).map((color) => (
                      <span key={color} className="h-9 flex-1 rounded-full" style={{ backgroundColor: color }} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-5 text-[10px] leading-6 text-[#887D89]">
              Spring · Summer · Autumn · Winter — explore the colors that complement you.
            </p>
          </div>
        </div>
      </section>

      <section id="process" className="bg-[#39283D] px-5 py-20 text-white md:px-10 md:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <p className="text-[10px] font-semibold tracking-[0.3em] text-[#D9C9DF]">
              YOUR BEAUTY JOURNEY
            </p>
            <h2 className="mt-4 text-3xl font-light md:text-5xl">
              Three steps to <span className="font-semibold">discover you.</span>
            </h2>
          </div>
          <div className="mt-14 grid gap-10 md:grid-cols-3">
            {steps.map(([number, title, description]) => (
              <div key={number} className="border-t border-white/25 pt-6">
                <p className="text-4xl font-light text-[#D9C9DF]">{number}</p>
                <h3 className="mt-5 text-lg font-medium">{title}</h3>
                <p className="mt-3 text-sm leading-7 text-white/65">{description}</p>
              </div>
            ))}
          </div>
          <div className="mt-14 text-center">
            <Link
              href="/scan"
              className="inline-flex rounded-full bg-[#F3E2E5] px-10 py-4 text-[10px] font-semibold tracking-[0.18em] text-[#39283D] transition hover:bg-white"
            >
              START MY PERSONAL ANALYSIS →
            </Link>
          </div>
        </div>
      </section>

      <footer className="px-5 py-8 md:px-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 text-center md:flex-row">
          <Link href="/" className="text-xl font-semibold">
            color<span className="text-[#80617F]">mate.</span>
          </Link>
          <p className="text-[9px] tracking-[0.18em] text-[#887D89]">
            DISCOVER YOUR COLORS. CELEBRATE YOUR BEAUTY.
          </p>
          <p className="text-[10px] text-[#887D89]">© 2026 COLORMATE</p>
        </div>
      </footer>
    </main>
  );
}
