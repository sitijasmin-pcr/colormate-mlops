"use client";

import Link from "next/link";
import VirtualMakeupTryOn from "./components/VirtualMakeupTryOn";
import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";

type MakeupCategory = {
  category: string;
  shades: string[];
};

type AnalysisResponse = {
  status: string;
  message: string;
  image: {
    valid: boolean;
    format: string;
    width: number;
    height: number;
    size_bytes: number;
  };
  analysis: {
    predicted_class: string;
    season: string;
    confidence_score: number;
    class_index: number;
    model: string;
    experiment: string;
    checkpoint_epoch: number;
    device: string;
  };
  makeup_recommendations: {
    personal_color: string;
    categories: MakeupCategory[];
    disclaimer: string;
  };
  consent: {
    processing_consent: boolean;
    storage_consent: boolean;
    consent_version: string;
  };
  storage_status: string;
  disclaimer: string;
};

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const CATEGORY_INFO: Record<
  string,
  { title: string; emoji: string; description: string }
> = {
  lipstick: {
    title: "Lipstick",
    emoji: "ðŸ’„",
    description: "Warna bibir yang bisa kamu eksplorasi.",
  },
  foundation: {
    title: "Foundation",
    emoji: "ðŸ§´",
    description: "Panduan memilih foundation yang sesuai.",
  },
  blush: {
    title: "Blush",
    emoji: "ðŸŒ¸",
    description: "Warna blush untuk melengkapi tampilan.",
  },
  eyeshadow: {
    title: "Eyeshadow",
    emoji: "ðŸŽ¨",
    description: "Inspirasi warna untuk area mata.",
  },
};

