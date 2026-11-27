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
  61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291,
  375, 321, 405, 314, 17, 84, 181, 91, 146,
];

const LEFT_EYE = [33, 160, 158, 157, 173, 133, 107, 66, 105, 63, 70];
const RIGHT_EYE = [362, 385, 387, 386, 398, 263, 336, 296, 334, 293, 300];

export default function VirtualMakeupTryOn({ beforeImage, personalColor, recommendations, onClose }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const landmarkerRef = useRef<FaceLandmarker | null>(null);
  const shadeRef = useRef("#C65B75");
  const categoryRef = useRef("Lipstick");
  const [category, setCategory] = useState("Lipstick");
  const [shade, setShade] = useState<ShadeOption>({
    name: "",
    color: "#C65B75",
  });

  const activeShades: ShadeOption[] =
    recommendations
      .find((item) => item.category.toLowerCase() === category.toLowerCase())
      ?.shades.map((name) => ({
        name,
        color: getShadeColor(name),
      })) ?? [];

  useEffect(() => {
    if (activeShades.length > 0) {
      setShade(activeShades[0]);
    }
  }, [category, recommendations]);
  const [status, setStatus] = useState("Menyiapkan kamera dan AI...");
  const [ready, setReady] = useState(false);
  const [afterImage, setAfterImage] = useState<string | null>(null);
  const [showComparison, setShowComparison] = useState(false);

  useEffect(() => {
    shadeRef.current = shade.color;
  }, [shade]);

  useEffect(() => {
    categoryRef.current = category;
  }, [category]);

  useEffect(() => {
    let cancelled = false;
    let animationId = 0;

    const drawPolygon = (
      ctx: CanvasRenderingContext2D,
      points: { x: number; y: number }[],
      indices: number[],
      color: string,
      alpha: number,
    ) => {
      ctx.beginPath();
      indices.forEach((index, i) => {
        const point = points[index];
        if (!point) return;
        const x = point.x * ctx.canvas.width;
        const y = point.y * ctx.canvas.height;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.fill();
      ctx.globalAlpha = 1;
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
                const color = shadeRef.current;
                const selected = categoryRef.current;

                if (selected === "Lipstick") {
                  drawPolygon(ctx, points, LIPS, color, 0.48);
                }

                if (selected === "Blush") {
                  for (const center of [50, 280]) {
                    const p = points[center];
                    if (!p) continue;
                    const gradient = ctx.createRadialGradient(
                      p.x * width, p.y * height, 2,
                      p.x * width, p.y * height, width * 0.075,
                    );
                    gradient.addColorStop(0, color);
                    gradient.addColorStop(1, "transparent");
                    ctx.globalAlpha = 0.42;
                    ctx.fillStyle = gradient;
                    ctx.beginPath();
                    ctx.ellipse(
                      p.x * width, p.y * height,
                      width * 0.075, height * 0.055,
                      0, 0, Math.PI * 2,
                    );
                    ctx.fill();
                    ctx.globalAlpha = 1;
                  }
                }

                if (selected === "Eyeshadow") {
                  drawPolygon(ctx, points, LEFT_EYE, color, 0.24);
                  drawPolygon(ctx, points, RIGHT_EYE, color, 0.24);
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
    <section className="mt-10 rounded-[2rem] border-[3px] border-[#24334c] bg-white p-5 shadow-[6px_6px_0px_#24334c]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-black tracking-widest text-[#d99b58]">
            COLORMATE VIRTUAL BEAUTY STUDIO
          </p>
          <h3 className="mt-1 text-2xl font-black">Try your makeup live</h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-full border-2 border-[#24334c] px-4 py-2 text-sm font-bold"
        >
          Tutup
        </button>
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border-2 border-[#24334c] bg-black">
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

      <p className="mt-3 text-sm text-[#596579]">{status}</p>
      <p className="mt-2 text-sm font-bold text-[#24334c]">
        Personal color: {personalColor.replace(/_/g, " ")}
      </p>

      <div className="mt-5 flex flex-wrap gap-2">
        {["Lipstick", "Blush", "Eyeshadow"].map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setCategory(item)}
            className={`rounded-full border-2 border-[#24334c] px-4 py-2 text-sm font-bold ${
              category === item ? "bg-[#24334c] text-white" : "bg-white"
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
            onClick={() => setShade(item)}
            title={item.name}
            className={`flex items-center gap-2 rounded-full border-2 px-3 py-2 text-xs font-bold ${
              shade.name === item.name
                ? "border-[#24334c] bg-[#fff0df]"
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
        className="mt-6 w-full rounded-full border-2 border-[#24334c] bg-[#477bd2] px-6 py-3 font-black text-white shadow-[3px_3px_0px_#24334c] disabled:opacity-50"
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
                className="w-full rounded-xl border-2 border-[#24334c]"
              />
            </div>
            <div>
              <p className="mb-2 text-center text-sm font-bold">AFTER</p>
              <img
                src={afterImage}
                alt="Foto setelah virtual makeup"
                className="w-full rounded-xl border-2 border-[#24334c]"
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



