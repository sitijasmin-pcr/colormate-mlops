"use client";

import { useEffect, useRef, useState } from "react";
import { FaceLandmarker, FilesetResolver } from "@mediapipe/tasks-vision";

type MakeupCategory = {
  category: string;
  shades: string[];
};

type ShadeOption = {
  name: string;
  color: string;
};

type Props = {
  beforeImage: string;
  personalColor: string;
  recommendations: MakeupCategory[];
  onClose?: () => void;
};

export function getShadeColor(shadeName: string): string {
  const name = shadeName.toLowerCase();

  if (name.includes("burgundy") || name.includes("wine")) return "#713047";
  if (name.includes("plum")) return "#713B67";
  if (name.includes("berry")) return "#963B60";
  if (name.includes("fuchsia")) return "#C02D78";
  if (name.includes("red")) return "#B83A3A";
  if (name.includes("brick") || name.includes("terracotta")) return "#A94F3D";
  if (name.includes("coral") || name.includes("salmon")) return "#E87963";
  if (name.includes("peach") || name.includes("apricot")) return "#E99A83";
  if (name.includes("mauve")) return "#A65D83";
  if (name.includes("rose") || name.includes("pink")) return "#C65B75";
  if (name.includes("brown") || name.includes("chocolate")) return "#8B5144";
  if (name.includes("bronze") || name.includes("copper")) return "#B47742";
  if (name.includes("gold") || name.includes("champagne")) return "#C9A45C";
  if (name.includes("olive")) return "#777442";
  if (name.includes("silver") || name.includes("grey")) return "#9297A3";
  if (name.includes("lavender")) return "#B7A2D0";
  if (name.includes("navy") || name.includes("turquoise")) return "#397A91";
  if (name.includes("taupe")) return "#927F75";
  if (name.includes("nude") || name.includes("beige")) return "#B97865";

  return "#A87970";
}

const LIPS = [
  61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 409, 270, 269, 267, 0, 37,
  39, 40, 185,
];

const LEFT_EYE = [263, 466, 388, 387, 386, 385, 384, 398, 362];
const RIGHT_EYE = [33, 246, 161, 160, 159, 158, 157, 173, 133];

