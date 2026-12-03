# Real-Time Object Detection

A browser-based object-detection interface built with React and TensorFlow.js using the COCO-SSD model. The application uses a webcam stream and renders detected objects with bounding boxes; person detections receive distinct styling.

## Tech stack

- Next.js / React application structure
- TypeScript
- TensorFlow.js
- `@tensorflow-models/coco-ssd`
- `react-webcam`
- Bun lockfile and package scripts

> The repository's package manifest is the source of truth for exact dependency versions and available scripts.

## Getting started

### Prerequisites

- Node.js compatible with the versions in the project dependencies
- Bun (the repository includes `bun.lockb`)

### Install and run

```bash
git clone https://github.com/DevaDileep/image-rec.git
cd image-rec
bun install
bun run dev
```

Open the local URL printed by the development server (typically http://localhost:3000).

## Usage

1. Start the development server.
2. Open the application in a browser that supports webcam access.
3. Grant camera permission when prompted.
4. Point the camera at objects to view model predictions and bounding-box overlays.

## Project layout

```text
image-rec/
├── app/          # Application routes and UI
├── components/   # Reusable UI components
├── lib/          # Shared application utilities
├── public/       # Static assets
├── utils/        # Prediction rendering helpers
├── package.json
└── README.md
```

## Ideas for further development

- Add confidence-threshold and class filters.
- Provide a clear loading and camera-permission error state.
- Measure inference latency and frame rate on different devices.
- Add screenshots or a short demo GIF.
- Add tests for prediction rendering and camera lifecycle handling.

## License

No license is currently specified.
