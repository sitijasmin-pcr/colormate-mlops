"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import VirtualMakeupTryOn, {
  getShadeColor,
} from "./components/VirtualMakeupTryOn";
import ColorMateChat from "./components/ColorMateChat";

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

const SEASON_DETAILS: Record<
  string,
  {
    undertone: string;
    description: string;
    swatches: { name: string; hex: string }[];
  }
> = {
  spring: {
    undertone: "Warm & Bright",
    description:
      "Karakter warna alami Anda memancarkan kesegaran dan kilau keemasan yang cerah. Nuansa hangat seperti peach, coral, dan apricot berpadu harmonis menyegarkan tampilan wajah Anda.",
    swatches: [
      { name: "Warm Peach", hex: "#F7A072" },
      { name: "Apricot Glow", hex: "#F4C095" },
      { name: "Bright Coral", hex: "#E88D67" },
      { name: "Soft Gold", hex: "#F2D388" },
      { name: "Salmon Pink", hex: "#F29F8D" },
      { name: "Warm Ivory", hex: "#F5E1C8" },
      { name: "Golden Honey", hex: "#DDA15E" },
      { name: "Mint Fresh", hex: "#A3C9A8" },
    ],
  },
  summer: {
    undertone: "Cool & Soft",
    description:
      "Karakter warna alami Anda memiliki kelembutan sejuk yang anggun. Rona pastel yang tenang seperti dusty rose, mauve, dan lavender menyatu alami dengan rona kulit Anda.",
    swatches: [
      { name: "Rose Petal", hex: "#E08B9B" },
      { name: "Soft Mauve", hex: "#C9A9B8" },
      { name: "Powder Blue", hex: "#B4C5E4" },
      { name: "Dusty Rose", hex: "#D8C1C4" },
      { name: "Lavender Mist", hex: "#B8A9C9" },
      { name: "Cool Berry", hex: "#A85D78" },
      { name: "Soft Taupe", hex: "#9E8F93" },
      { name: "Pearl Grey", hex: "#D6D8E0" },
    ],
  },
  autumn: {
    undertone: "Warm & Muted",
    description:
      "Karakter warna alami Anda memancarkan kehangatan yang lembut, tenang, dan bersahaja. Nuansa rona bumi yang teredam (muted earthy tones) berpadu harmonis menonjolkan kilau alami yang elegan.",
    swatches: [
      { name: "Warm Terracotta", hex: "#C86D51" },
      { name: "Dusty Peach", hex: "#E69A8D" },
      { name: "Spiced Sand", hex: "#D8A47F" },
      { name: "Muted Olive", hex: "#8A865D" },
      { name: "Caramel Latte", hex: "#B5835A" },
      { name: "Apricot Nude", hex: "#E2B29F" },
      { name: "Burnt Rose", hex: "#A35C66" },
      { name: "Almond Warm", hex: "#C9A788" },
    ],
  },
  winter: {
    undertone: "Cool & Deep",
    description:
      "Karakter warna alami Anda memiliki kontras yang tegas, jernih, dan berkelas. Rona dingin yang intens seperti berry, plum, dan crimson menonjolkan ketajaman fitur wajah Anda.",
    swatches: [
      { name: "Deep Berry", hex: "#904857" },
      { name: "Rich Burgundy", hex: "#622433" },
      { name: "Royal Plum", hex: "#5C3A58" },
      { name: "True Crimson", hex: "#A8283B" },
      { name: "Cool Fuchsia", hex: "#B83B73" },
      { name: "Espresso", hex: "#3B2C31" },
      { name: "Midnight Navy", hex: "#2E3A59" },
      { name: "Icy Silver", hex: "#DCE0E8" },
    ],
  },
};

const CATEGORY_ICONS: Record<string, string> = {
  lipstick: "brush",
  blush: "spa",
  eyeshadow: "visibility",
  foundation: "face_retouching_natural",
};

