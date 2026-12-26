const stickman = document.getElementById("stickman");
const playButton = document.getElementById("playButton");
const canvas = document.getElementById("canvas");
const trackProgress = document.getElementById("trackProgress");
const keyframe = document.getElementById("keyframe");
const time = document.getElementById("time");
const durationInput = document.getElementById("duration");
const speedInput = document.getElementById("speed");
const scaleInput = document.getElementById("scale");
const animationType = document.getElementById("animationType");
const loopInput = document.getElementById("loop");
const exportButton = document.getElementById("exportButton");
const exportStatus = document.getElementById("exportStatus");
const videoDownload = document.getElementById("videoDownload");

let playing = true;
let elapsed = 0;
let lastTimestamp = performance.now();
let previousVideoUrl;

function formatTime(seconds) {
  const whole = Math.max(0, Math.floor(seconds));
  return `00:${String(whole).padStart(2, "0")}`;
}

function setAnimationType(type) {
  stickman.classList.remove("walk", "wave", "jump", "dance");
  if (type === "walk") return;
  stickman.classList.add(type);
}

function applyMotionSettings() {
  const duration = 1.2 / Number(speedInput.value);
  stickman.style.animationDuration = `${duration}s`;
  stickman.querySelectorAll("*").forEach((element) => {
    if (element.style) element.style.animationDuration = `${duration}s`;
  });
  stickman.style.scale = Number(scaleInput.value) / 100;
  document.getElementById("speedValue").textContent = `${Number(speedInput.value).toFixed(1)}×`;
  document.getElementById("scaleValue").textContent = `${scaleInput.value}%`;
}

function animate(timestamp) {
  const delta = (timestamp - lastTimestamp) / 1000;
  lastTimestamp = timestamp;

  if (playing) {
    const duration = Number(durationInput.value);
    elapsed += delta * Number(speedInput.value);
    if (elapsed >= duration) {
      elapsed = loopInput.checked ? elapsed % duration : duration;
      if (!loopInput.checked) {
        playing = false;
        playButton.classList.add("paused");
        playButton.setAttribute("aria-label", "Play animation");
        canvas.classList.add("paused");
      }
    }

    const progress = Math.min(elapsed / duration, 1);
    trackProgress.style.width = `${progress * 100}%`;
    keyframe.style.left = `${progress * 100}%`;
    time.textContent = formatTime(elapsed);
  }

  requestAnimationFrame(animate);
}

playButton.addEventListener("click", () => {
  playing = !playing;
  playButton.classList.toggle("paused", !playing);
  canvas.classList.toggle("paused", !playing);
  playButton.setAttribute("aria-label", playing ? "Pause animation" : "Play animation");
  lastTimestamp = performance.now();
});

document.getElementById("themeButton").addEventListener("click", () => {
  document.body.classList.toggle("dark");
});

function updateDuration(rawValue) {
  const value = Math.max(1, Math.min(20, Number(rawValue) || 1));
  durationInput.value = value;
  elapsed = 0;
  document.getElementById("durationDisplay").textContent = formatTime(value);
}

document.getElementById("durationDown").addEventListener("click", () => {
  updateDuration(Number(durationInput.value) - 1);
});
document.getElementById("durationUp").addEventListener("click", () => {
  updateDuration(Number(durationInput.value) + 1);
});
durationInput.addEventListener("input", () => updateDuration(durationInput.value));

speedInput.addEventListener("input", applyMotionSettings);
scaleInput.addEventListener("input", applyMotionSettings);
animationType.addEventListener("change", () => setAnimationType(animationType.value));

function drawVideoFrame(context, width, height, seconds, type, speed, scale, loop, dark) {
  const totalPhase = (seconds * speed / 1.2) * Math.PI * 2;
  const phase = loop ? totalPhase : Math.min(totalPhase, Math.PI * 2);
  const wave = Math.sin(phase);
  const bob = type === "jump" ? -Math.max(0, Math.sin(phase)) * 86 : Math.abs(wave) * -6;
  const centerX = width / 2;
  const groundY = height * 0.79;
  const factor = 1.12 * scale / 100;
  const ink = dark ? "#edf1f3" : "#2a3035";
  const surface = dark ? "#1b2023" : "#fbfcfc";
  const grid = dark ? "#2a3034" : "#edf0f2";

  context.fillStyle = surface;
  context.fillRect(0, 0, width, height);
  context.strokeStyle = grid;
  context.lineWidth = 1;
  for (let x = 40; x < width; x += 40) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, height);
    context.stroke();
  }
  for (let y = 40; y < height; y += 40) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(width, y);
    context.stroke();
  }

  context.fillStyle = dark ? "rgba(237,241,243,.09)" : "rgba(42,48,53,.08)";
  context.beginPath();
  context.ellipse(centerX, groundY + 7, 86 * factor, 12, 0, 0, Math.PI * 2);
  context.fill();

  const bodySway = type === "dance" ? Math.sin(phase * 2) * 0.08 : wave * 0.025;
  const torsoX = centerX + Math.sin(phase) * (type === "dance" ? 8 : 2);
  const hipY = groundY - 94 * factor + bob;
  const armSwing = type === "dance" ? Math.sin(phase * 2) * 0.65 : wave * 0.42;
  const legSwing = type === "dance" ? Math.sin(phase * 2) * 0.38 : wave * 0.34;

  function bone(x, y, length, angle) {
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(x + Math.sin(angle) * length * factor, y + Math.cos(angle) * length * factor);
    context.stroke();
  }

  context.save();
  context.translate(torsoX, hipY);
  context.rotate(bodySway);
  context.strokeStyle = ink;
  context.lineWidth = 11 * factor;
  context.lineCap = "round";
  context.lineJoin = "round";
  context.beginPath();
  context.moveTo(0, -132 * factor);
  context.lineTo(0, 0);
  context.stroke();

  context.beginPath();
  context.arc(0, -184 * factor, 34 * factor, 0, Math.PI * 2);
  context.fillStyle = surface;
  context.fill();
  context.stroke();
  context.lineWidth = 4 * factor;
  context.beginPath();
  context.arc(-9 * factor, -188 * factor, 1.5 * factor, 0, Math.PI * 2);
  context.arc(9 * factor, -188 * factor, 1.5 * factor, 0, Math.PI * 2);
  context.fillStyle = ink;
  context.fill();
  context.beginPath();
  context.arc(0, -177 * factor, 10 * factor, 0.15, Math.PI - 0.15);
  context.stroke();

  context.lineWidth = 11 * factor;
  if (type === "wave") {
    bone(-2 * factor, -120 * factor, 95, 0.15);
    bone(2 * factor, -120 * factor, 76, 2.3 + Math.sin(phase * 3) * 0.28);
  } else {
    bone(-2 * factor, -120 * factor, 95, armSwing);
    bone(2 * factor, -120 * factor, 95, -armSwing);
  }
  bone(-2 * factor, 0, 150, -legSwing);
  bone(2 * factor, 0, 150, legSwing);
  context.restore();
}

