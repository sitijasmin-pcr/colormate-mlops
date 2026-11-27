import Link from "next/link";

const features = [
  {
    number: "01",
    icon: "◉",
    title: "Personal Color Analysis",
    description:
      "Kenali personal color berdasarkan hasil analisis warna wajahmu.",
    tag: "DISCOVER YOUR TONE",
    color: "bg-[#dce8d2]",
  },
  {
    number: "02",
    icon: "✿",
    title: "Makeup Recommendation",
    description:
      "Temukan inspirasi warna lipstick, foundation, blush, dan makeup lainnya.",
    tag: "FIND YOUR SHADE",
    color: "bg-[#f4d8c9]",
  },
  {
    number: "03",
    icon: "✳",
    title: "AI Beauty Assistant",
    description:
      "Konsultasikan pilihan makeup dan temukan tips kecantikan melalui AI.",
    tag: "ASK YOUR BEAUTY AI",
    color: "bg-[#d9e4f5]",
  },
];

const palettes = [
  { name: "Spring", colors: ["#f5c66b", "#e98c73", "#a8bd83", "#f2d6a2"] },
  { name: "Summer", colors: ["#c5b8d8", "#a6bdc6", "#e5b8ba", "#d5d5bd"] },
  { name: "Autumn", colors: ["#bd7650", "#d5a05f", "#78835b", "#8b5141"] },
  { name: "Winter", colors: ["#283c70", "#a64c65", "#d8d9e7", "#354c54"] },
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#d99b58] text-[#24334c]">
      {/* Decorative background */}
      <div className="pointer-events-none fixed inset-0 opacity-20">
        <div className="absolute left-[-80px] top-40 h-72 w-72 rounded-full border-[35px] border-[#fff1d7]" />
        <div className="absolute right-[-100px] top-[55%] h-80 w-80 rounded-full border-[40px] border-[#fff1d7]" />
      </div>

      {/* Header */}
      <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-5 py-6 md:px-10">
        <Link href="/" className="text-2xl font-black tracking-tight text-[#24334c]">
          color<span className="text-white">mate.</span>
          <span className="ml-2 text-[10px] font-bold tracking-[0.25em] text-[#fff4dc]">
            BEAUTY LAB
          </span>
        </Link>

        <nav className="hidden items-center gap-8 text-sm font-bold md:flex">
          <a href="#features" className="transition hover:text-white">Features</a>
          <a href="#palettes" className="transition hover:text-white">Color Guide</a>
          <a href="#how-it-works" className="transition hover:text-white">How It Works</a>
        </nav>

        <Link
          href="/scan"
          className="rounded-full border-2 border-[#24334c] bg-[#fff5e5] px-5 py-3 text-xs font-black uppercase tracking-wider shadow-[4px_4px_0_#24334c] transition hover:translate-x-1 hover:translate-y-1 hover:shadow-none"
        >
          Start Scanning ↗
        </Link>
      </header>

      {/* Hero */}
      <section className="relative mx-auto max-w-7xl px-5 pb-16 pt-8 md:px-10 md:pt-12">
        <div className="relative overflow-hidden border-[5px] border-[#24334c] bg-[#477bd2] shadow-[10px_10px_0_#24334c]">
          <div className="absolute inset-0 opacity-20" style={{
            backgroundImage: "radial-gradient(#ffffff 1px, transparent 1px)",
            backgroundSize: "5px 5px",
          }} />

          <div className="relative grid items-center gap-8 px-7 py-12 md:grid-cols-[1.1fr_0.9fr] md:px-14 md:py-20">
            <div className="relative z-10">
              <span className="inline-block -rotate-2 border-2 border-[#24334c] bg-[#f7d36b] px-4 py-2 text-[10px] font-black tracking-[0.2em] text-[#24334c] shadow-[3px_3px_0_#24334c]">
                YOUR BEAUTY, YOUR RULES!
              </span>

              <h1 className="mt-7 max-w-2xl text-5xl font-black uppercase leading-[0.95] tracking-tight text-white md:text-7xl lg:text-8xl">
                FIND YOUR
                <span className="mt-2 block text-[#f8d66e]">COLOR</span>
                <span className="block text-white">STORY!</span>
              </h1>

              <p className="mt-7 max-w-lg text-sm font-medium leading-7 text-white md:text-base">
                Setiap wajah punya cerita warna yang unik. Yuk, temukan
                personal color-mu dan eksplorasi makeup yang paling cocok
                untukmu bersama ColorMate.
              </p>

              <div className="mt-9 flex flex-wrap gap-4">
                <Link
                  href="/scan"
                  className="border-2 border-[#24334c] bg-[#f7d36b] px-7 py-4 text-sm font-black uppercase text-[#24334c] shadow-[5px_5px_0_#24334c] transition hover:translate-x-1 hover:translate-y-1 hover:shadow-none"
                >
                  Let's Discover! →
                </Link>

                <a
                  href="#features"
                  className="border-2 border-white bg-white/10 px-7 py-4 text-sm font-black uppercase text-white transition hover:bg-white hover:text-[#24334c]"
                >
                  Explore More
                </a>
              </div>
            </div>

            {/* Color illustration */}
            <div className="relative mx-auto w-full max-w-md">
              <div className="absolute -right-2 top-2 rotate-12 border-2 border-[#24334c] bg-[#f7d36b] px-4 py-3 text-xs font-black shadow-[4px_4px_0_#24334c]">
                ✦ YOUR COLOR MAGIC ✦
              </div>

              <div className="relative mx-auto flex aspect-square max-w-[370px] items-center justify-center rounded-full border-[5px] border-[#24334c] bg-[#f5dfc5] shadow-[8px_8px_0_#24334c]">
                <div className="absolute h-[75%] w-[75%] rounded-full border-2 border-dashed border-[#24334c]/30" />

                <div className="relative flex h-48 w-40 items-center justify-center rounded-[48%] border-[4px] border-[#24334c] bg-[#c99374] shadow-[5px_5px_0_#24334c] md:h-56 md:w-48">
                  <div className="absolute left-9 top-[42%] h-3 w-3 rounded-full bg-[#24334c]" />
                  <div className="absolute right-9 top-[42%] h-3 w-3 rounded-full bg-[#24334c]" />
                  <div className="absolute top-[58%] h-6 w-10 rounded-full border-b-[4px] border-[#914f4a]" />
                  <div className="absolute -bottom-5 h-20 w-56 rounded-t-[50%] border-t-4 border-[#24334c] bg-[#66896b]" />
                </div>

                <div className="absolute -left-4 top-12 h-16 w-16 rotate-[-15deg] rounded-full border-2 border-[#24334c] bg-[#e7a1a0] shadow-[3px_3px_0_#24334c]">
                  <span className="flex h-full items-center justify-center text-3xl">✿</span>
                </div>
                <div className="absolute -bottom-3 right-5 rotate-12 border-2 border-[#24334c] bg-white px-3 py-2 text-xs font-black shadow-[3px_3px_0_#24334c]">
                  BE YOU!
                </div>
              </div>

              <div className="mt-8 flex justify-center gap-3">
                {["#d9a77e", "#e8c2a5", "#a87968", "#a6b38f", "#748caa"].map((color) => (
                  <span
                    key={color}
                    className="h-10 w-10 rotate-[-8deg] border-2 border-[#24334c] shadow-[2px_2px_0_#24334c] md:h-12 md:w-12"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="relative flex flex-wrap items-center justify-between gap-3 border-t-[4px] border-[#24334c] bg-[#f7d36b] px-6 py-4 text-[10px] font-black tracking-[0.2em] md:px-10">
            <span>COLOR YOUR WORLD</span>
            <span>✦ PERSONAL COLOR ANALYSIS ✦</span>
            <span>EST. 2026</span>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="relative bg-[#fff5e5] px-5 py-20 md:px-10 md:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-block rotate-[-2deg] bg-[#d99b58] px-4 py-2 text-xs font-black tracking-[0.2em] text-white">
              THE COLORMATE EXPERIENCE
            </span>
            <h2 className="mt-6 text-4xl font-black uppercase leading-tight md:text-6xl">
              MORE THAN JUST
              <span className="block text-[#477bd2]">A PRETTY COLOR!</span>
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-[#68748a]">
              Satu tempat untuk mengenal warna personal, mencari inspirasi
              makeup, dan mendapatkan teman konsultasi kecantikan.
            </p>
          </div>

          <div className="mt-14 grid gap-7 md:grid-cols-3">
            {features.map((feature, index) => (
              <Link
                href="/scan"
                key={feature.number}
                className={`group relative border-[3px] border-[#24334c] ${feature.color} p-7 shadow-[7px_7px_0_#24334c] transition hover:-translate-y-2 hover:shadow-[10px_10px_0_#24334c]`}
              >
                <div className="flex items-start justify-between">
                  <span className="text-5xl font-black">{feature.icon}</span>
                  <span className="border-2 border-[#24334c] bg-white px-3 py-1 text-xs font-black">
                    {feature.number}
                  </span>
                </div>
                <p className="mt-9 text-[10px] font-black tracking-[0.2em] text-[#68748a]">
                  {feature.tag}
                </p>
                <h3 className="mt-3 text-2xl font-black leading-tight">
                  {feature.title}
                </h3>
                <p className="mt-4 text-sm leading-7 text-[#56647b]">
                  {feature.description}
                </p>
                <div className="mt-7 flex items-center justify-between border-t-2 border-[#24334c]/20 pt-4 text-xs font-black uppercase">
                  <span>Explore feature</span>
                  <span className="text-xl transition group-hover:translate-x-2">→</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Color guide */}
      <section id="palettes" className="relative bg-[#dce4d6] px-5 py-20 md:px-10 md:py-28">
        <div className="mx-auto grid max-w-7xl items-center gap-12 md:grid-cols-2">
          <div>
            <span className="inline-block rotate-2 border-2 border-[#24334c] bg-[#f7d36b] px-4 py-2 text-xs font-black tracking-widest shadow-[3px_3px_0_#24334c]">
              A LITTLE COLOR GUIDE
            </span>
            <h2 className="mt-7 text-4xl font-black uppercase leading-[1.05] md:text-6xl">
              FOUR SEASONS.
              <span className="block text-[#477bd2]">ENDLESS BEAUTY.</span>
            </h2>
            <p className="mt-6 max-w-lg text-sm leading-7 text-[#56647b]">
              Dalam konsep personal color, palet warna sering dikelompokkan
              menjadi Spring, Summer, Autumn, dan Winter. Setiap kelompok
              memiliki karakter warna yang berbeda.
            </p>
            <Link
              href="/scan"
              className="mt-8 inline-block border-2 border-[#24334c] bg-[#24334c] px-7 py-4 text-sm font-black uppercase text-white shadow-[5px_5px_0_#477bd2] transition hover:translate-x-1 hover:translate-y-1 hover:shadow-none"
            >
              Discover My Palette ↗
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-5">
            {palettes.map((palette, index) => (
              <div
                key={palette.name}
                className={`border-[3px] border-[#24334c] bg-[#fff5e5] p-4 shadow-[5px_5px_0_#24334c] ${
                  index % 2 === 0 ? "rotate-[-2deg]" : "rotate-[2deg]"
                }`}
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-black uppercase">{palette.name}</h3>
                  <span className="text-xs font-bold">0{index + 1}</span>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  {palette.colors.map((color) => (
                    <div
                      key={color}
                      className="h-14 border-2 border-[#24334c]/20 md:h-20"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="bg-[#fff5e5] px-5 py-20 md:px-10 md:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <span className="text-xs font-black tracking-[0.25em] text-[#d99b58]">
              EASY AS 1, 2, 3!
            </span>
            <h2 className="mt-4 text-4xl font-black uppercase md:text-6xl">
              YOUR COLOR JOURNEY
            </h2>
          </div>

          <div className="mt-14 grid gap-8 md:grid-cols-3">
            {[
              ["01", "SCAN YOUR FACE", "Ambil foto menggunakan kamera atau upload foto wajah."],
              ["02", "DISCOVER YOUR COLOR", "Sistem AI akan memproses foto dan memberikan hasil prediksi."],
              ["03", "EXPLORE YOUR BEAUTY", "Jelajahi inspirasi warna makeup dan konsultasi kecantikan."],
            ].map(([number, title, description], index) => (
              <div key={number} className="relative border-t-[4px] border-[#24334c] pt-7">
                <span className="text-6xl font-black text-[#d99b58]">{number}</span>
                <h3 className="mt-5 text-xl font-black">{title}</h3>
                <p className="mt-3 text-sm leading-7 text-[#68748a]">{description}</p>
                {index !== 2 && (
                  <span className="absolute right-0 top-8 hidden text-4xl font-black text-[#477bd2] md:block">→</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-[#477bd2] px-5 py-20 md:px-10 md:py-28">
        <div className="mx-auto max-w-7xl border-[4px] border-[#24334c] bg-[#f7d36b] px-7 py-14 text-center shadow-[9px_9px_0_#24334c] md:px-16 md:py-20">
          <span className="text-xs font-black tracking-[0.3em]">THIS IS YOUR BEAUTY ERA!</span>
          <h2 className="mx-auto mt-6 max-w-3xl text-4xl font-black uppercase leading-tight md:text-6xl">
            READY TO FIND YOUR SIGNATURE COLORS?
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-[#56647b]">
            Mulai perjalanan personal color-mu sekarang. Temukan warna yang
            membuatmu semakin percaya diri.
          </p>
          <Link
            href="/scan"
            className="mt-9 inline-block border-[3px] border-[#24334c] bg-[#24334c] px-9 py-4 text-sm font-black uppercase text-white shadow-[5px_5px_0_#477bd2] transition hover:translate-x-1 hover:translate-y-1 hover:shadow-none"
          >
            Start My Color Journey →
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#d99b58] px-5 py-8 md:px-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-center md:flex-row md:text-left">
          <Link href="/" className="text-2xl font-black">
            color<span className="text-white">mate.</span>
          </Link>
          <p className="text-xs font-bold text-[#fff5e5]">
            DISCOVER YOUR COLORS. CELEBRATE YOUR BEAUTY.
          </p>
          <p className="text-xs font-bold">© 2026 COLORMATE</p>
        </div>
      </footer>
    </main>
  );
}