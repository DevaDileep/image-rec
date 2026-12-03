import type { DetectedObject } from "@tensorflow-models/coco-ssd";

export function renderPredictions(
  predictions: DetectedObject[],
  context: CanvasRenderingContext2D,
): void {
  context.clearRect(0, 0, context.canvas.width, context.canvas.height);
  context.font = "16px sans-serif";
  context.textBaseline = "top";

  for (const prediction of predictions) {
    const [x, y, width, height] = prediction.bbox;
    const isPerson = prediction.class === "person";
    const label = `${prediction.class} ${Math.round(prediction.score * 100)}%`;
    const labelHeight = 22;
    const labelWidth = context.measureText(label).width + 12;
    const labelY = Math.max(0, y - labelHeight);

    context.strokeStyle = isPerson ? "#ef4444" : "#06b6d4";
    context.lineWidth = 3;
    context.strokeRect(x, y, width, height);

    context.fillStyle = isPerson
      ? "rgba(239, 68, 68, 0.18)"
      : "rgba(6, 182, 212, 0.12)";
    context.fillRect(x, y, width, height);

    context.fillStyle = isPerson ? "#ef4444" : "#0891b2";
    context.fillRect(x, labelY, labelWidth, labelHeight);
    context.fillStyle = "#ffffff";
    context.fillText(label, x + 6, labelY + 3);
  }
}
