"use client";

import Link from "next/link";
import VirtualMakeupTryOn from "./components/VirtualMakeupTryOn";
import ColorMateChat from "./components/ColorMateChat";
import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";

type MakeupCategory = {
  category: string;
  shades: string[];
};

type RecommendedShade = {
  id?: string | null;
  name: string;
  hex_color?: string | null;
  color_source?: string | null;
  verification_status?: string | null;
};

type RecommendedProduct = {
  product_id: string;
  brand: string;
  name: string;
  category: string;
  product_type?: string | null;
  finish?: string | null;
  recommended_shades: RecommendedShade[];
  source_basis?: string | null;
  verification_status?: string | null;
  source_urls?: string[];
  image_url?: string | null;
};

type MakeupLook = {
  complexion?: string;
  blush?: string;
  eyes?: string;
  lips?: string;
  brows?: string;
  liner?: string;
  mascara?: string;
  highlight?: string;
  setting?: string;
};


type PaletteDetail = {
  hex: string;
  label: string;
  role: string;
  percentage: number;
};

type ComplexionShade = {
  id?: string | null;
  name: string;
  undertone?: string | null;
  skin_depth?: string | null;
};

type ComplexionProduct = {
  product_id: string;
  brand?: string | null;
  name: string;
  product_type?: string | null;
  finish?: string | null;
  available_shades: ComplexionShade[];
  shade_matching_policy?: string | null;
  verification_status?: string | null;
  source_urls?: string[];
  image_url?: string | null;
};

type ColorIntelligenceReport = {
  title: string;
  profile: {
    profile_id?: string | null;
    display_name?: string | null;
    predicted_class: string;
    look_name?: string | null;
    modifier?: string | null;
    description?: string | null;
    mapping_basis?: string | null;
  };
  color_palette: {
    items: PaletteDetail[];
    total_percentage: number;
    percentage_basis: string;
  };
  complexion: {
    guidance: string;
    products: ComplexionProduct[];
  };
  makeup_recommendations: MakeupCategory[];
  makeup_look: MakeupLook;
  product_prescription: RecommendedProduct[];
  sources?: string[];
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
    profile_id?: string | null;
    profile_name?: string | null;
    look_name?: string | null;
    modifier?: string | null;
    description?: string | null;
    makeup_look?: MakeupLook;
    palette?: string[];
    products?: RecommendedProduct[];
    catalog_version?: string | null;
    mapping_policy?: string | null;
    palette_details?: PaletteDetail[];
    color_intelligence_report?: ColorIntelligenceReport;
  };
  consent: {
    processing_consent: boolean;
    storage_consent: boolean;
    consent_version: string;
  };
  storage_status: string;
  disclaimer: string;
};

type LiveFaceQuality = {
  accepted: boolean;
  face_count: number;
  issues: string[];
  message: string;
  accessory_check: string;
  accessory_message?: string;
  face_mask_assessment: string;
  face_mask_probability: number | null;
  face_mask_threshold: number;
  glasses_probability: number | null;
  brightness?: number | null;
  blur_score?: number | null;
};

type LiveCheckStatus = "idle" | "checking" | "ready" | "rejected" | "error";
const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const CATEGORY_INFO: Record<
  string,
  { title: string; emoji: string; description: string }