export default function VirtualMakeupTryOn({
  beforeImage,
  personalColor,
  recommendations,
  onClose,
}: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const landmarkerRef = useRef<FaceLandmarker | null>(null);

  const [category, setCategory] = useState("Lipstick");
  const [selectedMakeup, setSelectedMakeup] = useState<
    Record<string, ShadeOption>
  >({});
  const [status, setStatus] = useState("Menyiapkan kamera dan AI...");
  const [ready, setReady] = useState(false);
  const [afterImage, setAfterImage] = useState<string | null>(null);
  const [afterShadeLabel, setAfterShadeLabel] = useState<string>("");

  const activeShades: ShadeOption[] =
    recommendations
      .find((item) => item.category.toLowerCase() === category.toLowerCase())
      ?.shades.map((name) => ({
        name,
        color: getShadeColor(name),
      })) ?? [];

  const shade =
    selectedMakeup[category.toLowerCase()] ??
    activeShades[0] ?? { name: "Default Shade", color: "#C65B75" };

  const makeupRef = useRef<Record<string, string>>({});

  // Otomatis set shade awal untuk kategori aktif jika belum dipilih
  useEffect(() => {
    if (activeShades.length > 0 && !selectedMakeup[category.toLowerCase()]) {
      setSelectedMakeup((prev) => ({
        ...prev,
        [category.toLowerCase()]: activeShades[0],
      }));
    }
  }, [category, activeShades, selectedMakeup]);

  useEffect(() => {
    const colors: Record<string, string> = {};
    for (const item of recommendations) {
      const selected = selectedMakeup[item.category.toLowerCase()];
      if (selected) {
        colors[item.category.toLowerCase()] = selected.color;
      }
    }
    makeupRef.current = colors;
  }, [selectedMakeup, recommendations]);

  useEffect(() => {
    let cancelled = false;
    let animationId = 0;

    const traceSmoothPolygon = (
      ctx: CanvasRenderingContext2D,
      points: { x: number; y: number }[],
      indices: number[]
    ) => {
      const coords = indices
        .map((index) => points[index])
        .filter((point): point is { x: number; y: number } => Boolean(point))
        .map((point) => ({
          x: point.x * ctx.canvas.width,
          y: point.y * ctx.canvas.height,
        }));

      if (coords.length < 3) return false;

      ctx.beginPath();
      const first = coords[0];
      const last = coords[coords.length - 1];

      ctx.moveTo((first.x + last.x) / 2, (first.y + last.y) / 2);

      for (let i = 0; i < coords.length; i++) {
        const current = coords[i];
        const next = coords[(i + 1) % coords.length];
        ctx.quadraticCurveTo(
          current.x,
          current.y,
          (current.x + next.x) / 2,
          (current.y + next.y) / 2
        );
      }

      ctx.closePath();
      return true;
    };

    const drawLipstick = (
      ctx: CanvasRenderingContext2D,
      points: { x: number; y: number }[],
      color: string
    ) => {
      const innerLips = [
        78, 95, 88, 178, 87, 14, 317, 402, 318, 324, 308, 415, 310, 311, 312,
        13, 82, 81, 80, 191,
      ];

      ctx.save();
      if (traceSmoothPolygon(ctx, points, LIPS)) {
        ctx.globalAlpha = 0.58;
        ctx.fillStyle = color;
        ctx.fill();
      }
      if (traceSmoothPolygon(ctx, points, innerLips)) {
        ctx.globalCompositeOperation = "destination-out";
        ctx.globalAlpha = 1;
        ctx.fillStyle = "#000000";
        ctx.fill();
      }
      ctx.restore();
    };

    const drawEyeshadow = (
      ctx: CanvasRenderingContext2D,
      points: { x: number; y: number }[],
      indices: number[],
      color: string
    ) => {
      const width = ctx.canvas.width;
      const height = ctx.canvas.height;

      const eyelidPoints = indices
        .map((index) => points[index])
        .filter((point): point is { x: number; y: number } => Boolean(point))
        .map((point) => ({
          x: point.x * width,
          y: point.y * height,
        }));

      if (eyelidPoints.length < 5) return;

      const first = eyelidPoints[0];
      const last = eyelidPoints[eyelidPoints.length - 1];
      const eyeWidth = Math.hypot(last.x - first.x, last.y - first.y);

      const bandWidth = Math.max(
        height * 0.012,
        Math.min(eyeWidth * 0.16, height * 0.035)
      );

      const upperPoints = eyelidPoints.map((point, index) => {
        const previous = eyelidPoints[Math.max(0, index - 1)];
        const next =
          eyelidPoints[Math.min(eyelidPoints.length - 1, index + 1)];

        const tangentX = next.x - previous.x;
        const tangentY = next.y - previous.y;
        const length = Math.hypot(tangentX, tangentY) || 1;

        let normalX = tangentY / length;
        let normalY = -tangentX / length;

        if (normalY > 0) {
          normalX *= -1;
          normalY *= -1;
        }

        return {
          x: point.x + normalX * bandWidth,
          y: point.y + normalY * bandWidth,
        };
      });

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(eyelidPoints[0].x, eyelidPoints[0].y);

      for (let i = 1; i < eyelidPoints.length; i++) {
        const previous = eyelidPoints[i - 1];
        const current = eyelidPoints[i];
        ctx.quadraticCurveTo(
          previous.x,
          previous.y,
          (previous.x + current.x) / 2,
          (previous.y + current.y) / 2
        );
      }

      const lastPoint = eyelidPoints[eyelidPoints.length - 1];
      ctx.lineTo(lastPoint.x, lastPoint.y);

      for (let i = upperPoints.length - 1; i >= 0; i--) {
        ctx.lineTo(upperPoints[i].x, upperPoints[i].y);
      }

      ctx.closePath();

      const centerX =
        eyelidPoints.reduce((sum, point) => sum + point.x, 0) /
        eyelidPoints.length;
      const centerY =
        eyelidPoints.reduce((sum, point) => sum + point.y, 0) /
        eyelidPoints.length;

      const gradient = ctx.createLinearGradient(
        centerX,
        centerY - bandWidth,
        centerX,
        centerY
      );
      gradient.addColorStop(0, `${color}22`); gradient.addColorStop(0.55, `${color}55`);
      gradient.addColorStop(1, `${color}88`);  ctx.filter = "blur(3px)"; ctx.globalAlpha = 0.72; ctx.fillStyle = gradient; ctx.fill(); ctx.restore(); };  const drawBlush = ( ctx: CanvasRenderingContext2D, points: { x: number; y: number }[], color: string ) => { const width = ctx.canvas.width; const height = ctx.canvas.height;  ctx.save(); ctx.filter = "blur(14px)"; ctx.globalAlpha = 0.38;  for (const center of [50, 280]) { const point = points[center]; if (!point) continue;  const x = point.x * width; const y = point.y * height;  const gradient = ctx.createRadialGradient( x, y, 1, x, y, width * 0.075 ); gradient.addColorStop(0, `${color}99`);
        gradient.addColorStop(0.55, `${color}44`); gradient.addColorStop(1, `${color}00`);

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.ellipse(x, y, width * 0.065, height * 0.045, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const start = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            facingMode: { ideal: "user" },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
        });

        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = stream;
        const video = videoRef.current;
        if (!video) throw new Error("Elemen video tidak ditemukan.");

        video.srcObject = stream;
        await video.play();

        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/wasm"
        );

        const landmarker = await FaceLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: "/models/face_landmarker.task",
            delegate: "CPU",
          },
          runningMode: "VIDEO",
          numFaces: 1,
        });

        if (cancelled) {
          landmarker.close();
          return;
        }

        landmarkerRef.current = landmarker;
        setReady(true);
        setStatus("Arahkan wajah ke kamera untuk mencoba makeup secara live.");

        const render = () => {
          if (cancelled) return;

          const canvas = canvasRef.current;
          const currentVideo = videoRef.current;
          const detector = landmarkerRef.current;

          if (
            canvas &&
            currentVideo &&
            detector &&
            currentVideo.readyState >= 2
          ) {
            const width = currentVideo.videoWidth;
            const height = currentVideo.videoHeight;

            if (canvas.width !== width || canvas.height !== height) {
              canvas.width = width;
              canvas.height = height;
            }

            const ctx = canvas.getContext("2d");
            if (ctx) {
              ctx.clearRect(0, 0, width, height);
              const result = detector.detectForVideo(
                currentVideo,
                performance.now()
              );
              const points = result.faceLandmarks?.[0];

              if (points) {
                const colors = makeupRef.current;
                if (colors.lipstick) {
                  drawLipstick(ctx, points, colors.lipstick);
                }
                if (colors.blush) {
                  drawBlush(ctx, points, colors.blush);
                }
                if (colors.eyeshadow) {
                  drawEyeshadow(ctx, points, LEFT_EYE, colors.eyeshadow);
                  drawEyeshadow(ctx, points, RIGHT_EYE, colors.eyeshadow);
                }
              } else {
                setStatus(
                  "Wajah belum terdeteksi. Posisikan wajah di tengah kamera."
                );
              }
            }
          }

          animationId = requestAnimationFrame(render);
        };

        render();
      } catch (error) {
        console.error("Virtual try-on error:", error);
        setStatus(
          error instanceof Error
            ? `Tidak dapat memulai virtual try-on: ${error.message}`
            : "Tidak dapat memulai kamera atau model AI."
        );
      }
    };

    start();

    return () => {
      cancelled = true;
      cancelAnimationFrame(animationId);
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      landmarkerRef.current?.close();
      landmarkerRef.current = null;
    };
  }, []);

  const captureAfter = () => {
    const video = videoRef.current;
    const overlay = canvasRef.current;
    if (!video || !overlay || !video.videoWidth) return;

    const output = document.createElement("canvas");
    output.width = video.videoWidth;
    output.height = video.videoHeight;
    const ctx = output.getContext("2d");
    if (!ctx) return;

    ctx.translate(output.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, output.width, output.height);
    ctx.drawImage(overlay, 0, 0, output.width, output.height);

    setAfterImage(output.toDataURL("image/jpeg", 0.92));
    setAfterShadeLabel(`${category}:${shade.name}`);
  };

  const formattedPersonalColor = personalColor
    .replaceAll("_", " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

  return (
    <section
      id="live-studio"
      className="glass-card rounded-2xl p-6 md:p-10 space-y-10 text-left"
    >
      {/* Header Studio */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-primary uppercase tracking-widest">
            Interactive Mirror • {formattedPersonalColor}
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-medium text-on-surface">
            Virtual Makeup Try-On (Live Studio)
          </h2>
        </div>

        <div className="flex items-center gap-3 self-start md:self-auto">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-surface-container-lowest border border-primary-container/50 text-xs font-medium text-primary">
            <span className="w-2.5 h-2.5 rounded-full bg-primary animate-pulse" />
            {ready ? "Kamera Aktif" : "Menyiapkan Kamera"}
          </span>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 rounded-full bg-surface-container-low border border-outline-variant/60 text-xs font-semibold text-on-surface hover:bg-surface-container transition-colors"
            >
              Tutup Studio
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Kiri: Tampilan Video Kamera Langsung + Canvas Landmark */}
        <div className="lg:col-span-6">
          <div className="relative rounded-2xl overflow-hidden bg-black aspect-[3/4] max-w-md mx-auto shadow-lg border border-outline-variant/40">
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className="absolute inset-0 h-full w-full scale-x-[-1] object-cover"
            />
            <canvas
              ref={canvasRef}
              className="pointer-events-none absolute inset-0 h-full w-full scale-x-[-1] object-cover"
            />

            {/* Badge LIVE STUDIO */}
            <div className="absolute top-4 left-4 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface/90 backdrop-blur-md text-on-surface text-[11px] font-semibold tracking-wider shadow-sm">
              <span className="w-2 h-2 rounded-full bg-error animate-pulse" />
              LIVE STUDIO
            </div>

            {/* Active Shade Pill on Camera */}
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between px-4 py-2.5 rounded-full bg-surface/90 backdrop-blur-md shadow-sm">
              <span className="text-xs font-medium text-on-surface truncate">
                {category}: {shade.name}
              </span>
              <span
                className="w-4 h-4 rounded-full ring-2 ring-surface-container-lowest shrink-0"
                style={{ backgroundColor: shade.color }}
              />
            </div>
          </div>
          <p className="mt-3 text-center text-xs text-on-surface-variant">
            {status}
          </p>
        </div>

        {/* Kanan: Tab Pemilih Kategori & Shade */}
        <div className="lg:col-span-6 space-y-8">
          <div className="space-y-4">
            <p className="text-sm font-semibold text-on-surface-variant">
              Pilih Kategori Riasan
            </p>
            <div
              className="inline-flex flex-wrap p-1.5 rounded-full bg-surface-container-low border border-outline-variant/50 gap-1"
              role="tablist"
            >
              {["Lipstick", "Blush", "Eyeshadow"].map((item) => {
                const isActive = category === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setCategory(item)}
                    className={`min-h-[44px] px-5 py-2 rounded-full text-sm font-semibold transition-all duration-200 ${
                      isActive
                        ? "bg-primary text-on-primary shadow-sm"
                        : "text-on-surface-variant hover:text-primary"
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold text-on-surface-variant">
                Pilih Shade Warna
              </p>
              <span className="font-serif text-lg italic text-primary">
                {shade.name}
              </span>
            </div>

            <div className="flex flex-wrap gap-3">
              {activeShades.map((item) => {
                const isActive = shade.name === item.name;
                return (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() =>
                      setSelectedMakeup((current) => ({
                        ...current,
                        [category.toLowerCase()]: item,
                      }))
                    }
                    className={`inline-flex items-center gap-2.5 px-4 py-2.5 rounded-full border transition-all duration-200 ${
                      isActive
                        ? "bg-surface-container border-primary text-primary font-semibold shadow-sm scale-[1.02]"
                        : "bg-surface-container-lowest border-outline-variant/60 text-on-surface hover:bg-surface-container-low"
                    }`}
                  >
                    <span
                      className="w-5 h-5 rounded-full border border-black/15 shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-xs">{item.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/40 space-y-1">
            <p className="text-sm font-semibold text-on-surface">
              Tips Aplikasi {formattedPersonalColor}
            </p>
            <p className="text-sm text-on-surface-variant leading-relaxed">
              Kombinasikan shade lipstick, blush, dan eyeshadow secara bersamaan
              dengan berpindah tab di atas untuk melihat harmoni keseluruhan
              riasan pada wajah Anda.
            </p>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={captureAfter}
              disabled={!ready}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 min-h-[56px] px-8 py-3.5 rounded-full bg-primary text-on-primary text-sm font-semibold tracking-wide shadow-md hover:bg-on-primary-fixed-variant active:scale-[0.98] transition-all disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-[20px]">
                photo_camera
              </span>
              <span>Ambil Foto After Makeup</span>
            </button>
          </div>
        </div>
      </div>

      {/* Perbandingan Before vs After */}
      {afterImage && (
        <div className="pt-8 border-t border-outline-variant/50 space-y-6">
          <div className="text-center space-y-1">
            <h3 className="font-serif text-2xl font-semibold text-on-surface">
              Perbandingan Before vs After
            </h3>
            <p className="text-sm text-on-surface-variant">
              Lihat perbedaan rona wajah alami Anda dengan simulasi riasan{" "}
              {formattedPersonalColor}.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-3xl mx-auto">
            {/* Before */}
            <div className="glass-floating rounded-xl p-4 space-y-3">
              <div className="relative rounded-lg overflow-hidden aspect-[3/4] bg-surface-container-highest">
                <img
                  src={beforeImage}
                  alt="Foto sebelum makeup"
                  className="w-full h-full object-cover object-center"
                />
              </div>
              <div className="flex items-center justify-between px-1">
                <span className="text-sm font-semibold text-on-surface">
                  Before (Natural)
                </span>
                <span className="text-xs text-on-surface-variant">
                  Bare Skin
                </span>
              </div>
            </div>

            {/* After */}
            <div className="glass-floating rounded-xl p-4 space-y-3 ring-1 ring-primary-container/60">
              <div className="relative rounded-lg overflow-hidden aspect-[3/4] bg-surface-container-highest">
                <img
                  src={afterImage}
                  alt="Foto sesudah virtual makeup"
                  className="w-full h-full object-cover object-center"
                />
              </div>
              <div className="flex items-center justify-between px-1">
                <span className="text-sm font-semibold text-primary">
                  After (Virtual Makeup)
                </span>
                <span className="text-xs font-medium text-primary">
                  {afterShadeLabel}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      <p className="text-xs leading-relaxed text-on-surface-variant text-center max-w-2xl mx-auto">
        Preview makeup adalah simulasi warna berbasis landmark wajah, bukan
        hasil kosmetik atau pengukuran warna kulit yang akurat. Foto hanya
        diproses di browser dan tidak dikirim ke server melalui fitur ini.
      </p>
    </section>
  );
}