function formatColorName(value: string) {
  return value
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function getCameraError(error: unknown): string {
  const name = error instanceof DOMException ? error.name : "";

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
  const uploadInputRef = useRef<HTMLInputElement>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [photo, setPhoto] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [processingConsent, setProcessingConsent] = useState(false);
  const [result, setResult] = useState<AnalysisResponse | null>(null);
  const [showVirtualMakeup, setShowVirtualMakeup] = useState(false);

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
      if (!cancelled && video.videoWidth > 0 && video.videoHeight > 0) {
        setCameraReady(true);
        setError("");
      }
    };

    video.srcObject = stream;
    video.addEventListener("loadedmetadata", markCameraReady);
    video.addEventListener("canplay", markCameraReady);

    video
      .play()
      .then(markCameraReady)
      .catch((err: unknown) => {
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

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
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

      const response = await fetch(`${API_URL}/api/v1/analyze/upload`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        const detail = Array.isArray(data.detail)
          ? data.detail.map((item: { msg?: string }) => item.msg).join(", ")
          : data.detail;

        throw new Error(
          detail || data.message || "Analisis foto gagal dilakukan."
        );
      }

      if (!data.analysis || !data.makeup_recommendations?.categories) {
        throw new Error(
          "Respons API belum memiliki data rekomendasi makeup."
        );
      }

      setResult(data as AnalysisResponse);
      setShowVirtualMakeup(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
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
    setShowVirtualMakeup(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  const confidence = result ? result.analysis.confidence_score * 100 : 0;
  const currentStep = result ? 3 : photo ? 2 : 1;

  const seasonKey = result?.analysis.season?.toLowerCase() || "autumn";
  const matchedSeason =
    SEASON_DETAILS[
      Object.keys(SEASON_DETAILS).find((k) => seasonKey.includes(k)) || "autumn"
    ];

  return (
    <div className="ambient-bg text-on-background min-h-screen relative overflow-x-hidden flex flex-col">
      {/* Ambient Atelier Background Glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden -z-10">
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-primary-fixed/50 blur-3xl" />
        <div className="absolute top-1/3 -right-24 w-[28rem] h-[28rem] rounded-full bg-surface-container/70 blur-3xl" />
        <div className="absolute -bottom-24 left-1/3 w-80 h-80 rounded-full bg-secondary-fixed/30 blur-3xl" />
      </div>

      {/* Top Header */}
      <header className="sticky top-0 z-50 w-full bg-surface/85 backdrop-blur-md shadow-sm">
        <div className="max-w-7xl mx-auto px-6 md:px-8 py-4 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-full bg-surface-container-lowest/80 border border-primary-container/40 text-on-surface text-sm font-semibold hover:text-primary hover:border-primary/60 transition-all"
          >
            <span className="material-symbols-outlined text-[20px]">
              arrow_back
            </span>
            <span>Kembali ke Beranda</span>
          </Link>

          <Link
            href="/"
            className="font-serif text-xl sm:text-2xl text-on-surface tracking-tight font-bold"
          >
            colormate.{" "}
            <span className="font-sans text-[11px] text-primary tracking-widest align-middle ml-1 hidden sm:inline">
              BEAUTY STUDIO
            </span>
          </Link>

          <div className="hidden sm:flex items-center gap-2 text-on-surface-variant text-xs font-medium">
            <span className="material-symbols-outlined text-primary text-[18px]">
              verified_user
            </span>
            <span>Private Studio Mode</span>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-6 md:px-8 py-8 md:py-10 space-y-10">
        {/* 3-Step Progress Indicator */}
        <nav aria-label="Progress" className="flex justify-center">
          <div className="glass-card rounded-full px-5 py-3 inline-flex flex-wrap sm:flex-nowrap items-center justify-center gap-3 sm:gap-5">
            {/* Step 1 */}
            <div
              className={`flex items-center gap-2.5 ${
                currentStep === 1
                  ? "bg-surface-container px-3.5 py-1.5 rounded-full border border-primary-container/60"
                  : ""
              }`}
            >
              <span
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold ${
                  currentStep > 1
                    ? "bg-primary-fixed text-on-primary-fixed-variant"
                    : currentStep === 1
                      ? "bg-primary text-on-primary"
                      : "bg-surface-container-highest text-on-surface-variant"
                }`}
              >
                {currentStep > 1 ? (
                  <span className="material-symbols-outlined text-[16px]">
                    check
                  </span>
                ) : (
                  "1"
                )}
              </span>
              <span
                className={`text-xs sm:text-sm font-semibold ${
                  currentStep === 1 ? "text-primary" : "text-on-surface-variant"
                }`}
              >
                (1) Your Photo
              </span>
            </div>

            <div className="hidden sm:block w-8 h-px bg-outline-variant/60" />

            {/* Step 2 */}
            <div
              className={`flex items-center gap-2.5 ${
                currentStep === 2
                  ? "bg-surface-container px-3.5 py-1.5 rounded-full border border-primary-container/60"
                  : currentStep < 2
                    ? "opacity-60"
                    : ""
              }`}
            >
              <span
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold ${
                  currentStep > 2
                    ? "bg-primary-fixed text-on-primary-fixed-variant"
                    : currentStep === 2
                      ? "bg-primary text-on-primary"
                      : "bg-surface-container-highest text-on-surface-variant"
                }`}
              >
                {currentStep > 2 ? (
                  <span className="material-symbols-outlined text-[16px]">
                    check
                  </span>
                ) : (
                  "2"
                )}
              </span>
              <span
                className={`text-xs sm:text-sm font-semibold ${
                  currentStep === 2 ? "text-primary" : "text-on-surface-variant"
                }`}
              >
                (2) AI Analysis &amp; Consent
              </span>
            </div>

            <div className="hidden sm:block w-8 h-px bg-outline-variant/60" />

            {/* Step 3 */}
            <div
              className={`flex items-center gap-2.5 ${
                currentStep === 3
                  ? "bg-surface-container px-3.5 py-1.5 rounded-full border border-primary-container/60"
                  : "opacity-60"
              }`}
            >
              <span
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold ${
                  currentStep === 3
                    ? "bg-primary text-on-primary shadow-sm ring-2 ring-secondary-container"
                    : "bg-surface-container-highest text-on-surface-variant"
                }`}
              >
                3
              </span>
              <span
                className={`text-xs sm:text-sm font-semibold ${
                  currentStep === 3 ? "text-primary" : "text-on-surface-variant"
                }`}
              >
                (3) Your Results
              </span>
            </div>
          </div>
        </nav>

        {/* TAHAP 1 & 2: STUDIO KAMERA & PERSETUJUAN (Tampil jika belum ada hasil analisis) */}
        {!result && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Studio Kamera */}
            <section className="lg:col-span-7 flex flex-col gap-6">
              <div className="glass-card rounded-2xl p-5 md:p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <span className="text-[11px] font-semibold text-primary uppercase tracking-widest">
                      Studio Kamera
                    </span>
                    <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-on-surface mt-0.5">
                      Pemindaian Wajah Digital
                    </h1>
                  </div>
                  <span className="text-xs font-medium text-on-surface-variant bg-surface-container-low px-3 py-1 rounded-full border border-outline-variant/40">
                    4:3 HD Sensor
                  </span>
                </div>

                {/* 4:3 Camera Viewfinder Frame */}
                <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-surface-container-highest shadow-inner flex items-center justify-center">
                  {photo ? (
                    <img
                      src={photo}
                      alt="Preview foto wajah"
                      className="w-full h-full object-contain bg-surface-container-low"
                    />
                  ) : cameraActive ? (
                    <>
                      <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                        className="absolute inset-0 w-full h-full scale-x-[-1] object-cover"
                      />

                      {!cameraReady && (
                        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-on-surface/75 p-6 text-center text-white">
                          <div className="mb-3 h-10 w-10 animate-spin rounded-full border-4 border-white/30 border-t-white" />
                          <p className="font-semibold">
                            Menyiapkan kamera Anda...
                          </p>
                          <p className="mt-1 text-xs text-white/75">
                            Tunggu sebentar sampai preview wajah muncul.
                          </p>
                        </div>
                      )}

                      {cameraReady && (
                        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                          <div className="oval-guide w-[48%] h-[74%] rounded-[50%] border-2 border-dashed border-surface-container-lowest/90 shadow-[0_0_0_9999px_rgba(37,24,28,0.16)] flex items-end justify-center pb-4">
                            <span className="px-3 py-1 rounded-full bg-on-background/60 backdrop-blur-sm text-surface-container-lowest text-xs font-medium">
                              Posisikan wajah di dalam oval
                            </span>
                          </div>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="px-6 py-12 text-center max-w-sm">
                      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-surface-container text-primary shadow-sm border border-primary-container/40">
                        <span className="material-symbols-outlined text-4xl">
                          photo_camera
                        </span>
                      </div>
                      <h2 className="font-serif text-xl font-semibold text-on-surface mt-5">
                        Siap untuk Analisis Warna?
                      </h2>
                      <p className="mt-2 text-sm text-on-surface-variant leading-relaxed">
                        Klik tombol <strong>Buka Kamera</strong> di bawah untuk
                        memindai wajah secara langsung, atau unggah foto wajah
                        terbaik Anda.
                      </p>
                    </div>
                  )}

                  {/* LIVE SENSOR Badge */}
                  <div className="absolute top-4 left-4 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface-container-lowest/90 backdrop-blur-md border border-surface-container-lowest shadow-sm">
                    <span
                      className={`w-2.5 h-2.5 rounded-full ${
                        cameraActive && cameraReady
                          ? "bg-emerald-500 animate-pulse"
                          : photo
                            ? "bg-primary"
                            : "bg-outline"
                      }`}
                    />
                    <span className="text-[11px] font-semibold text-on-surface tracking-wider uppercase">
                      {cameraActive
                        ? "LIVE SENSOR"
                        : photo
                          ? "FOTO SIAP"
                          : "STANDBY"}
                    </span>
                  </div>
                </div>

                {/* Error Alert */}
                {error && (
                  <div
                    role="alert"
                    className="mt-4 rounded-xl border border-error/40 bg-error-container/70 p-4 text-sm text-on-error-container flex items-start gap-2.5"
                  >
                    <span className="material-symbols-outlined text-[20px] shrink-0 mt-0.5">
                      error
                    </span>
                    <div>
                      <strong className="block font-semibold">
                        Terjadi Kendala
                      </strong>
                      <span>{error}</span>
                    </div>
                  </div>
                )}

                {/* Camera Control Buttons */}
                <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {!photo && !cameraActive && (
                    <button
                      type="button"
                      onClick={startCamera}
                      disabled={loading || analyzing}
                      className="min-h-[48px] px-5 py-3 rounded-full bg-primary text-on-primary text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-sm hover:bg-on-primary-fixed-variant transition-all disabled:opacity-50"
                    >
                      <span className="material-symbols-outlined text-[20px]">
                        videocam
                      </span>
                      <span>
                        {loading ? "Membuka Kamera..." : "Buka Kamera"}
                      </span>
                    </button>
                  )}

                  {!photo && cameraActive && (
                    <>
                      <button
                        type="button"
                        onClick={capturePhoto}
                        disabled={!cameraReady || loading}
                        className="min-h-[48px] px-5 py-3 rounded-full bg-primary text-on-primary text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-sm hover:bg-on-primary-fixed-variant transition-all disabled:opacity-50"
                      >
                        <span className="material-symbols-outlined text-[20px]">
                          photo_camera
                        </span>
                        <span>
                          {cameraReady
                            ? "Ambil Foto (Capture)"
                            : "Menyiapkan..."}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={stopCamera}
                        className="min-h-[48px] px-5 py-3 rounded-full bg-surface-container-low border border-outline-variant text-on-surface text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-surface-container transition-all"
                      >
                        <span className="material-symbols-outlined text-[20px]">
                          videocam_off
                        </span>
                        <span>Matikan Kamera</span>
                      </button>
                    </>
                  )}

                  {photo && (
                    <button
                      type="button"
                      onClick={resetPhoto}
                      disabled={analyzing}
                      className="min-h-[48px] px-5 py-3 rounded-full bg-surface-container-low border border-outline-variant text-on-surface text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-surface-container transition-all disabled:opacity-50"
                    >
                      <span className="material-symbols-outlined text-[20px]">
                        refresh
                      </span>
                      <span>Foto Ulang (Retake)</span>
                    </button>
                  )}

                  <label
                    className={`min-h-[48px] px-5 py-3 rounded-full bg-surface-container-lowest border border-primary-container/60 text-on-surface text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer hover:bg-surface-container-low transition-all ${
                      analyzing || loading
                        ? "pointer-events-none opacity-50"
                        : ""
                    }`}
                  >
                    <span className="material-symbols-outlined text-primary text-[20px]">
                      upload_file
                    </span>
                    <span className="truncate">
                      Upload Foto (JPG/PNG/WebP maks 5MB)
                    </span>
                    <input
                      ref={uploadInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      disabled={analyzing || loading}
                      className="hidden"
                      onChange={handleUpload}
                    />
                  </label>
                </div>
              </div>
            </section>

            {/* Right Column: Panel Persetujuan & Tips */}
            <aside className="lg:col-span-5 flex flex-col gap-6">
              {/* Card 1: Before You Scan */}
              <div className="glass-card rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-secondary-container/70 text-on-secondary-container flex items-center justify-center">
                    <span className="material-symbols-outlined text-[22px]">
                      light_mode
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-secondary uppercase tracking-wider">
                      Panduan Singkat
                    </span>
                    <h2 className="font-serif text-xl font-semibold text-on-surface">
                      Before You Scan
                    </h2>
                  </div>
                </div>

                <ul className="space-y-4">
                  <li className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-primary-fixed text-on-primary-fixed-variant flex items-center justify-center shrink-0 mt-0.5">
                      <span className="material-symbols-outlined text-[15px]">
                        wb_sunny
                      </span>
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-on-surface">
                        Pencahayaan Cukup
                      </p>
                      <p className="text-xs text-on-surface-variant leading-relaxed mt-0.5">
                        Pastikan wajah menghadap cahaya alami atau lampu studio
                        yang merata tanpa bayangan keras.
                      </p>
                    </div>
                  </li>

                  <li className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-primary-fixed text-on-primary-fixed-variant flex items-center justify-center shrink-0 mt-0.5">
                      <span className="material-symbols-outlined text-[15px]">
                        face_retouching_off
                      </span>
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-on-surface">
                        Posisi Wajah di Dalam Oval, Tanpa Filter
                      </p>
                      <p className="text-xs text-on-surface-variant leading-relaxed mt-0.5">
                        Lepaskan kacamata, hindari filter kecantikan, dan
                        posisikan wajah tepat di tengah panduan oval.
                      </p>
                    </div>
                  </li>
                </ul>
              </div>

              {/* Card 2: Step 02: Persetujuan Analisis AI */}
              <div className="glass-card rounded-2xl p-6">
                <div className="mb-4">
                  <span className="text-[11px] font-semibold text-primary uppercase tracking-wider">
                    Privasi &amp; Ketentuan
                  </span>
                  <h2 className="font-serif text-xl font-semibold text-on-surface mt-0.5">
                    Step 02: Persetujuan Analisis AI
                  </h2>
                </div>

                <label
                  htmlFor="ai-consent-checkbox"
                  className="flex items-start gap-3.5 p-4 rounded-xl bg-surface-container-low/80 border border-primary-container/40 cursor-pointer hover:bg-surface-container/60 transition-colors"
                >
                  <input
                    id="ai-consent-checkbox"
                    type="checkbox"
                    checked={processingConsent}
                    onChange={(e) => setProcessingConsent(e.target.checked)}
                    disabled={analyzing || !photo}
                    className="mt-1 w-5 h-5 rounded border-2 border-primary text-primary accent-[#904857] cursor-pointer shrink-0"
                  />
                  <span className="text-xs sm:text-sm text-on-surface leading-relaxed">
                    Saya menyetujui foto ini diproses oleh sistem AI ColorMate
                    untuk analisis personal color dan memahami hasilnya bersifat
                    eksperimental.
                  </span>
                </label>

                {!photo && (
                  <p className="mt-2.5 text-xs text-on-surface-variant">
                    * Ambil atau upload foto wajah terlebih dahulu untuk
                    mengaktifkan persetujuan.
                  </p>
                )}

                <div className="mt-6">
                  <button
                    type="button"
                    onClick={analyzePhoto}
                    disabled={!photo || !processingConsent || analyzing}
                    className="w-full min-h-[56px] px-6 py-4 rounded-full bg-primary text-on-primary text-sm font-semibold tracking-wide inline-flex items-center justify-center gap-2 shadow-md hover:bg-on-primary-fixed-variant transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <span>
                      {analyzing
                        ? "Menganalisis warna kulit..."
                        : "Mulai Analisis Warna →"}
                    </span>
                  </button>
                </div>

                {analyzing && (
                  <div className="mt-4 flex items-center justify-center gap-3 py-3 px-4 rounded-full bg-surface-container text-primary text-xs font-semibold">
                    <span className="w-4 h-4 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                    <span>Sedang memproses karakteristik warna wajah Anda...</span>
                  </div>
                )}
              </div>
            </aside>
          </div>
        )}

        {/* TAHAP 3: HASIL ANALISIS & VIRTUAL MAKEUP STUDIO */}
        {result && photo && (
          <div className="space-y-12 md:space-y-16 pb-12">
            {/* 1. Kartu Ringkasan Personal Color */}
            <section className="glass-card rounded-2xl p-6 md:p-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-12 items-center">
                {/* Kiri: Foto Wajah Pengguna & Identitas Musim Warna */}
                <div className="lg:col-span-7 flex flex-col sm:flex-row items-center sm:items-start gap-6 md:gap-8 text-center sm:text-left">
                  <div className="relative shrink-0">
                    <div className="w-40 h-40 md:w-48 md:h-48 rounded-full p-1.5 bg-gradient-to-tr from-primary-container via-secondary-container to-primary shadow-lg">
                      <div className="w-full h-full rounded-full overflow-hidden bg-surface-container-lowest">
                        <img
                          src={photo}
                          alt="Foto wajah pengguna yang dianalisis"
                          className="w-full h-full object-cover object-center"
                        />
                      </div>
                    </div>
                    <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-surface-container-lowest border border-primary-container/40 text-primary text-[11px] font-semibold shadow-sm whitespace-nowrap">
                      Verified Scan
                    </span>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-1">
                      <p className="text-xs font-semibold text-primary uppercase tracking-widest">
                        Personal Color Result
                      </p>
                      <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-on-surface">
                        {formatColorName(result.analysis.predicted_class)}
                      </h1>
                    </div>

                    <div className="flex flex-wrap justify-center sm:justify-start gap-2.5">
                      <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-surface-container text-on-primary-container border border-primary-container/40 text-xs font-semibold">
                        <span className="material-symbols-outlined text-[16px] text-primary">
                          palette
                        </span>
                        Undertone: {matchedSeason.undertone}
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-secondary-fixed/50 text-on-secondary-fixed-variant border border-secondary-container text-xs font-semibold">
                        <span className="material-symbols-outlined text-[16px] text-secondary">
                          eco
                        </span>
                        Season: {formatColorName(result.analysis.season)}
                      </span>
                    </div>

                    <p className="text-sm sm:text-base text-on-surface-variant leading-relaxed">
                      {matchedSeason.description}
                    </p>
                  </div>
                </div>

                {/* Kanan: AI Confidence Score & Detail Teknis */}
                <div className="lg:col-span-5 glass-floating rounded-2xl p-6 space-y-5 border border-outline-variant/40">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-on-surface-variant flex items-center gap-2">
                        <span className="material-symbols-outlined text-[20px] text-primary">
                          auto_awesome
                        </span>
                        AI Confidence Score
                      </span>
                      <span className="font-serif text-2xl font-bold text-primary">
                        {confidence.toFixed(1)}% Match
                      </span>
                    </div>

                    <div className="w-full h-3 rounded-full bg-surface-container-highest overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-primary-container via-primary to-secondary-container transition-all duration-700"
                        style={{
                          width: `${Math.min(100, Math.max(0, confidence))}%`,
                        }}
                      />
                    </div>

                    <p className="text-xs text-on-surface-variant leading-relaxed">
                      {confidence < 50
                        ? "Confidence prediksi masih rendah. Gunakan hasil ini sebagai inspirasi awal."
                        : result.message}
                    </p>
                  </div>

                  <div className="h-px bg-outline-variant/50" />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-xl bg-surface-container-low">
                      <p className="text-[11px] font-semibold text-on-surface-variant uppercase">
                        Nama Model
                      </p>
                      <p className="text-sm font-semibold text-on-surface mt-0.5 truncate">
                        {result.analysis.model}
                      </p>
                    </div>

                    <div className="p-3.5 rounded-xl bg-surface-container-low">
                      <p className="text-[11px] font-semibold text-on-surface-variant uppercase">
                        Epoch
                      </p>
                      <p className="text-sm font-semibold text-on-surface mt-0.5">
                        Epoch {result.analysis.checkpoint_epoch}
                      </p>
                    </div>

                    <div className="sm:col-span-2 p-3.5 rounded-xl bg-surface-container-low flex items-center justify-between gap-3">
                      <div>
                        <p className="text-[11px] font-semibold text-on-surface-variant uppercase">
                          Status Penyimpanan Foto
                        </p>
                        <p className="text-sm font-semibold text-on-surface mt-0.5">
                          {result.storage_status} (Privasi Terjaga)
                        </p>
                      </div>
                      <span className="material-symbols-outlined text-[24px] text-primary">
                        verified_user
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* 2. Palet Warna Rekomendasi (Color Swatches) */}
            <section className="space-y-6">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div className="space-y-1.5">
                  <h2 className="font-serif text-3xl font-medium text-on-surface">
                    Palet Warna Rekomendasi
                  </h2>
                  <p className="text-sm sm:text-base text-on-surface-variant">
                    Delapan rona kurasi terbaik untuk menonjolkan karakter{" "}
                    {formatColorName(result.analysis.predicted_class)} Anda.
                  </p>
                </div>
                <span className="text-xs font-semibold text-primary bg-surface-container px-4 py-1.5 rounded-full self-start md:self-auto">
                  8 Curated Swatches
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
                {matchedSeason.swatches.map((swatch) => (
                  <div
                    key={swatch.name}
                    className="glass-card rounded-xl p-4 flex flex-col items-center text-center gap-3 hover:-translate-y-1 transition-transform duration-200"
                  >
                    <div
                      className="w-16 h-16 rounded-full shadow-md ring-2 ring-surface-container-lowest"
                      style={{ backgroundColor: swatch.hex }}
                    />
                    <div>
                      <p className="text-sm font-semibold text-on-surface leading-tight">
                        {swatch.name}
                      </p>
                      <p className="text-xs text-on-surface-variant mt-1">
                        {swatch.hex}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 3. Rekomendasi Produk & Shade Makeup */}
            <section className="space-y-8">
              <div className="space-y-1.5">
                <h2 className="font-serif text-3xl font-medium text-on-surface">
                  Rekomendasi Produk &amp; Shade Makeup
                </h2>
                <p className="text-sm sm:text-base text-on-surface-variant">
                  Pilihan warna dan pigmen yang dikalibrasi khusus berdasarkan
                  hasil analisis AI Anda.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {result.makeup_recommendations.categories.map((cat) => {
                  const iconName =
                    CATEGORY_ICONS[cat.category.toLowerCase()] || "auto_awesome";
                  return (
                    <div
                      key={cat.category}
                      className="glass-card rounded-xl p-6 space-y-4"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="font-serif text-xl font-semibold text-on-surface">
                          {formatColorName(cat.category)}
                        </h3>
                        <span className="material-symbols-outlined text-primary">
                          {iconName}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {cat.shades.map((shadeName) => (
                          <span
                            key={shadeName}
                            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface-container-low border border-outline-variant/50 text-xs font-medium text-on-surface"
                          >
                            <span
                              className="w-3.5 h-3.5 rounded-full shrink-0 border border-black/15"
                              style={{
                                backgroundColor: getShadeColor(shadeName),
                              }}
                            />
                            {shadeName}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={() => setShowVirtualMakeup((prev) => !prev)}
                  className="inline-flex items-center justify-center gap-2.5 min-h-[56px] px-8 py-3.5 rounded-full bg-primary text-on-primary text-sm font-semibold tracking-wide shadow-md hover:bg-on-primary-fixed-variant active:scale-[0.98] transition-all"
                >
                  <span className="material-symbols-outlined text-[20px]">
                    auto_fix_high
                  </span>
                  <span>
                    {showVirtualMakeup
                      ? "Sembunyikan Studio Virtual Try-On"
                      : "Coba Makeup Live (Virtual Try-On)"}
                  </span>
                </button>
              </div>
            </section>

            {/* 4. Panel Virtual Makeup Try-On (Live Studio) */}
            {showVirtualMakeup && (
              <VirtualMakeupTryOn
                beforeImage={photo}
                personalColor={result.makeup_recommendations.personal_color}
                recommendations={result.makeup_recommendations.categories}
                onClose={() => setShowVirtualMakeup(false)}
              />
            )}

            {/* Disclaimer Eksperimental & Tombol Analisis Ulang */}
            <section className="max-w-3xl mx-auto space-y-6 text-center">
              <div className="glass-card rounded-xl p-5 md:p-6 flex flex-col sm:flex-row items-center sm:items-start gap-4 text-left border border-outline-variant/50">
                <span className="material-symbols-outlined text-primary text-[24px] shrink-0 mt-0.5">
                  info
                </span>
                <div className="text-xs sm:text-sm text-on-surface-variant space-y-1.5 leading-relaxed">
                  <p>
                    <strong className="text-on-surface font-semibold">
                      Catatan Eksperimental:
                    </strong>{" "}
                    {result.makeup_recommendations.disclaimer}
                  </p>
                  <p>{result.disclaimer}</p>
                </div>
              </div>

              <div>
                <button
                  type="button"
                  onClick={resetPhoto}
                  className="inline-flex items-center justify-center gap-2 min-h-[56px] px-8 py-3.5 rounded-full bg-surface-container-lowest border border-primary-container text-on-surface text-sm font-semibold shadow-sm hover:bg-surface-container-low active:scale-[0.98] transition-all"
                >
                  <span className="material-symbols-outlined text-[20px] text-primary">
                    refresh
                  </span>
                  <span>Analisis Foto Lain</span>
                </button>
              </div>
            </section>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="w-full bg-surface-container-low border-t border-outline-variant/30 mt-auto">
        <div className="w-full max-w-7xl mx-auto px-8 py-10 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex flex-col items-center md:items-start gap-1">
            <span className="font-serif text-xl font-bold text-on-surface">
              colormate. BEAUTY STUDIO
            </span>
            <p className="text-xs text-on-surface-variant">
              © 2026 ColorMate Atelier. AI Personal Color &amp; Virtual Makeup
              Studio.
            </p>
          </div>
          <div className="flex items-center gap-6">
            <Link
              href="/#about"
              className="text-on-surface-variant text-xs font-medium hover:text-primary transition-colors"
            >
              About
            </Link>
            <Link
              href="/#color-seasons"
              className="text-on-surface-variant text-xs font-medium hover:text-primary transition-colors"
            >
              Color Seasons
            </Link>
            <Link
              href="/#how-it-works"
              className="text-on-surface-variant text-xs font-medium hover:text-primary transition-colors"
            >
              How It Works
            </Link>
          </div>
        </div>
      </footer>
      <ColorMateChat
        season={
          result ? formatColorName(result.analysis.predicted_class) : undefined
        }
        undertone={result ? matchedSeason.undertone : undefined}
        confidence={result ? Number(confidence.toFixed(1)) : undefined}
        palette={
          result ? matchedSeason.swatches.map((s) => s.name) : undefined
        }
      />
    </div>
  );
}