import Link from "next/link";

const categories = [
  { number: "01", title: "Complexion", detail: "Foundation · Concealer · Powder", icon: "◒" },
  { number: "02", title: "Lips", detail: "Lipstick · Lip care", icon: "◉" },
  { number: "03", title: "Cheeks", detail: "Blush · Highlighter", icon: "✳" },
  { number: "04", title: "Eyes", detail: "Eyeshadow · Eyeliner · Mascara", icon: "◉" },
];

const seasons = [
  { name: "Spring", mood: "Warm · Light · Fresh", colors: ["#E7AD79", "#E9A18F", "#D6B86E", "#F2D8B9"], note: "Bright and lively" },
  { name: "Summer", mood: "Cool · Soft · Muted", colors: ["#B9A8CA", "#A9BBC7", "#D9AEBB", "#D9D5CC"], note: "Soft and graceful" },
  { name: "Autumn", mood: "Warm · Deep · Earthy", colors: ["#A96D4F", "#C8955D", "#777D58", "#8C5145"], note: "Rich and grounded" },
  { name: "Winter", mood: "Cool · Deep · Clear", colors: ["#454C78", "#A64F68", "#C6C8D9", "#465D68"], note: "Bold and striking" },
];

const steps = [
  { number: "01", title: "Capture your look", text: "Gunakan kamera atau unggah foto wajah dengan pencahayaan yang baik." },
  { number: "02", title: "Discover your colors", text: "AI membantu menganalisis karakteristik warna personalmu." },
  { number: "03", title: "Explore your matches", text: "Temukan inspirasi warna dan rekomendasi produk makeup." },
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#fffbf8] text-[#302331]">
      <header className="sticky top-0 z-50 border-b border-[#39283d]/10 bg-[#fffbf8]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-[1320px] items-center justify-between px-5 md:px-10">
          <Link href="/" className="group flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#39283d] font-serif text-xl text-white">C</span>
            <span>
              <span className="block text-[19px] font-semibold tracking-[-0.06em]">color<span className="text-[#80617f]">mate.</span></span>
              <span className="mt-0.5 block text-[8px] font-semibold tracking-[0.25em] text-[#887d89]">PERSONAL BEAUTY STUDIO</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-9 text-[11px] font-medium text-[#756a76] lg:flex">
            <a href="#discover" className="transition hover:text-[#80617f]">Discover</a>
            <a href="#categories" className="transition hover:text-[#80617f]">Makeup categories</a>
            <a href="#seasons" className="transition hover:text-[#80617f]">Color seasons</a>
            <a href="#how-it-works" className="transition hover:text-[#80617f]">How it works</a>
          </nav>

          <Link href="/scan" className="cm-button min-h-[42px] px-5 text-[9px]">
            TRY COLORMATE <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </header>

      <section id="discover" className="relative px-5 pb-20 pt-12 md:px-10 md:pb-28 md:pt-20">
        <div className="pointer-events-none absolute -right-32 top-10 h-[480px] w-[480px] rounded-full bg-[#e9dce9]/55 blur-[100px]" />
        <div className="cm-container relative grid items-center gap-14 lg:grid-cols-[1.02fr_0.98fr]">
          <div className="relative z-10">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#80617f]/20 bg-white/70 px-4 py-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#80617f]" />
              <span className="cm-eyebrow text-[#80617f]">Your beauty, understood</span>
            </div>

            <h1 className="cm-display max-w-[680px] text-[clamp(3.5rem,7.2vw,6.6rem)] leading-[0.98]">
              Beauty begins
              <span className="block italic text-[#80617f]">with knowing</span>
              <span className="block">your colors.</span>
            </h1>

            <p className="mt-8 max-w-[490px] text-[14px] leading-8 text-[#817582]">
              Temukan warna personal yang mencerminkan dirimu. Kenali karakter warna wajah, eksplorasi pilihan makeup, dan temukan shade yang terasa paling tepat untukmu.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link href="/scan" className="cm-button min-h-[54px] px-8">
                DISCOVER MY COLORS <span aria-hidden="true">↗</span>
              </Link>
              <a href="#how-it-works" className="inline-flex min-h-[50px] items-center gap-3 px-3 text-[10px] font-bold tracking-[0.12em] text-[#80617f]">
                HOW IT WORKS <span className="text-lg">↓</span>
              </a>
            </div>

            <div className="mt-14 grid max-w-[470px] grid-cols-3 border-t border-[#39283d]/15 pt-6">
              <div>
                <p className="cm-display text-3xl">AI</p>
                <p className="mt-1 text-[9px] font-semibold tracking-[0.14em] text-[#887d89]">FACE ANALYSIS</p>
              </div>
              <div className="border-l border-[#39283d]/15 pl-6">
                <p className="cm-display text-3xl">04</p>
                <p className="mt-1 text-[9px] font-semibold tracking-[0.14em] text-[#887d89]">COLOR SEASONS</p>
              </div>
              <div className="border-l border-[#39283d]/15 pl-6">
                <p className="cm-display text-3xl">You</p>
                <p className="mt-1 text-[9px] font-semibold tracking-[0.14em] text-[#887d89]">MADE PERSONAL</p>
              </div>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[550px]">
            <div className="absolute -right-5 top-10 h-44 w-44 rounded-full bg-[#d9c9df]/80 blur-3xl" />
            <div className="absolute -bottom-8 -left-10 h-48 w-48 rounded-full bg-[#f3e2e5] blur-3xl" />
            <div className="relative grid grid-cols-[1fr_0.32fr] items-end gap-3">
              <div className="relative overflow-hidden rounded-t-[48%] rounded-b-[26px] bg-[#eadde5] p-2.5 shadow-[0_30px_80px_rgba(57,40,61,0.12)]">
                <div className="aspect-[4/5] rounded-t-[48%] rounded-b-[20px] bg-cover bg-center" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=1000&auto=format&fit=crop')" }} />
                <div className="absolute bottom-6 left-6 rounded-full border border-white/70 bg-white/85 px-4 py-2 text-[9px] font-semibold tracking-[0.14em] text-[#39283d] backdrop-blur">
                  YOUR BEAUTY STORY
                </div>
              </div>
              <div className="mb-7 space-y-3">
                <div className="aspect-[3/4] overflow-hidden rounded-t-full rounded-b-2xl bg-[#d9c9df]">
                  <div className="h-full w-full bg-cover bg-center" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=500&auto=format&fit=crop')" }} />
                </div>
                <div className="rounded-2xl bg-[#39283d] p-4 text-white">
                  <span className="text-[8px] font-semibold tracking-[0.2em] text-[#d9c9df]">THE ART OF</span>
                  <p className="cm-display mt-1 text-xl italic">being you.</p>
                  <div className="mt-3 flex gap-1">
                    {["#E7AD79", "#B9A8CA", "#A96D4F", "#454C78"].map((color) => <span key={color} className="h-3 w-3 rounded-full" style={{ background: color }} />)}
                  </div>
                </div>
              </div>
            </div>
            <div className="absolute -left-5 top-12 hidden rounded-2xl border border-white bg-white/90 px-4 py-3 shadow-xl shadow-[#39283d]/10 sm:block">
              <p className="text-[8px] font-bold tracking-[0.18em] text-[#887d89]">A MORE PERSONAL</p>
              <p className="mt-1 text-xs font-semibold">Beauty experience ✦</p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-[#39283d]/10 bg-white/65 px-5 py-6 md:px-10">
        <div className="cm-container flex flex-wrap items-center justify-center gap-x-12 gap-y-4 text-center text-[9px] font-bold tracking-[0.18em] text-[#887d89] md:justify-between">
          <span>PERSONAL COLOR ANALYSIS</span>
          <span className="hidden text-[#d9c9df] md:inline">✳</span>
          <span>MAKEUP DISCOVERY</span>
          <span className="hidden text-[#d9c9df] md:inline">✳</span>
          <span>VIRTUAL MAKEUP EXPERIENCE</span>
          <span className="hidden text-[#d9c9df] md:inline">✳</span>
          <span>YOUR OWN BEAUTY JOURNEY</span>
        </div>
      </section>

      <section id="categories" className="cm-section">
        <div className="cm-container">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className="cm-eyebrow text-[#80617f]">Explore your beauty essentials</p>
              <h2 className="cm-display mt-4 text-4xl leading-tight md:text-5xl">A little detail.<br /><span className="italic text-[#80617f]">A whole new feeling.</span></h2>
            </div>
            <p className="max-w-[360px] text-sm leading-7 text-[#887d89]">Jelajahi kategori makeup dan temukan pilihan warna yang selaras dengan karakter personal colormu.</p>
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((item) => (
              <Link href="/scan" key={item.number} className="cm-card group p-6">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-bold tracking-[0.16em] text-[#a394a2]">{item.number} / CATEGORY</span>
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f3e8ef] font-serif text-xl text-[#80617f] transition group-hover:bg-[#39283d] group-hover:text-white">{item.icon}</span>
                </div>
                <h3 className="cm-display mt-12 text-3xl">{item.title}</h3>
                <p className="mt-3 min-h-10 text-[11px] leading-5 text-[#887d89]">{item.detail}</p>
                <div className="mt-6 flex items-center justify-between border-t border-[#39283d]/10 pt-4 text-[9px] font-bold tracking-[0.14em] text-[#80617f]">
                  EXPLORE MATCHES <span className="text-base transition group-hover:translate-x-1">→</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section id="seasons" className="bg-[#f4eaed] px-5 py-20 md:px-10 md:py-24">
        <div className="cm-container">
          <div className="mx-auto max-w-[650px] text-center">
            <p className="cm-eyebrow text-[#80617f]">The color season concept</p>
            <h2 className="cm-display mt-4 text-4xl md:text-5xl">Four seasons.<br /><span className="italic text-[#80617f]">Endless ways to glow.</span></h2>
            <p className="mt-5 text-sm leading-7 text-[#887d89]">Setiap season memiliki karakter warna yang berbeda. Kenali palet yang paling mendekati karakteristik warna personalmu melalui analisis ColorMate.</p>
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {seasons.map((season, index) => (
              <div key={season.name} className="rounded-[22px] border border-white/80 bg-white/75 p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-bold tracking-[0.18em] text-[#a394a2]">0{index + 1}</span>
                  <span className="text-[9px] font-semibold tracking-[0.12em] text-[#80617f]">{season.note}</span>
                </div>
                <h3 className="cm-display mt-7 text-3xl">{season.name}</h3>
                <p className="mt-2 text-[9px] font-semibold tracking-[0.12em] text-[#887d89]">{season.mood}</p>
                <div className="mt-7 flex gap-2">
                  {season.colors.map((color) => <span key={color} className="h-12 flex-1 rounded-full" style={{ backgroundColor: color }} />)}
                </div>
              </div>
            ))}
          </div>
          <p className="mt-7 text-center text-[10px] text-[#887d89]">Palet di atas merupakan ilustrasi konsep empat musim, bukan hasil analisis individual.</p>
        </div>
      </section>

      <section id="how-it-works" className="cm-section">
        <div className="cm-container">
          <div className="text-center">
            <p className="cm-eyebrow text-[#80617f]">Your journey starts here</p>
            <h2 className="cm-display mt-4 text-4xl md:text-5xl">Discover yourself,<br /><span className="italic text-[#80617f]">one step at a time.</span></h2>
          </div>
          <div className="mt-14 grid gap-8 md:grid-cols-3">
            {steps.map((step) => (
              <div key={step.number} className="border-t border-[#39283d]/20 pt-6">
                <span className="cm-display text-5xl text-[#b7a1b8]">{step.number}</span>
                <h3 className="mt-6 text-lg font-semibold">{step.title}</h3>
                <p className="mt-3 max-w-sm text-sm leading-7 text-[#887d89]">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 pb-20 md:px-10 md:pb-28">
        <div className="cm-container relative overflow-hidden rounded-[30px] bg-[#39283d] px-7 py-14 text-center text-white md:px-16 md:py-20">
          <div className="pointer-events-none absolute -left-16 -top-24 h-64 w-64 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -bottom-36 -right-16 h-80 w-80 rounded-full border border-white/10" />
          <div className="relative">
            <p className="cm-eyebrow text-[#d9c9df]">Your colors are waiting</p>
            <h2 className="cm-display mt-5 text-4xl leading-tight md:text-6xl">Ready to meet your<br /><span className="italic text-[#d9c9df]">most authentic glow?</span></h2>
            <p className="mx-auto mt-5 max-w-lg text-sm leading-7 text-white/65">Mulai perjalanan personal beauty-mu bersama ColorMate.</p>
            <Link href="/scan" className="mt-9 inline-flex min-h-[54px] items-center gap-3 rounded-full bg-[#f3e2e5] px-8 text-[10px] font-bold tracking-[0.15em] text-[#39283d] transition hover:-translate-y-1 hover:bg-white">
              START MY ANALYSIS <span>↗</span>
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#39283d]/10 px-5 py-8 md:px-10">
        <div className="cm-container flex flex-col items-center justify-between gap-4 text-center md:flex-row md:text-left">
          <Link href="/" className="text-xl font-semibold tracking-[-0.06em]">color<span className="text-[#80617f]">mate.</span></Link>
          <p className="text-[9px] font-semibold tracking-[0.16em] text-[#887d89]">DISCOVER YOUR COLORS. CELEBRATE YOUR BEAUTY.</p>
          <p className="text-[10px] text-[#887d89]">© 2026 COLORMATE BEAUTY STUDIO</p>
        </div>
      </footer>
    </main>
  );
}
