"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Webcam from "react-webcam";
import {
  load as loadCocoSsd,
  type ObjectDetection as CocoSsdModel,
} from "@tensorflow-models/coco-ssd";
import "@tensorflow/tfjs";
import { renderPredictions } from "@/utils/render-predictions";

type CameraFacingMode = "user" | "environment";

export default function ObjectDetection() {
  const webcamRef = useRef<Webcam>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const modelRef = useRef<CocoSsdModel | null>(null);

  const [modelReady, setModelReady] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [facingMode, setFacingMode] = useState<CameraFacingMode>("user");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadModel() {
      try {
        const model = await loadCocoSsd();
        if (!cancelled) {
          modelRef.current = model;
          setModelReady(true);
        }
      } catch (cause) {
        if (!cancelled) {
          setError(
            cause instanceof Error
              ? `Could not load the detection model: ${cause.message}`
              : "Could not load the detection model.",
          );
        }
      }
    }

    void loadModel();

    return () => {
      cancelled = true;
      modelRef.current = null;
    };
  }, []);

  const handleUserMedia = useCallback(() => {
    setError(null);
    setCameraReady(true);
  }, []);

  const handleUserMediaError = useCallback(() => {
    setCameraReady(false);
    setError(
      "Camera access failed. Check browser permissions and make sure no other application is using the camera.",
    );
  }, []);

  useEffect(() => {
    if (!modelReady || !cameraReady || !modelRef.current) return;

    let active = true;
    let animationFrame = 0;

    const detectFrame = async () => {
      const video = webcamRef.current?.video;
      const canvas = canvasRef.current;
      const model = modelRef.current;

      if (!active) return;

      if (video && canvas && model && video.readyState >= 2) {
        const width = video.videoWidth;
        const height = video.videoHeight;

        if (width > 0 && height > 0) {
          if (canvas.width !== width) canvas.width = width;
          if (canvas.height !== height) canvas.height = height;

          try {
            const predictions = await model.detect(video, 20, 0.5);
            if (!active) return;

            const context = canvas.getContext("2d");
            if (context) renderPredictions(predictions, context);
          } catch (cause) {
            if (active) {
              setError(
                cause instanceof Error
                  ? `Detection failed: ${cause.message}`
                  : "Object detection failed.",
              );
              return;
            }
          }
        }
      }

      if (active) animationFrame = requestAnimationFrame(detectFrame);
    };

    animationFrame = requestAnimationFrame(detectFrame);

    return () => {
      active = false;
      cancelAnimationFrame(animationFrame);
    };
  }, [modelReady, cameraReady, facingMode]);

  return (
    <section className="mt-8 w-full" aria-label="Live object detection">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground" role="status">
          {!modelReady
            ? "Loading the COCO-SSD model…"
            : !cameraReady
              ? "Waiting for camera permission…"
              : "Detection is running"}
        </p>
        <button
          type="button"
          onClick={() => {
            setCameraReady(false);
            setFacingMode((current) =>
              current === "user" ? "environment" : "user",
            );
          }}
          className="rounded-md border px-3 py-2 text-sm"
          disabled={!modelReady}
        >
          Switch to {facingMode === "user" ? "rear" : "front"} camera
        </button>
      </div>

      {error && (
        <p className="mb-3 rounded-md border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-700" role="alert">
          {error}
        </p>
      )}

      <div className="relative overflow-hidden rounded-md bg-black">
        <Webcam
          ref={webcamRef}
          audio={false}
          muted
          mirrored={facingMode === "user"}
          onUserMedia={handleUserMedia}
          onUserMediaError={handleUserMediaError}
          videoConstraints={{ facingMode }}
          className="block h-auto max-h-[720px] w-full object-contain"
        />
        <canvas
          ref={canvasRef}
          aria-label="Object detection bounding boxes"
          className="pointer-events-none absolute inset-0 h-full w-full"
        />
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        Camera frames are processed in your browser using TensorFlow.js.
      </p>
    </section>
  );
}