> = {
  lipstick: {
    title: "Lipstick",
    emoji: "??",
    description: "Warna bibir yang bisa kamu eksplorasi.",
  },
  foundation: {
    title: "Foundation",
    emoji: "??",
    description: "Panduan memilih foundation yang sesuai.",
  },
  blush: {
    title: "Blush",
    emoji: "??",
    description: "Warna blush untuk melengkapi tampilan.",
  },
  eyeshadow: {
    title: "Eyeshadow",
    emoji: "??",
    description: "Inspirasi warna untuk area mata.",
  },
  primer: {
    title: "Primer",
    emoji: "??",
    description: "Panduan base makeup sebelum complexion.",
  },
  concealer: {
    title: "Concealer",
    emoji: "??",
    description: "Inspirasi warna untuk meratakan tampilan kulit.",
  },
  powder: {
    title: "Powder",
    emoji: "??",
    description: "Pilihan bedak untuk mengunci complexion.",
  },
  eyeliner: {
    title: "Eyeliner",
    emoji: "??",
    description: "Warna garis mata yang menyatu dengan look.",
  },
  mascara: {
    title: "Mascara",
    emoji: "???",
    description: "Inspirasi warna maskara untuk bulu mata.",
  },
  eyebrows: {
    title: "Eyebrows",
    emoji: "??",
    description: "Panduan warna untuk alis yang natural.",
  },
  highlighter: {
    title: "Highlighter",
    emoji: "?",
    description: "Warna kilau untuk memberi dimensi wajah.",
  },
  lip_care: {
    title: "Lip Care",
    emoji: "??",
    description: "Perawatan bibir sebelum dan sesudah makeup.",
  },
  setting: {
    title: "Setting",
    emoji: "???",
    description: "Inspirasi produk untuk menyelesaikan makeup.",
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
  const [liveCameraConsent, setLiveCameraConsent] = useState(false);
  const [liveCheckStatus, setLiveCheckStatus] = useState<LiveCheckStatus>("idle");
  const [liveFaceQuality, setLiveFaceQuality] = useState<LiveFaceQuality | null>(null);
  const [liveCheckError, setLiveCheckError] = useState("");
  const liveCheckBusyRef = useRef(false);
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
  // Send a small camera preview for face-quality checks only after consent.
  useEffect(() => {
    if (!cameraActive || !cameraReady || !liveCameraConsent) {
      return;
    }

    let cancelled = false;

    const runLiveCheck = async () => {
      if (liveCheckBusyRef.current) return;

      setLiveCheckStatus("checking");
      setLiveCheckError("");

      const video = videoRef.current;
      if (
        !video ||
        video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA ||
        video.videoWidth === 0 ||
        video.videoHeight === 0
      ) {
        return;
      }

      liveCheckBusyRef.current = true;

      try {
        const maxWidth = 640;
        const scale = Math.min(1, maxWidth / video.videoWidth);
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
        canvas.height = Math.max(1, Math.round(video.videoHeight * scale));

        const context = canvas.getContext("2d");
        if (!context) {
          throw new Error("Preview kamera tidak dapat diproses.");
        }

        context.drawImage(video, 0, 0, canvas.width, canvas.height);

        const imageBlob = await new Promise<Blob | null>((resolve) => {
          canvas.toBlob(resolve, "image/jpeg", 0.75);
        });

        if (!imageBlob) {
          throw new Error("Cuplikan kamera gagal dibuat.");
        }

        const formData = new FormData();
        formData.append("file", imageBlob, "live-camera-preview.jpg");
        formData.append("processing_consent", "true");

        const response = await fetch(
          `${API_URL}/api/v1/face-quality/live-check`,
          { method: "POST", body: formData }
        );
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.detail || "Pemeriksaan kamera gagal.");
        }

        if (!data.face_quality) {
          throw new Error("Respons pemeriksaan kamera tidak lengkap.");
        }

        if (!cancelled) {
          const quality = data.face_quality as LiveFaceQuality;
          setLiveFaceQuality(quality);
          setLiveCheckStatus(quality.accepted ? "ready" : "rejected");
          setLiveCheckError("");
        }
      } catch (err) {
        if (!cancelled) {
          setLiveCheckStatus("error");
          setLiveCheckError(
            err instanceof Error
              ? err.message
              : "Pemeriksaan kamera gagal. Coba kembali."
          );
        }
      } finally {
        liveCheckBusyRef.current = false;
      }
    };

    void runLiveCheck();
    const intervalId = window.setInterval(() => {
      void runLiveCheck();
    }, 3000);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, [cameraActive, cameraReady, liveCameraConsent]);

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;

    setCameraReady(false);
    setCameraActive(false);
  };

  const startCamera = async () => {
    if (!liveCameraConsent) {
      setError("Berikan persetujuan pemeriksaan kamera sebelum membuka webcam.");
      return;
    }

    setLiveCheckStatus("idle");
    setLiveFaceQuality(null);
    setLiveCheckError("");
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
    if (
      liveCheckStatus !== "ready" ||
      !liveFaceQuality?.accepted
    ) {
      setError("Tunggu sampai pemeriksaan wajah selesai dan memenuhi syarat sebelum mengambil foto.");
      return;
    }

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
    <main className="cm-scan-page min-h-screen overflow-hidden bg-[#FFFAF7] text-[#39283D]">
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
             Back Home
          </Link>
        </div>
      </nav>

      <section className="relative z-10 mx-auto max-w-7xl px-5 pb-20 pt-10 md:px-8 md:pt-16">
        {/* PAGE INTRO */}
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-block -rotate-2 border-2 border-[#39283D] bg-[#D9C9DF] px-4 py-2 text-[10px] font-black tracking-[0.2em] shadow-lg shadow-[#39283D]/10">
             YOUR PERSONAL BEAUTY JOURNAL 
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
                  {completed ? "" : step.number}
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
                Photo studio 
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

            {/* LIVE CAMERA CONSENT */}
            {!photo && (
              <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-2xl border border-[#D9C9DF] bg-[#F3E2E5]/60 p-4 text-xs leading-6 text-[#66566A]">
                <input
                  type="checkbox"
                  checked={liveCameraConsent}
                  onChange={(event) => {
                    const checked = event.target.checked;
                    setLiveCameraConsent(checked);
                    if (!checked) {
                      setLiveCheckStatus("idle");
                      setLiveFaceQuality(null);
                      setLiveCheckError("");
                      stopCamera();
                    }
                  }}
                  disabled={loading || analyzing}
                  className="mt-1 h-4 w-4 accent-[#80617F]"
                />
                <span>
                  Saya menyetujui cuplikan webcam dikirim ke server ColorMate
                  untuk pemeriksaan wajah dan aksesori secara langsung.
                  Cuplikan diproses sementara dan tidak disimpan. Persetujuan
                  ini terpisah dari persetujuan analisis personal color.
                </span>
              </label>
            )}

            {/* LIVE CAMERA STATUS */}
            {!photo && cameraActive && (
              <div
                role="status"
                aria-live="polite"
                className="mt-4 rounded-2xl border border-[#D9C9DF] bg-[#F3E2E5]/60 p-4 text-sm leading-6 text-[#66566A]"
              >
                {liveCheckStatus === "checking" && (
                  <p className="font-semibold">
                    Memeriksa wajah dan aksesori kamera...
                  </p>
                )}

                {liveCheckStatus === "ready" && liveFaceQuality && (
                  <>
                    <p className="font-bold text-[#356B4A]">
                      Wajah memenuhi pemeriksaan awal.
                    </p>
                    <p className="mt-1">
                      {liveFaceQuality.message || "Wajah terdeteksi dan pemeriksaan kualitas berhasil."}
                    </p>
                    {liveFaceQuality.face_mask_assessment === "possible_mask" && (
                      <p className="mt-2 font-semibold text-[#94621C]">
                        Kemungkinan masker terdeteksi. Lepaskan masker agar
                        hasil analisis personal color lebih akurat.
                      </p>
                    )}
                  </>
                )}

                {liveCheckStatus === "rejected" && liveFaceQuality && (
                  <>
                    <p className="font-bold text-[#963E32]">
                      Pemeriksaan belum memenuhi syarat.
                    </p>
                    <p className="mt-1">
                      {liveFaceQuality.issues?.join(" ") ||
                        liveFaceQuality.message ||
                        "Atur posisi wajah dan coba kembali."}
                    </p>
                  </>
                )}

                {liveCheckStatus === "error" && (
                  <>
                    <p className="font-bold text-[#963E32]">
                      Pemeriksaan kamera gagal.
                    </p>
                    <p className="mt-1">
                      {liveCheckError || "Periksa koneksi ke server ColorMate."}
                    </p>
                  </>
                )}

                {liveCheckStatus === "idle" && (
                  <p>Menunggu pemeriksaan kamera dimulai...</p>
                )}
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
                   Retake Photo
                </button>
              ) : cameraActive ? (
                <>
                  <button
                    type="button"
                    onClick={capturePhoto}
                    disabled={!cameraReady || loading || liveCheckStatus !== "ready" || !liveFaceQuality?.accepted}
                    className="rounded-full border-2 border-[#39283D] bg-[#80617F] px-7 py-3 text-xs font-black uppercase text-white shadow-lg shadow-[#39283D]/10 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {cameraReady ? " Capture Photo" : "Camera Loading..."}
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
                  {loading ? "Opening Camera..." : " Open Camera"}
                </button>
              )}

              <label
                className={`cursor-pointer rounded-full border-2 border-[#39283D] bg-[#F3E2E5] px-6 py-3 text-xs font-black uppercase shadow-lg shadow-[#39283D]/10 transition hover:-translate-y-0.5 ${
                  analyzing || loading
                    ? "pointer-events-none opacity-50"
                    : ""
                }`}
              >
                 Upload Photo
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
              Supported formats: JPG, PNG, WebP  Maximum size: 5 MB
            </p>
          </section>

          {/* SIDE INFORMATION */}
          <aside className="space-y-6">
            {/* TIPS */}
            <div className="rotate-[0.5deg] rounded-[1.8rem] border border-[#39283D] bg-[#F3E2E5] p-6 shadow-lg shadow-[#39283D]/10">
              <span className="text-[10px] font-black tracking-[0.2em]">
                 LITTLE BEAUTY NOTES
              </span>

              <h2 className="mt-3 text-2xl font-black uppercase">
                Before you scan!
              </h2>

              <ul className="mt-5 space-y-4 text-sm font-medium leading-6">
                <li className="flex gap-3">
                  <span></span>
                  <span>Gunakan pencahayaan alami yang cukup.</span>
                </li>
                <li className="flex gap-3">
                  <span></span>
                  <span>Hadapkan wajah langsung ke kamera.</span>
                </li>
                <li className="flex gap-3">
                  <span></span>
                  <span>Hindari makeup yang terlalu tebal.</span>
                </li>
                <li className="flex gap-3">
                  <span></span>
                  <span>Hindari filter dan efek kamera.</span>
                </li>
                <li className="flex gap-3">
                  <span></span>
                  <span>Pastikan wajah terlihat jelas.</span>
                </li>
              </ul>
            </div>

            {/* PRIVACY */}
            <div className="-rotate-[0.5deg] rounded-[1.8rem] border border-[#39283D] bg-[#D9C9DF] p-6 shadow-lg shadow-[#39283D]/10">
              <span className="text-3xl"></span>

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
                    ? " Analyzing your colors..."
                    : "Discover My Colors "}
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
                 YOUR RESULTS ARE HERE 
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
                  <strong>Image:</strong> {result.image.width} {" "}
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
                  lookName={result.makeup_recommendations.look_name}
                  lookDescription={result.makeup_recommendations.description}
                  makeupLook={result.makeup_recommendations.makeup_look}
                  palette={result.makeup_recommendations.palette}
                  onClose={() => setShowVirtualMakeup(false)}
                />
              )}
            </div>

            {/* COLOR INTELLIGENCE PRESCRIPTION */}
            {result.makeup_recommendations.color_intelligence_report && (
              <section className="mx-auto mt-14 max-w-5xl overflow-hidden rounded-[2rem] border border-[#80617F]/25 bg-white shadow-xl shadow-[#39283D]/10">
                <div className="bg-[#39283D] px-6 py-9 text-center text-white md:px-10">
                  <span className="text-[10px] font-black tracking-[0.25em] text-[#D9C9DF]">
                    YOUR PERSONAL COLOR REPORT
                  </span>
                  <h3 className="mt-3 text-2xl font-black uppercase md:text-4xl">
                    {result.makeup_recommendations.color_intelligence_report.title}
                  </h3>
                  <p className="mt-3 text-sm text-[#F3EAF4]">
                    {result.makeup_recommendations.color_intelligence_report.profile.display_name ||
                      result.makeup_recommendations.profile_name}
                  </p>
                  <p className="mt-1 text-xs text-[#D9C9DF]">
                    {formatColorName(
                      result.makeup_recommendations.color_intelligence_report.profile.predicted_class
                    )}
                  </p>
                </div>

                <div className="space-y-9 p-5 md:p-9">
                  {/* COLOR PROFILE */}
                  <div>
                    <p className="text-[10px] font-black tracking-[0.2em] text-[#80617F]">
                      YOUR COLOR PROFILE
                    </p>
                    <h4 className="mt-2 text-xl font-black text-[#39283D]">
                      {result.makeup_recommendations.color_intelligence_report.profile.look_name ||
                        result.makeup_recommendations.color_intelligence_report.profile.display_name}
                    </h4>

                    {result.makeup_recommendations.color_intelligence_report.profile.description && (
                      <p className="mt-3 text-sm leading-6 text-[#887D89]">
                        {result.makeup_recommendations.color_intelligence_report.profile.description}
                      </p>
                    )}

                    {result.makeup_recommendations.color_intelligence_report.profile.modifier && (
                      <p className="mt-3 rounded-xl bg-[#FFFAF7] p-4 text-sm leading-6 text-[#39283D]">
                        {result.makeup_recommendations.color_intelligence_report.profile.modifier}
                      </p>
                    )}
                  </div>

                  {/* PERSONAL COLOR PALETTE */}
                  <div className="border-t border-[#39283D]/10 pt-8">
                    <div className="flex flex-wrap items-end justify-between gap-3">
                      <div>
                        <p className="text-[10px] font-black tracking-[0.2em] text-[#80617F]">
                          PERSONAL COLOR PALETTE
                        </p>
                        <h4 className="mt-2 text-xl font-black text-[#39283D]">
                          Your color composition
                        </h4>
                      </div>
                      <span className="text-sm font-black text-[#80617F]">
                        {result.makeup_recommendations.color_intelligence_report.color_palette.total_percentage}% total
                      </span>
                    </div>

                    <div className="mt-6 space-y-5">
                      {result.makeup_recommendations.color_intelligence_report.color_palette.items.map(
                        (item) => (
                          <div key={`${item.hex}-${item.label}`}>
                            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span
                                  className="h-5 w-5 rounded-full border border-[#39283D]/15"
                                  style={{ backgroundColor: item.hex }}
                                />
                                <span className="text-sm font-bold text-[#39283D]">
                                  {item.label}
                                </span>
                                <span className="text-[10px] text-[#887D89]">
                                  {item.role}
                                </span>
                              </div>
                              <span className="text-sm font-black tabular-nums text-[#39283D]">
                                {item.percentage}%
                              </span>
                            </div>

                            <div className="h-3 overflow-hidden rounded-full bg-[#F3EAF4]">
                              <div
                                className="h-full rounded-full"
                                style={{
                                  width: `${item.percentage}%`,
                                  backgroundColor: item.hex,
                                }}
                              />
                            </div>
                            <p className="mt-1 text-[10px] text-[#887D89]">
                              {item.hex}
                            </p>
                          </div>
                        )
                      )}
                    </div>

                    <p className="mt-5 rounded-xl bg-[#FFFAF7] p-4 text-xs leading-5 text-[#887D89]">
                      {result.makeup_recommendations.color_intelligence_report.color_palette.percentage_basis}
                    </p>
                  </div>

                  {/* COLORFIT COMPLEXION */}
                  <div className="border-t border-[#39283D]/10 pt-8">
                    <p className="text-[10px] font-black tracking-[0.2em] text-[#80617F]">
                      COLORFIT COMPLEXION GUIDE
                    </p>
                    <h4 className="mt-2 text-xl font-black text-[#39283D]">
                      Complexion: Foundation, Concealer & Powder
                    </h4>
                    <p className="mt-3 text-sm leading-6 text-[#887D89]">
                      {result.makeup_recommendations.color_intelligence_report.complexion.guidance}
                    </p>

                    <div className="mt-6 grid gap-5 md:grid-cols-2">
                      {result.makeup_recommendations.color_intelligence_report.complexion.products.map(
                        (product) => (
                          <article
                            key={product.product_id}
                            className="rounded-2xl border border-[#80617F]/20 bg-[#FFFAF7] p-5"
                          >
                            {true && (
                              <div className="mb-5 flex h-52 items-center justify-center overflow-hidden rounded-xl bg-white p-3">
                                <img
                                  src={product.image_url || "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 400'%3E%3Crect width='400' height='400' fill='%23FFFAF7'/%3E%3Crect x='120' y='90' width='160' height='220' rx='24' fill='%23D9C9DF'/%3E%3Ccircle cx='200' cy='170' r='38' fill='%2380617F'/%3E%3Cpath d='M150 270h100' stroke='%2339283D' stroke-width='12' stroke-linecap='round'/%3E%3C/svg%3E"}
                                  onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 400'%3E%3Crect width='400' height='400' fill='%23FFFAF7'/%3E%3Crect x='120' y='90' width='160' height='220' rx='24' fill='%23D9C9DF'/%3E%3Ccircle cx='200' cy='170' r='38' fill='%2380617F'/%3E%3Cpath d='M150 270h100' stroke='%2339283D' stroke-width='12' stroke-linecap='round'/%3E%3C/svg%3E"; }}
                                  alt={product.name}
                                  loading="lazy"
                                  className="h-full w-full object-contain"
                                />
                              </div>
                            )}
                            <p className="text-[10px] font-black uppercase tracking-wider text-[#80617F]">
                              {product.brand}
                            </p>
                            <h5 className="mt-2 font-black text-[#39283D]">
                              {product.name}
                            </h5>
                            <p className="mt-1 text-xs text-[#887D89]">
                              {[product.product_type, product.finish]
                                .filter((value): value is string => Boolean(value))
                                .map(formatColorName)
                                .join(" ? ")}
                            </p>

                            {product.verification_status && (
                              <span className="mt-3 inline-flex rounded-full bg-[#D9C9DF]/50 px-3 py-1 text-[9px] font-bold text-[#39283D]">
                                {product.verification_status.includes("verified")
                                  ? "Data terverifikasi"
                                  : "Perlu verifikasi"}
                              </span>
                            )}

                            {product.available_shades.length > 0 ? (
                              <details className="mt-5">
                                <summary className="cursor-pointer text-xs font-black text-[#80617F]">
                                  Lihat {product.available_shades.length} shade tersedia
                                </summary>
                                <div className="mt-3 flex flex-wrap gap-2">
                                  {product.available_shades.map((shade) => (
                                    <span
                                      key={`${product.product_id}-${shade.id ?? shade.name}`}
                                      className="rounded-xl border border-[#80617F]/20 bg-white px-3 py-2"
                                    >
                                      <span className="block text-xs font-bold text-[#39283D]">
                                        {shade.name}
                                      </span>
                                      {[shade.undertone, shade.skin_depth]
                                        .filter((value): value is string => Boolean(value))
                                        .length > 0 && (
                                        <span className="mt-1 block text-[9px] text-[#887D89]">
                                          {[shade.undertone, shade.skin_depth]
                                            .filter((value): value is string => Boolean(value))
                                            .map(formatColorName)
                                            .join("  ")}
                                        </span>
                                      )}
                                    </span>
                                  ))}
                                </div>
                              </details>
                            ) : (
                              <p className="mt-4 text-xs leading-5 text-[#887D89]">
                                Informasi shade produk belum tersedia pada katalog. Cocokkan varian langsung dengan warna kulit sebelum membeli.
                              </p>
                            )}

                            {product.shade_matching_policy && (
                              <p className="mt-4 text-xs leading-5 text-[#887D89]">
                                {product.shade_matching_policy}
                              </p>
                            )}

                            {product.source_urls?.[0] && (
                              <a
                                href={product.source_urls[0]}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-3 inline-flex text-xs font-bold text-[#80617F] underline underline-offset-4"
                              >
                                Sumber produk
                              </a>
                            )}
                          </article>
                        )
                      )}
                    </div>

                    <p className="mt-4 text-[10px] leading-5 text-[#887D89]">
                      Daftar shade merupakan pilihan yang tersedia pada katalog, bukan hasil penentuan shade otomatis dari personal color. Cocokkan warna foundation atau cushion langsung pada area rahang hingga leher.
                    </p>
                  </div>

                  {/* REPORT SOURCES */}
                  {result.makeup_recommendations.color_intelligence_report.sources?.length ? (
                    <div className="border-t border-[#39283D]/10 pt-6">
                      <p className="text-[10px] font-black tracking-[0.2em] text-[#80617F]">
                        REFERENCE SOURCES
                      </p>
                      <ul className="mt-3 space-y-2">
                        {result.makeup_recommendations.color_intelligence_report.sources.map(
                          (source, index) => (
                            <li
                              key={`${index}-${source}`}
                              className="break-all text-xs leading-5 text-[#80617F]"
                            >
                              {source.startsWith("http") ? (
                                <a
                                  href={source}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="underline underline-offset-4"
                                >
                                  {source}
                                </a>
                              ) : (
                                source
                              )}
                            </li>
                          )
                        )}
                      </ul>
                    </div>
                  ) : null}
                </div>
              </section>
            )}

            {/* MAKEUP RECOMMENDATIONS */}
            <div className="mx-auto mt-14 max-w-6xl">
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

              <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {result.makeup_recommendations.categories.map(
                  (item, index) => {
                    const info = CATEGORY_INFO[item.category] || {
                      title: formatColorName(item.category),
                      emoji: "",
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
                        className="group rounded-2xl border border-[#80617F]/15 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#39283D]/10"
                      >
                        <div className="flex items-center gap-4">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FFFAF7] text-xl">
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

              {/* VERIFIED PRODUCT MATCHES */}
              <section className="mt-12">
                <div className="text-center">
                  <span className="text-[10px] font-black tracking-[0.2em] text-[#80617F]">
                    CURATED BEAUTY PICKS
                  </span>
                  <h4 className="mt-3 text-2xl font-black uppercase text-[#39283D] md:text-3xl">
                    Product Matches
                  </h4>
                  <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-[#887D89]">
                    Pilihan produk berdasarkan rekomendasi warna personal color kamu.
                  </p>
                </div>

                {([...((result.makeup_recommendations.products ?? [])), ...((result.makeup_recommendations.color_intelligence_report?.product_prescription ?? []).filter((item) => !(result.makeup_recommendations.products ?? []).some((existing) => existing.product_id === item.product_id)))].length) ? (
                  <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {([...((result.makeup_recommendations.products ?? [])), ...((result.makeup_recommendations.color_intelligence_report?.product_prescription ?? []).filter((item) => !(result.makeup_recommendations.products ?? []).some((existing) => existing.product_id === item.product_id)))].map((product) => (
                      <article
                        key={product.product_id}
                        className="overflow-hidden rounded-2xl border border-[#80617F]/15 bg-white p-5 shadow-sm transition duration-300 hover:shadow-xl hover:shadow-[#39283D]/10"
                      >
                        {true && (
                          <div className="mb-5 flex h-56 items-center justify-center overflow-hidden rounded-xl bg-[#FFFAF7] p-3">
                            <img
                              src={product.image_url || "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 400'%3E%3Crect width='400' height='400' fill='%23FFFAF7'/%3E%3Crect x='120' y='90' width='160' height='220' rx='24' fill='%23D9C9DF'/%3E%3Ccircle cx='200' cy='170' r='38' fill='%2380617F'/%3E%3Cpath d='M150 270h100' stroke='%2339283D' stroke-width='12' stroke-linecap='round'/%3E%3C/svg%3E"}
                                  onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 400'%3E%3Crect width='400' height='400' fill='%23FFFAF7'/%3E%3Crect x='120' y='90' width='160' height='220' rx='24' fill='%23D9C9DF'/%3E%3Ccircle cx='200' cy='170' r='38' fill='%2380617F'/%3E%3Cpath d='M150 270h100' stroke='%2339283D' stroke-width='12' stroke-linecap='round'/%3E%3C/svg%3E"; }}
                              alt={product.name}
                              loading="lazy"
                              className="h-full w-full object-contain"
                            />
                          </div>
                        )}
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <span className="text-[10px] font-black uppercase tracking-[0.18em] text-[#80617F]">
                              {product.brand}
                            </span>
                            <h5 className="mt-2 text-lg font-black text-[#39283D]">
                              {product.name}
                            </h5>
                            <p className="mt-1 text-xs text-[#887D89]">
                              {formatColorName(product.category)}
                              {product.finish ? `  ${formatColorName(product.finish)}` : ""}
                            </p>
                          </div>

                          <span className="rounded-full bg-[#D9C9DF]/50 px-3 py-1 text-[10px] font-bold text-[#39283D]">
                            {product.product_type
                              ? formatColorName(product.product_type)
                              : "Makeup"}
                          </span>
                        </div>

                        <div className="mt-5">
                          <p className="text-[10px] font-black uppercase tracking-wider text-[#80617F]">
                            Recommended shades
                          </p>

                          {product.recommended_shades.length > 0 ? (
                            <div className="mt-3 flex flex-wrap gap-2">
                              {product.recommended_shades.map((shade) => (
                                <span
                                  key={`${product.product_id}-${shade.id ?? shade.name}`}
                                  className="rounded-full border border-[#80617F]/40 bg-[#FFFAF7] px-3 py-2 text-xs font-bold text-[#39283D]"
                                >
                                  {shade.name}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <p className="mt-2 text-xs text-[#887D89]">
                              Belum ada shade spesifik untuk produk ini.
                            </p>
                          )}
                        </div>

                        {product.category === "foundation" && (
                          <p className="mt-4 rounded-xl bg-[#F3E2E5] p-3 text-xs leading-5 text-[#39283D]">
                            Catatan: personal color saja tidak cukup untuk menentukan shade foundation. Cocokkan skin depth dan undertone melalui swatch langsung pada area rahang hingga leher.
                          </p>
                        )}

                        {product.source_urls?.[0] && (
                          <a
                            href={product.source_urls[0]}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-5 inline-flex text-xs font-bold text-[#80617F] underline underline-offset-4 transition hover:text-[#39283D]"
                          >
                            Lihat sumber produk
                          </a>
                        )}
                      </article>
                    )))}
                  </div>
                ) : (
                  <p className="mt-6 rounded-2xl bg-white p-5 text-center text-sm text-[#887D89]">
                    Belum ada produk katalog yang cocok untuk profil ini.
                  </p>
                )}
              </section>

              {/* PERSONALIZED MAKEUP LOOK */}
              {result.makeup_recommendations.makeup_look && (
                <section className="mt-12">
                  <div className="text-center">
                    <span className="text-[10px] font-black tracking-[0.2em] text-[#80617F]">
                      YOUR SIGNATURE LOOK
                    </span>
                    <h4 className="mt-3 text-2xl font-black uppercase text-[#39283D] md:text-3xl">
                      {result.makeup_recommendations.look_name || "Your Makeup Look"}
                    </h4>
                    <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-[#887D89]">
                      {result.makeup_recommendations.description ||
                        "Inspirasi makeup berdasarkan profil personal color kamu."}
                    </p>
                  </div>

                  {result.makeup_recommendations.palette &&
                    result.makeup_recommendations.palette.length > 0 && (
                      <div className="mt-6 flex flex-wrap justify-center gap-4">
                        {result.makeup_recommendations.palette.map((color, index) => (
                          <div
                            key={`${color}-${index}`}
                            className="text-center"
                          >
                            <div
                              className="h-12 w-12 rounded-full border-2 border-white shadow-md ring-1 ring-[#39283D]/20"
                              style={{ backgroundColor: color }}
                              title={color}
                            />
                            <span className="mt-2 block text-[10px] font-semibold text-[#887D89]">
                              {color}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                  <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {[
                      { label: "Complexion", value: result.makeup_recommendations.makeup_look.complexion },
                      { label: "Blush", value: result.makeup_recommendations.makeup_look.blush },
                      { label: "Eyes", value: result.makeup_recommendations.makeup_look.eyes },
                      { label: "Lips", value: result.makeup_recommendations.makeup_look.lips },
                      { label: "Brows", value: result.makeup_recommendations.makeup_look.brows },
                      { label: "Liner", value: result.makeup_recommendations.makeup_look.liner },
                      { label: "Mascara", value: result.makeup_recommendations.makeup_look.mascara },
                      { label: "Highlight", value: result.makeup_recommendations.makeup_look.highlight },
                      { label: "Setting", value: result.makeup_recommendations.makeup_look.setting },
                    ]
                      .filter((item) => item.value)
                      .map((item) => (
                        <div
                          key={item.label}
                          className="rounded-2xl border border-[#39283D]/15 bg-white p-4"
                        >
                          <p className="text-[10px] font-black uppercase tracking-wider text-[#80617F]">
                            {item.label}
                          </p>
                          <p className="mt-2 text-sm font-semibold leading-6 text-[#39283D]">
                            {item.value}
                          </p>
                        </div>
                      ))}
                  </div>
                </section>
              )}
              <div className="mt-6 rounded-[1.5rem] border-2 border-[#39283D] bg-[#FFFAF7] p-5 text-xs leading-6 text-[#887D89] shadow-lg shadow-[#39283D]/10">
                <strong className="text-[#39283D]">
                  A little reminder 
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
                 Analyze Another Photo
              </button>
            </div>
          </section>
        )}
      </section>

      {/* GEMINI AI STYLIST */}
      <ColorMateChat
        season={
          result
            ? formatColorName(result.analysis.predicted_class)
            : undefined
        }
        confidence={
          result
            ? Number((result.analysis.confidence_score * 100).toFixed(1))
            : undefined
        }
        palette={result?.makeup_recommendations.palette ?? []}
      />
      {/* FOOTER */}
      <footer className="relative z-10 border-t-[3px] border-[#39283D] bg-[#D9C9DF] px-5 py-8 text-center">
        <Link href="/" className="text-xl font-black">
          color<span className="text-[#80617F]">mate.</span>
        </Link>
        <p className="mt-2 text-[10px] font-bold tracking-widest text-[#887D89]">
          YOUR COLOR, YOUR STORY. 
        </p>
      </footer>
    </main>
  );
}