function createVideo() {
  if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) {
    exportStatus.textContent = "Video recording is not supported in this browser.";
    return;
  }

  const duration = Number(durationInput.value);
  const speed = Number(speedInput.value);
  const scale = Number(scaleInput.value);
  const type = animationType.value;
  const loop = loopInput.checked;
  const dark = document.body.classList.contains("dark");
  const renderCanvas = document.createElement("canvas");
  renderCanvas.width = 1280;
  renderCanvas.height = 720;
  const context = renderCanvas.getContext("2d");
  if (!context) {
    exportStatus.textContent = "Could not create the video renderer.";
    return;
  }

  const stream = renderCanvas.captureStream(30);
  const mimeType = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"]
    .find((candidate) => MediaRecorder.isTypeSupported(candidate));
  if (!mimeType) {
    stream.getTracks().forEach((track) => track.stop());
    exportStatus.textContent = "This browser does not support WebM video export.";
    return;
  }

  let recorder;
  try {
    recorder = new MediaRecorder(stream, { mimeType });
  } catch (error) {
    stream.getTracks().forEach((track) => track.stop());
    exportStatus.textContent = `Could not start video export: ${error.message}`;
    return;
  }

  const chunks = [];
  const startedAt = performance.now();
  let recordingError;
  exportButton.disabled = true;
  videoDownload.hidden = true;
  exportStatus.textContent = `Rendering video: 0 / ${duration}s`;
  recorder.ondataavailable = (event) => {
    if (event.data.size > 0) chunks.push(event.data);
  };
  recorder.onerror = (event) => {
    recordingError = `Video export failed: ${event.error?.message || "recording error"}`;
    exportStatus.textContent = recordingError;
    stream.getTracks().forEach((track) => track.stop());
  };
  recorder.onstop = () => {
    stream.getTracks().forEach((track) => track.stop());
    exportButton.disabled = false;
    if (recordingError) {
      exportStatus.textContent = recordingError;
      return;
    }
    if (!chunks.length) {
      exportStatus.textContent = "Video export failed: no video data was produced.";
      return;
    }
    const blob = new Blob(chunks, { type: mimeType });
    if (previousVideoUrl) URL.revokeObjectURL(previousVideoUrl);
    previousVideoUrl = URL.createObjectURL(blob);
    videoDownload.href = previousVideoUrl;
    videoDownload.download = `stickman-${type}.webm`;
    videoDownload.hidden = false;
    exportStatus.textContent = "Your video is ready.";
  };

  drawVideoFrame(context, renderCanvas.width, renderCanvas.height, 0, type, speed, scale, loop, dark);
  recorder.start(250);

  function renderFrame(now) {
    if (recorder.state !== "recording") return;
    const seconds = Math.min((now - startedAt) / 1000, duration);
    drawVideoFrame(context, renderCanvas.width, renderCanvas.height, seconds, type, speed, scale, loop, dark);
    exportStatus.textContent = `Rendering video: ${seconds.toFixed(1)} / ${duration}s`;
    if (seconds >= duration) {
      recorder.stop();
      return;
    }
    requestAnimationFrame(renderFrame);
  }
  requestAnimationFrame(renderFrame);
}

exportButton.addEventListener("click", createVideo);

document.getElementById("addKeyframe").addEventListener("click", () => {
  const clone = keyframe.cloneNode(true);
  clone.id = "";
  clone.style.left = `${Math.min((elapsed / Number(durationInput.value)) * 100, 100)}%`;
  keyframe.parentElement.appendChild(clone);
});

document.querySelector(".close-button").addEventListener("click", () => {
  document.querySelector(".properties").classList.toggle("closed");
});

applyMotionSettings();
requestAnimationFrame(animate);