function formatColorName(value: string) {
  return value
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function getCameraError(error: unknown): string {
  const name =
    error instanceof DOMException ? error.name : "";

  switch (name) {
    case "NotAllowedError":
    case "PermissionDeniedError":
      return "Izin kamera ditolak. Klik ikon pengaturan situs di sebelah alamat browser, lalu izinkan akses kamera.";

    case "NotFoundError":
    case "DevicesNotFoundError":
      return "Webcam tidak ditemukan. Pastikan kamera terhubung dan terdeteksi oleh komputer.";

    case "NotReadableError":
    case "TrackStartError":
      return "Kamera sedang digunakan aplikasi lain. Tutup aplikasi seperti Camera, Zoom, atau Google Meet, lalu coba lagi.";

    case "OverconstrainedError":
      return "Pengaturan kamera tidak didukung perangkat. Coba gunakan kamera dengan pengaturan standar.";

    case "SecurityError":
      return "Akses kamera membutuhkan koneksi aman. Buka ColorMate melalui localhost atau HTTPS.";

    default:
      return error instanceof Error
        ? `Kamera gagal dibuka: ${error.message}`
        : "Kamera gagal dibuka. Periksa koneksi dan izin webcam.";
  }
}

export default function ScanPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [photo, setPhoto] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [processingConsent, setProcessingConsent] = useState(false);
  const [result, setResult] = useState<AnalysisResponse | null>(null);
  const [showVirtualMakeup, setShowVirtualMakeup] = useState(false);

  // Attach stream after the video element has been rendered.
  useEffect(() => {
    if (!cameraActive) return;

    const video = videoRef.current;
    const stream = streamRef.current;

    if (!video || !stream) {
      setError("Video kamera belum siap. Silakan coba buka kamera kembali.");
      return;
    }

    let cancelled = false;

    const markCameraReady = () => {
      if (
        !cancelled &&
        video.videoWidth > 0 &&
        video.videoHeight > 0
      ) {
        setCameraReady(true);
        setError("");
      }
    };

    video.srcObject = stream;

    video.addEventListener("loadedmetadata", markCameraReady);
    video.addEventListener("canplay", markCameraReady);

    video.play().then(markCameraReady).catch((err: unknown) => {
      if (cancelled) return;

      console.error("Video playback error:", err);
      setError(getCameraError(err));
      setCameraReady(false);
    });

    if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
      markCameraReady();
    }

    return () => {
      cancelled = true;
      video.removeEventListener("loadedmetadata", markCameraReady);
      video.removeEventListener("canplay", markCameraReady);
      video.pause();

      if (video.srcObject === stream) {
        video.srcObject = null;
      }
    };
  }, [cameraActive]);

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;

    setCameraReady(false);
    setCameraActive(false);
  };

  const startCamera = async () => {
    setError("");
    setResult(null);
    setPhoto(null);
    setCameraReady(false);

    if (!navigator.mediaDevices?.getUserMedia) {
      setError(
        "Browser tidak mendukung akses kamera. Gunakan localhost atau HTTPS dan browser versi terbaru."
      );
      return;
    }

    if (!window.isSecureContext) {
      setError(
        "Akses kamera membutuhkan koneksi aman. Buka aplikasi melalui localhost atau HTTPS."
      );
      return;
    }

    try {
      setLoading(true);

      // Stop any previous camera session first.
      stopCamera();

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: { ideal: "user" },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      });

      streamRef.current = stream;
      setCameraActive(true);
    } catch (err) {
      console.error("Camera error:", err);
      setError(getCameraError(err));
      stopCamera();
    } finally {
      setLoading(false);
    }
  };

  const capturePhoto = () => {
    const video = videoRef.current;

    if (
      !video ||
      !cameraReady ||
      video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA ||
      video.videoWidth === 0 ||
      video.videoHeight === 0
    ) {
      setError("Kamera belum siap. Tunggu sampai preview wajah terlihat jelas.");
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext("2d");

    if (!context) {
      setError("Foto tidak dapat diproses. Silakan coba kembali.");
      return;
    }

    // Mirror the captured image to match the camera preview.
    context.translate(canvas.width, 0);
    context.scale(-1, 1);
    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    setPhoto(canvas.toDataURL("image/jpeg", 0.9));
    setResult(null);
    setError("");
    setProcessingConsent(false);

    stopCamera();
  };

  const handleUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Gunakan format foto JPG, PNG, atau WebP.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("Ukuran foto maksimal 5 MB.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPhoto(reader.result);
        setResult(null);
        setError("");
        setProcessingConsent(false);
        stopCamera();
      }
    };

    reader.onerror = () => {
      setError("Foto gagal dibaca. Silakan coba kembali.");
    };

    reader.readAsDataURL(file);
    event.target.value = "";
  };

  const analyzePhoto = async () => {
    if (!photo) {
      setError("Ambil atau upload foto terlebih dahulu.");
      return;
    }

    if (!processingConsent) {
      setError("Berikan persetujuan sebelum memulai analisis.");
      return;
    }

    try {
      setAnalyzing(true);
      setError("");
      setResult(null);

      const imageResponse = await fetch(photo);
      const imageBlob = await imageResponse.blob();

      const formData = new FormData();

      formData.append("file", imageBlob, "colormate-scan.jpg");
      formData.append("processing_consent", "true");
      formData.append("storage_consent", "false");
      formData.append("consent_version", "1.0");

      const response = await fetch(
        `${API_URL}/api/v1/analyze/upload`,
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        const detail = Array.isArray(data.detail)
          ? data.detail
              .map((item: { msg?: string }) => item.msg)
              .join(", ")
          : data.detail;

        throw new Error(
          detail || data.message || "Analisis foto gagal dilakukan."
        );
      }

      if (
        !data.analysis ||
        !data.makeup_recommendations?.categories
      ) {
        throw new Error(
          "Respons API belum memiliki data rekomendasi makeup."
        );
      }

      setResult(data as AnalysisResponse);
    } catch (err) {
      console.error("Analysis error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat menghubungkan ke server."
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const resetPhoto = () => {
    setPhoto(null);
    setResult(null);
    setError("");
    setProcessingConsent(false);
    setCameraReady(false);
  };

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  const confidence = result
    ? result.analysis.confidence_score * 100
    : 0;

  const currentStep = result ? 3 : photo ? 2 : 1;

  return (
    <main className="min-h-screen overflow-hidden bg-[#FFFAF7] text-[#39283D]">
      {/* Decorative background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -right-24 top-40 h-72 w-72 rounded-full bg-[#F3E2E5]/40 blur-3xl" />
        <div className="absolute -left-24 bottom-20 h-80 w-80 rounded-full bg-[#D9C9DF]/70 blur-3xl" />
      </div>

      {/* NAVIGATION */}
      <nav className="relative z-10 border-b-2 border-[#39283D] bg-[#FFFAF7]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 md:px-8">
          <Link href="/" className="text-2xl font-black tracking-tight">
            color<span className="text-[#80617F]">mate.</span>
          </Link>

          <Link
            href="/"
            className="rounded-full border-2 border-[#39283D] bg-white px-5 py-2.5 text-xs font-extrabold uppercase tracking-wide shadow-lg shadow-[#39283D]/10 transition hover:-translate-y-0.5 hover:shadow-lg shadow-[#39283D]/10"
          >
            â† Back Home
          </Link>
        </div>
      </nav>

      <section className="relative z-10 mx-auto max-w-7xl px-5 pb-20 pt-10 md:px-8 md:pt-16">
        {/* PAGE INTRO */}
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-block -rotate-2 border-2 border-[#39283D] bg-[#D9C9DF] px-4 py-2 text-[10px] font-black tracking-[0.2em] shadow-lg shadow-[#39283D]/10">
            âœ¦ YOUR PERSONAL BEAUTY JOURNAL âœ¦
          </span>

          <h1 className="mt-8 text-4xl font-black uppercase leading-[1.08] tracking-tight sm:text-5xl md:text-7xl">
            Discover your
            <span className="mt-2 block font-serif font-normal italic normal-case text-[#80617F]">
              perfect colors.
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-[#887D89] md:text-base">
            Let&apos;s find your personal color! Ambil foto wajahmu dan
            dapatkan inspirasi warna makeup yang bisa kamu eksplorasi.
          </p>
        </div>

        {/* ANALYSIS PROGRESS */}
        <div className="mx-auto mt-10 grid max-w-4xl grid-cols-3 gap-3">
          {[
            { number: 1, title: "Your Photo", description: "Ambil atau upload foto" },
            { number: 2, title: "AI Analysis", description: "Persetujuan dan proses AI" },
            { number: 3, title: "Your Results", description: "Personal color dan makeup" },
          ].map((step) => {
            const completed = currentStep > step.number;
            const active = currentStep === step.number;

            return (
              <div
                key={step.number}
                aria-current={active ? "step" : undefined}
                className={`rounded-2xl border p-4 text-center transition ${
                  active
                    ? "border-[#80617F] bg-[#F3E2E5] shadow-md shadow-[#39283D]/10"
                    : completed
                      ? "border-[#D9C9DF] bg-white"
                      : "border-[#E8E0E8] bg-white/70"
                }`}
              >
                <div
                  className={`mx-auto flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold ${
                    active || completed
                      ? "bg-[#80617F] text-white"
                      : "bg-[#F3E2E5] text-[#887D89]"
                  }`}
                >
                  {completed ? "✓" : step.number}
                </div>
                <h3 className="mt-3 text-xs font-bold text-[#39283D] sm:text-sm">
                  {step.title}
                </h3>
                <p className="mt-1 hidden text-xs text-[#887D89] sm:block">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* MAIN CONTENT */}
        <div className="mt-12 grid items-start gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          {/* CAMERA PANEL */}
          <section className="relative rounded-[2rem] border border-[#39283D] bg-white p-4 shadow-lg shadow-[#39283D]/10 md:p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-black tracking-[0.2em] text-[#80617F]">
                  STEP 01
                </span>
                <h2 className="mt-1 text-xl font-black uppercase">
                  Your portrait
                </h2>
              </div>

              <span className="rotate-2 rounded-full border-2 border-[#39283D] bg-[#F3E2E5] px-3 py-2 text-[10px] font-black uppercase">
                Photo studio âœ¦
              </span>
            </div>

            <div className="relative flex min-h-[330px] items-center justify-center overflow-hidden rounded-[1.5rem] border-2 border-[#39283D] bg-[#D9C9DF] sm:min-h-[450px]">
              {photo ? (
                <img
                  src={photo}
                  alt="Preview foto wajah"
                  className="max-h-[560px] w-full object-contain"
                />
              ) : cameraActive ? (
                <>
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="absolute inset-0 h-full min-h-[330px] w-full scale-x-[-1] object-cover sm:min-h-[450px]"
                  />

                  {!cameraReady && (
                    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#39283D]/80 p-6 text-center text-white">
                      <div className="mb-4 h-10 w-10 animate-spin rounded-full border-4 border-white/30 border-t-white" />
                      <p className="font-bold">Preparing your camera...</p>
                      <p className="mt-2 text-xs text-white/75">
                        Tunggu sebentar sampai preview kamera muncul.
                      </p>
                    </div>
                  )}

                  {cameraReady && (
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                      <div className="h-[75%] w-[65%] rounded-[48%] border-2 border-dashed border-white/90" />
                    </div>
                  )}
                </>
              ) : (
                <div className="px-6 py-12 text-center">
                  <div className="mx-auto flex h-28 w-28 rotate-3 items-center justify-center rounded-full border border-[#39283D] bg-[#F3E2E5] text-5xl shadow-lg shadow-[#39283D]/10">
                    ðŸ“¸
                  </div>

                  <h3 className="mt-8 text-xl font-black uppercase">
                    Ready for your close-up?
                  </h3>

                  <p className="mx-auto mt-3 max-w-xs text-sm leading-6 text-[#887D89]">
                    Aktifkan webcam atau upload foto wajahmu untuk memulai
                    personal color analysis.
                  </p>
                </div>
              )}
            </div>

            {/* CAMERA ERRORS */}
            {error && (
              <div
                role="alert"
                className="mt-4 rounded-2xl border-2 border-[#a94336] bg-[#fff0ec] p-4 text-sm leading-6 text-[#963e32]"
              >
                <strong className="block">Oops! Something went wrong.</strong>
                <span>{error}</span>
              </div>
            )}

            {/* CAMERA CONTROLS */}
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              {photo ? (
                <button
                  type="button"
                  onClick={resetPhoto}
                  disabled={analyzing}
                  className="rounded-full border-2 border-[#39283D] bg-white px-6 py-3 text-xs font-black uppercase shadow-lg shadow-[#39283D]/10 transition hover:-translate-y-0.5 disabled:opacity-50"
                >
                  â†» Retake Photo
                </button>
              ) : cameraActive ? (
                <>
                  <button
                    type="button"
                    onClick={capturePhoto}
                    disabled={!cameraReady || loading}
                    className="rounded-full border-2 border-[#39283D] bg-[#80617F] px-7 py-3 text-xs font-black uppercase text-white shadow-lg shadow-[#39283D]/10 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {cameraReady ? "âœ¦ Capture Photo" : "Camera Loading..."}
                  </button>

                  <button
                    type="button"
                    onClick={stopCamera}
                    className="rounded-full border-2 border-[#39283D] bg-white px-6 py-3 text-xs font-black uppercase shadow-lg shadow-[#39283D]/10"
                  >
                    Stop Camera
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={startCamera}
                  disabled={loading || analyzing}
                  className="rounded-full border-2 border-[#39283D] bg-[#80617F] px-7 py-3 text-xs font-black uppercase text-white shadow-lg shadow-[#39283D]/10 transition hover:-translate-y-0.5 disabled:opacity-50"
                >
                  {loading ? "Opening Camera..." : "â—Ž Open Camera"}
                </button>
              )}

              <label
                className={`cursor-pointer rounded-full border-2 border-[#39283D] bg-[#F3E2E5] px-6 py-3 text-xs font-black uppercase shadow-lg shadow-[#39283D]/10 transition hover:-translate-y-0.5 ${
                  analyzing || loading
                    ? "pointer-events-none opacity-50"
                    : ""
                }`}
              >
                â†‘ Upload Photo
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  capture="user"
                  disabled={analyzing || loading}
                  className="hidden"
                  onChange={handleUpload}
                />
              </label>
            </div>

            <p className="mt-4 text-center text-[10px] leading-5 text-[#887D89]">
              Supported formats: JPG, PNG, WebP Â· Maximum size: 5 MB
            </p>
          </section>

          {/* SIDE INFORMATION */}
          <aside className="space-y-6">
            {/* TIPS */}
            <div className="rotate-[0.5deg] rounded-[1.8rem] border border-[#39283D] bg-[#F3E2E5] p-6 shadow-lg shadow-[#39283D]/10">
              <span className="text-[10px] font-black tracking-[0.2em]">
                âœ‚ LITTLE BEAUTY NOTES
              </span>

              <h2 className="mt-3 text-2xl font-black uppercase">
                Before you scan!
              </h2>

              <ul className="mt-5 space-y-4 text-sm font-medium leading-6">
                <li className="flex gap-3">
                  <span>â˜€ï¸</span>
                  <span>Gunakan pencahayaan alami yang cukup.</span>
                </li>
                <li className="flex gap-3">
                  <span>ðŸ“·</span>
                  <span>Hadapkan wajah langsung ke kamera.</span>
                </li>
                <li className="flex gap-3">
                  <span>ðŸ’„</span>
                  <span>Hindari makeup yang terlalu tebal.</span>
                </li>
                <li className="flex gap-3">
                  <span>ðŸŽ¨</span>
                  <span>Hindari filter dan efek kamera.</span>
                </li>
                <li className="flex gap-3">
                  <span>ðŸªž</span>
                  <span>Pastikan wajah terlihat jelas.</span>
                </li>
              </ul>
            </div>

            {/* PRIVACY */}
            <div className="-rotate-[0.5deg] rounded-[1.8rem] border border-[#39283D] bg-[#D9C9DF] p-6 shadow-lg shadow-[#39283D]/10">
              <span className="text-3xl">ðŸ”’</span>

              <h2 className="mt-3 text-xl font-black uppercase">
                Your privacy matters
              </h2>

              <p className="mt-3 text-xs leading-6 text-[#887D89]">
                Foto diproses oleh server ColorMate setelah kamu memberikan
                persetujuan. Fitur ini mengirimkan foto dengan
                storage_consent false, sehingga tidak meminta penyimpanan
                permanen.
              </p>
            </div>

            {/* CONSENT AND ANALYSIS */}
            {photo && !result && (
              <div className="rounded-[1.8rem] border border-[#39283D] bg-white p-6 shadow-lg shadow-[#39283D]/10">
                <span className="text-[10px] font-black tracking-[0.2em] text-[#80617F]">
                  STEP 02
                </span>

                <h2 className="mt-2 text-xl font-black uppercase">
                  Ready to discover?
                </h2>

                <p className="mt-3 text-xs leading-6 text-[#887D89]">
                  Foto sudah siap! Berikan persetujuan agar sistem AI
                  ColorMate dapat memproses foto untuk analisis personal
                  color.
                </p>

                <label className="mt-5 flex cursor-pointer items-start gap-3 text-xs leading-6 text-[#887D89]">
                  <input
                    type="checkbox"
                    checked={processingConsent}
                    onChange={(event) =>
                      setProcessingConsent(event.target.checked)
                    }
                    disabled={analyzing}
                    className="mt-1 h-4 w-4 accent-[#80617F]"
                  />

                  <span>
                    Saya menyetujui foto ini diproses oleh sistem AI
                    ColorMate untuk analisis personal color. Saya memahami
                    bahwa hasilnya bersifat eksperimental.
                  </span>
                </label>

                <button
                  type="button"
                  onClick={analyzePhoto}
                  disabled={!processingConsent || analyzing}
                  className="mt-6 w-full rounded-full border-2 border-[#39283D] bg-[#80617F] px-5 py-4 text-xs font-black uppercase text-white shadow-lg shadow-[#39283D]/10 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {analyzing
                    ? "âœ¦ Analyzing your colors..."
                    : "Discover My Colors â†’"}
                </button>

                {analyzing && (
                  <p className="mt-4 text-center text-xs text-[#887D89]">
                    Please wait. Your beauty analysis is in progress.
                  </p>
                )}
              </div>
            )}
          </aside>
        </div>

        {/* ANALYSIS RESULT */}
        {result && (
          <section className="mt-14">
            <div className="mx-auto max-w-4xl text-center">
              <span className="inline-block rotate-2 border-2 border-[#39283D] bg-[#D9C9DF] px-4 py-2 text-[10px] font-black tracking-[0.2em] shadow-lg shadow-[#39283D]/10">
                âœ¦ YOUR RESULTS ARE HERE âœ¦
              </span>

              <h2 className="mt-7 text-4xl font-black uppercase md:text-6xl">
                Your color story
              </h2>

              <p className="mt-3 text-sm text-[#887D89]">
                Here&apos;s what your ColorMate analysis discovered.
              </p>
            </div>

            {/* PREDICTION CARD */}
            <div className="mx-auto mt-10 max-w-4xl rounded-[2rem] border border-[#39283D] bg-white p-6 shadow-lg shadow-[#39283D]/10 md:p-10">
              <div className="grid gap-8 md:grid-cols-[1fr_0.8fr] md:items-center">
                <div>
                  <span className="text-[10px] font-black tracking-[0.2em] text-[#80617F]">
                    YOUR PERSONAL COLOR
                  </span>

                  <h3 className="mt-3 text-4xl font-black uppercase leading-tight text-[#80617F] md:text-5xl">
                    {formatColorName(result.analysis.predicted_class)}
                  </h3>

                  <p className="mt-3 text-sm leading-6 text-[#887D89]">
                    {result.message}
                  </p>
                </div>

                <div className="rounded-2xl border-2 border-[#39283D] bg-[#D9C9DF] p-5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-black uppercase">
                      AI confidence
                    </span>
                    <strong className="text-xl font-black text-[#80617F]">
                      {confidence.toFixed(2)}%
                    </strong>
                  </div>

                  <div
                    className="mt-4 h-4 overflow-hidden rounded-full border-2 border-[#39283D] bg-white"
                    role="progressbar"
                    aria-valuenow={confidence}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label="AI confidence"
                  >
                    <div
                      className="h-full bg-[#80617F] transition-all duration-700"
                      style={{
                        width: `${Math.min(100, Math.max(0, confidence))}%`,
                      }}
                    />
                  </div>

                  {confidence < 50 && (
                    <p className="mt-3 text-xs leading-5 text-[#887D89]">
                      Confidence prediksi masih rendah. Gunakan hasil ini
                      sebagai inspirasi awal, bukan penilaian personal
                      color yang pasti.
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-8 grid gap-3 border-t-2 border-dashed border-[#D9C9DF] pt-6 text-xs text-[#887D89] sm:grid-cols-2">
                <p>
                  <strong>Model:</strong> {result.analysis.model}
                </p>
                <p>
                  <strong>Experiment:</strong> {result.analysis.experiment}
                </p>
                <p>
                  <strong>Checkpoint:</strong> Epoch{" "}
                  {result.analysis.checkpoint_epoch}
                </p>
                <p>
                  <strong>Device:</strong> {result.analysis.device}
                </p>
                <p>
                  <strong>Image:</strong> {result.image.width} Ã—{" "}
                  {result.image.height} ({result.image.format})
                </p>
                <p>
                  <strong>Photo storage:</strong> {result.storage_status}
                </p>
              </div>
            </div>

            {/* VIRTUAL MAKEUP STUDIO */}
            <div className="mx-auto mt-10 max-w-5xl text-center">
              <div className="rounded-[1.8rem] border border-[#39283D] bg-[#F3E2E5] p-6 shadow-lg shadow-[#39283D]/10">
                <p className="text-xs font-black tracking-widest">
                  VIRTUAL BEAUTY EXPERIENCE
                </p>
                <h3 className="mt-2 text-2xl font-black">
                  Try your recommended makeup
                </h3>
                <p className="mx-auto mt-2 max-w-xl text-sm text-[#887D89]">
                  Coba berbagai warna lipstick, blush, dan eyeshadow
                  secara langsung melalui kamera.
                </p>
                <button
                  type="button"
                  onClick={() => setShowVirtualMakeup((current) => !current)}
                  disabled={!photo}
                  className="mt-5 rounded-full border-2 border-[#39283D] bg-[#80617F] px-7 py-3 text-xs font-black uppercase text-white shadow-lg shadow-[#39283D]/10 transition hover:-translate-y-0.5 disabled:opacity-50"
                >
                  {showVirtualMakeup ? "Close Makeup Studio" : "Try Makeup Live"}
                </button>
              </div>

              {showVirtualMakeup && photo && (
                <VirtualMakeupTryOn
                  beforeImage={photo}
                  personalColor={result.makeup_recommendations.personal_color}
                  recommendations={result.makeup_recommendations.categories}
                  onClose={() => setShowVirtualMakeup(false)}
                />
              )}
            </div>

            {/* MAKEUP RECOMMENDATIONS */}
            <div className="mx-auto mt-14 max-w-5xl">
              <div className="text-center">
                <span className="text-[10px] font-black tracking-[0.2em] text-[#80617F]">
                  YOUR PERSONALIZED MAKEUP GUIDE
                </span>

                <h3 className="mt-3 text-3xl font-black uppercase md:text-5xl">
                  Your beauty palette
                </h3>

                <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-[#887D89]">
                  Eksplorasi warna makeup yang direkomendasikan berdasarkan
                  hasil personal color kamu.
                </p>
              </div>

              <div className="mt-8 grid gap-5 sm:grid-cols-2">
                {result.makeup_recommendations.categories.map(
                  (item, index) => {
                    const info = CATEGORY_INFO[item.category] || {
                      title: formatColorName(item.category),
                      emoji: "âœ¨",
                      description: "Inspirasi warna untuk kamu.",
                    };

                    const backgrounds = [
                      "bg-[#F3E2E5]",
                      "bg-[#D9C9DF]",
                      "bg-[#dce8fb]",
                      "bg-[#f7e6bc]",
                    ];

                    return (
                      <article
                        key={item.category}
                        className={`rounded-[1.8rem] border border-[#39283D] p-6 shadow-lg shadow-[#39283D]/10 ${backgrounds[index % backgrounds.length]}`}
                      >
                        <div className="flex items-center gap-4">
                          <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#39283D] bg-white text-3xl">
                            {info.emoji}
                          </div>

                          <div>
                            <h4 className="text-xl font-black uppercase">
                              {info.title}
                            </h4>
                            <p className="mt-1 text-xs text-[#887D89]">
                              {info.description}
                            </p>
                          </div>
                        </div>

                        <div className="mt-6 flex flex-wrap gap-2">
                          {item.shades.map((shade) => (
                            <span
                              key={shade}
                              className="rounded-full border-2 border-[#39283D] bg-white px-3 py-2 text-xs font-bold text-[#39283D]"
                            >
                              {shade}
                            </span>
                          ))}
                        </div>
                      </article>
                    );
                  }
                )}
              </div>

              <div className="mt-6 rounded-[1.5rem] border-2 border-[#39283D] bg-[#FFFAF7] p-5 text-xs leading-6 text-[#887D89] shadow-lg shadow-[#39283D]/10">
                <strong className="text-[#39283D]">
                  A little reminder âœ¦
                </strong>
                <p className="mt-2">
                  {result.makeup_recommendations.disclaimer}
                </p>
                <p className="mt-2">{result.disclaimer}</p>
                <p className="mt-2">
                  Confidence adalah skor prediksi model, bukan ukuran
                  kepastian atau akurasi penilaian personal color.
                </p>
              </div>
            </div>

            <div className="mt-10 text-center">
              <button
                type="button"
                onClick={resetPhoto}
                className="rounded-full border-2 border-[#39283D] bg-[#F3E2E5] px-8 py-4 text-xs font-black uppercase shadow-lg shadow-[#39283D]/10 transition hover:-translate-y-0.5"
              >
                â†» Analyze Another Photo
              </button>
            </div>
          </section>
        )}
      </section>

      {/* FOOTER */}
      <footer className="relative z-10 border-t-[3px] border-[#39283D] bg-[#D9C9DF] px-5 py-8 text-center">
        <Link href="/" className="text-xl font-black">
          color<span className="text-[#80617F]">mate.</span>
        </Link>
        <p className="mt-2 text-[10px] font-bold tracking-widest text-[#887D89]">
          YOUR COLOR, YOUR STORY. âœ¦
        </p>
      </footer>
    </main>
  );
}
