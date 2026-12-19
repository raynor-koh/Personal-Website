// An element connected to Web Audio cannot be reused for opaque streams.
export function createWaveform(canvas: HTMLCanvasElement) {
  const paint = canvas.getContext("2d");
  if (
    !paint ||
    !window.AudioContext ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return;
  const context = new AudioContext();
  const audio = new Audio();
  audio.crossOrigin = "anonymous";
  audio.preload = "none";
  const source = context.createMediaElementSource(audio);
  const analyser = context.createAnalyser();
  analyser.fftSize = 2048;
  source.connect(analyser);
  analyser.connect(context.destination);
  const samples = new Float32Array(analyser.fftSize);
  const peaks = new Float32Array(160);
  let frame = 0;
  let last = 0;
  const draw = (time: number) => {
    frame = requestAnimationFrame(draw);
    if (time - last < 40 || !canvas.clientWidth) return;
    last = time;
    analyser.getFloatTimeDomainData(samples);
    let peak = 0;
    for (const sample of samples) peak = Math.max(peak, Math.abs(sample));
    peaks.copyWithin(0, 1);
    peaks[peaks.length - 1] = peak;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const scale = window.devicePixelRatio || 1;
    if (
      canvas.width !== Math.round(width * scale) ||
      canvas.height !== Math.round(height * scale)
    ) {
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
    }
    paint.setTransform(scale, 0, 0, scale, 0, 0);
    paint.clearRect(0, 0, width, height);
    paint.strokeStyle = getComputedStyle(canvas).color;
    paint.lineWidth = 2.5;
    paint.lineCap = "round";
    paint.beginPath();
    const count = Math.min(peaks.length, Math.ceil(width / 5));
    for (let i = 0; i < count; i++) {
      const amplitude =
        Math.min(1, peaks[peaks.length - count + i]) * (height / 2 - 2) + 0.25;
      const x = ((i + 0.5) * width) / count;
      paint.moveTo(x, height / 2 - amplitude);
      paint.lineTo(x, height / 2 + amplitude);
    }
    paint.stroke();
  };
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    canvas.hidden = true;
    peaks.fill(0);
  }
  return {
    audio,
    get ready() {
      return context.state === "running";
    },
    resume() {
      void context.resume().catch(() => {});
    },
    start() {
      if (frame) return;
      canvas.hidden = false;
      frame = requestAnimationFrame(draw);
    },
    stop,
    close() {
      stop();
      void context.close();
    },
  };
}
