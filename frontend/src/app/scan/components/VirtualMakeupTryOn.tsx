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
  onClose: () => void;
};

function getShadeColor(shadeName: string): string {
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
  61, 146, 91, 181, 84, 17, 314, 405, 321, 375,
  291, 409, 270, 269, 267, 0, 37, 39, 40, 185,
];

const LEFT_EYE = [
  263, 466, 388, 387, 386, 385, 384, 398, 362,
];
const RIGHT_EYE = [
  33, 246, 161, 160, 159, 158, 157, 173, 133,
];

export default function VirtualMakeupTryOn({ beforeImage, personalColor, recommendations, onClose }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const landmarkerRef = useRef<FaceLandmarker | null>(null);
  const [category, setCategory] = useState("Lipstick");
  const [selectedMakeup, setSelectedMakeup] = useState<
    Record<string, ShadeOption>
  >({});

  const activeShades: ShadeOption[] =
    recommendations
      .find((item) => item.category.toLowerCase() === category.toLowerCase())
      ?.shades.map((name) => ({
        name,
        color: getShadeColor(name),
      })) ?? [];

  const shade =
    selectedMakeup[category.toLowerCase()] ??
    activeShades[0] ??
    { name: "", color: "#C65B75" };

  const makeupRef = useRef<Record<string, string>>({});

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
  const [status, setStatus] = useState("Menyiapkan kamera dan AI...");
  const [ready, setReady] = useState(false);
  const [afterImage, setAfterImage] = useState<string | null>(null);
  const [showComparison, setShowComparison] = useState(false);



  useEffect(() => {
    let cancelled = false;
    let animationId = 0;

    const traceSmoothPolygon = (
      ctx: CanvasRenderingContext2D,
      points: { x: number; y: number }[],
      indices: number[],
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

      ctx.moveTo(
        (first.x + last.x) / 2,
        (first.y + last.y) / 2,
      );

      for (let i = 0; i < coords.length; i++) {
        const current = coords[i];
        const next = coords[(i + 1) % coords.length];

        ctx.quadraticCurveTo(
          current.x,
          current.y,
          (current.x + next.x) / 2,
          (current.y + next.y) / 2,
        );
      }

      ctx.closePath();
      return true;
    };

    const drawLipstick = (
      ctx: CanvasRenderingContext2D,
      points: { x: number; y: number }[],
      color: string,
    ) => {
      const innerLips = [
        78, 95, 88, 178, 87, 14, 317, 402, 318, 324,
        308, 415, 310, 311, 312, 13, 82, 81, 80, 191,
      ];

      ctx.save();

      // Warnai kontur bibir bagian luar.
      if (traceSmoothPolygon(ctx, points, LIPS)) {
        ctx.globalAlpha = 0.58;
        ctx.fillStyle = color;
        ctx.fill();
      }

      // Hapus warna dari area dalam mulut agar gigi tidak ikut terwarnai.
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
      color: string,
    ) => {
      const width = ctx.canvas.width;
      const height = ctx.canvas.height;

      const eyelidPoints = indices
        .map((index) => points[index])
        .filter(
          (point): point is { x: number; y: number } =>
            Boolean(point),
        )
        .map((point) => ({
          x: point.x * width,
          y: point.y * height,
        }));

      if (eyelidPoints.length < 5) return;

      // Ukuran eyeshadow mengikuti lebar mata pelanggan.
      const first = eyelidPoints[0];
      const last = eyelidPoints[eyelidPoints.length - 1];

      const eyeWidth = Math.hypot(
        last.x - first.x,
        last.y - first.y,
      );

      const bandWidth = Math.max(
        height * 0.012,
        Math.min(eyeWidth * 0.16, height * 0.035),
      );

      // Hitung arah normal setiap titik agar batas eyeshadow
      // mengikuti lengkungan dan kemiringan kelopak mata.
      const upperPoints = eyelidPoints.map((point, index) => {
        const previous =
          eyelidPoints[Math.max(0, index - 1)];
        const next =
          eyelidPoints[Math.min(eyelidPoints.length - 1, index + 1)];

        const tangentX = next.x - previous.x;
        const tangentY = next.y - previous.y;
        const length = Math.hypot(tangentX, tangentY) || 1;

        let normalX = tangentY / length;
        let normalY = -tangentX / length;

        // Pastikan area warna mengarah ke atas kelopak.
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

      // Batas bawah mengikuti bentuk kelopak mata.
      ctx.moveTo(eyelidPoints[0].x, eyelidPoints[0].y);

      for (let i = 1; i < eyelidPoints.length; i++) {
        const previous = eyelidPoints[i - 1];
        const current = eyelidPoints[i];

        ctx.quadraticCurveTo(
          previous.x,
          previous.y,
          (previous.x + current.x) / 2,
          (previous.y + current.y) / 2,
        );
      }

      const lastPoint = eyelidPoints[eyelidPoints.length - 1];
      ctx.lineTo(lastPoint.x, lastPoint.y);

      // Batas atas juga mengikuti lengkungan mata.
      for (let i = upperPoints.length - 1; i >= 0; i--) {
        ctx.lineTo(upperPoints[i].x, upperPoints[i].y);
      }

      ctx.closePath();

      const centerX =
        eyelidPoints.reduce((sum, point) => sum + point.x, 0) /
        eyelidPoints.length;

      const centerY =
        eyelidPoints.reduce((sum, point) => sum + point.y, 0);

      const gradient = ctx.createLinearGradient(
        centerX,
        centerY - bandWidth,
        centerX,
        centerY,
      );

      gradient.addColorStop(0, `${color}22`);
      gradient.addColorStop(0.55, `${color}55`);
      gradient.addColorStop(1, `${color}88`);

      ctx.filter = "blur(3px)";
      ctx.globalAlpha = 0.72;
      ctx.fillStyle = gradient;
      ctx.fill();

      ctx.restore();
    };

    const drawBlush = (
      ctx: CanvasRenderingContext2D,
      points: { x: number; y: number }[],
      color: string,
    ) => {
      const width = ctx.canvas.width;
      const height = ctx.canvas.height;

      ctx.save();
      ctx.filter = "blur(14px)";
      ctx.globalAlpha = 0.38;

      for (const center of [50, 280]) {
        const point = points[center];
        if (!point) continue;

        const x = point.x * width;
        const y = point.y * height;

        const gradient = ctx.createRadialGradient(
          x, y, 1,
          x, y, width * 0.075,
        );

        gradient.addColorStop(0, `${color}99`);
        gradient.addColorStop(0.55, `${color}44`);
        gradient.addColorStop(1, `${color}00`);

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.ellipse(
          x, y,
          width * 0.065,
          height * 0.045,
          0, 0, Math.PI * 2,
        );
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
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/wasm",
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
        setStatus("Arahkan wajah ke kamera untuk mencoba makeup.");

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
                performance.now(),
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
                setStatus("Wajah belum terdeteksi. Posisikan wajah di tengah kamera.");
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
            : "Tidak dapat memulai kamera atau model AI.",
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
    setShowComparison(true);
  };

  return (
    <section className="mt-10 rounded-[2rem] border border-[#39283D] bg-white p-5 shadow-lg shadow-[#39283D]/10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-black tracking-widest text-[#80617F]">
            COLORMATE VIRTUAL BEAUTY STUDIO
          </p>
          <h3 className="mt-1 text-2xl font-black">Try your makeup live</h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-full border-2 border-[#39283D] px-4 py-2 text-sm font-bold"
        >
          Tutup
        </button>
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border-2 border-[#39283D] bg-black">
        <div className="relative aspect-video">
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
        </div>
      </div>

      <p className="mt-3 text-sm text-[#887D89]">{status}</p>
      <p className="mt-2 text-sm font-bold text-[#39283D]">
        Personal color: {personalColor.replace(/_/g, " ")}
      </p>

      <div className="mt-5 flex flex-wrap gap-2">
        {["Lipstick", "Blush", "Eyeshadow"].map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => {
              setCategory(item);
              setSelectedMakeup((current) => {
                if (current[item]) return current;

                const firstShade = recommendations.find(
                  (entry) =>
                    entry.category.toLowerCase() === item.toLowerCase(),
                )?.shades[0];

                if (!firstShade) return current;

                return {
                  ...current,
                  [item.toLowerCase()]: {
                    name: firstShade,
                    color: getShadeColor(firstShade),
                  },
                };
              });
            }}
            className={`rounded-full border-2 border-[#39283D] px-4 py-2 text-sm font-bold ${
              category === item ? "bg-[#39283D] text-white" : "bg-white"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      <p className="mt-5 text-sm font-black">Pilih shade makeup</p>
      <div className="mt-3 flex flex-wrap gap-3">
        {activeShades.map((item) => (
          <button
            key={item.name}
            type="button"
            onClick={() => setSelectedMakeup((current) => ({ ...current, [category.toLowerCase()]: item }))}
            title={item.name}
            className={`flex items-center gap-2 rounded-full border-2 px-3 py-2 text-xs font-bold ${
              shade.name === item.name
                ? "border-[#39283D] bg-[#F3E2E5]"
                : "border-gray-200"
            }`}
          >
            <span
              className="h-6 w-6 rounded-full border border-black/20"
              style={{ backgroundColor: item.color }}
            />
            {item.name}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={captureAfter}
        disabled={!ready}
        className="mt-6 w-full rounded-full border-2 border-[#39283D] bg-[#80617F] px-6 py-3 font-black text-white shadow-lg shadow-[#39283D]/10 disabled:opacity-50"
      >
        Ambil Foto After Makeup
      </button>

      {showComparison && afterImage && (
        <div className="mt-8">
          <h4 className="text-center text-xl font-black">Before & After</h4>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <p className="mb-2 text-center text-sm font-bold">BEFORE</p>
              <img
                src={beforeImage}
                alt="Foto sebelum makeup"
                className="w-full rounded-xl border-2 border-[#39283D]"
              />
            </div>
            <div>
              <p className="mb-2 text-center text-sm font-bold">AFTER</p>
              <img
                src={afterImage}
                alt="Foto setelah virtual makeup"
                className="w-full rounded-xl border-2 border-[#39283D]"
              />
            </div>
          </div>
        </div>
      )}
      <p className="mt-5 text-xs leading-5 text-gray-500">
        Preview makeup adalah simulasi warna berbasis landmark wajah, bukan
        hasil kosmetik atau pengukuran warna kulit yang akurat. Foto hanya
        diproses di browser dan tidak dikirim ke server melalui fitur ini.
      </p>
    </section>
  );
}
