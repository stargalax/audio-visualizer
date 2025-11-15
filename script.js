const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

canvas.width = canvas.offsetWidth;
canvas.height = canvas.offsetHeight;

let audio, audioCtx, analyser, dataArray;
let playing = false;

// Default gradient
let gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
gradient.addColorStop(0, "#00faff");
gradient.addColorStop(1, "#ae00ff");

// Beat detection
let lastBeatTime = 0;
const BEAT_HOLD = 200; // ms
const BEAT_THRESHOLD = 180;

// Buttons
const playBtn = document.getElementById("playBtn");
const pauseBtn = document.getElementById("pauseBtn");
const colorBtn = document.getElementById("colorBtn");

// Load local audio
document.getElementById("audioFile").addEventListener("change", function () {
    const file = this.files[0];
    if (!file) return;

    if (!audioCtx) audioCtx = new AudioContext();

    audio = new Audio(URL.createObjectURL(file));
    const src = audioCtx.createMediaElementSource(audio);

    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 256;
    dataArray = new Uint8Array(analyser.frequencyBinCount);

    src.connect(analyser);
    analyser.connect(audioCtx.destination);
});

// Play / Pause
playBtn.addEventListener("click", () => {
    if (audio) {
        audio.play();
        audioCtx.resume();
        playing = true;
    }
});

pauseBtn.addEventListener("click", () => {
    if (audio) {
        audio.pause();
        playing = false;
    }
});

// Random gradient
colorBtn.addEventListener("click", () => {
    gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, randomColor());
    gradient.addColorStop(1, randomColor());
});

function randomColor() {
    return "#" + Math.floor(Math.random() * 16777215).toString(16);
}

// Beat detection function
function detectBeat(volume) {
    const now = performance.now();

    if (volume > BEAT_THRESHOLD && (now - lastBeatTime) > BEAT_HOLD) {
        lastBeatTime = now;

        gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
        gradient.addColorStop(0, randomColor());
        gradient.addColorStop(1, randomColor());

        canvas.style.boxShadow =
            `0 0 60px ${randomColor()}80, 0 0 120px ${randomColor()}40`;
    }
}
// //download
// const downloadBtn = document.getElementById("downloadBtn");
// const downloadLink = document.getElementById("downloadLink");

// downloadBtn.addEventListener("click", async () => {
//     const url = document.getElementById("youtubeUrl").value.trim();
//     if (!url) return alert("Enter a YouTube URL");

//     try {
//         const res = await fetch("/download-audio", {
//             method: "POST",
//             headers: { "Content-Type": "application/json" },
//             body: JSON.stringify({ url })
//         });

//         const data = await res.json();
//         if (data.error) throw new Error(data.error);

//         downloadLink.href = data.audioUrl;
//         downloadLink.style.display = "inline";
//         downloadLink.textContent = "Download your audio!";
//     } catch (err) {
//         console.error(err);
//         alert("Failed to download audio");
//     }
// });

// Main visualizer loop
function animate() {
    requestAnimationFrame(animate);

    if (!analyser || !playing) return;

    analyser.getByteFrequencyData(dataArray);

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    let barWidth = (canvas.width / dataArray.length) * 2;
    let x = 0;

    const avg = dataArray.reduce((a, b) => a + b) / dataArray.length;
    detectBeat(avg);

    for (let i = 0; i < dataArray.length; i++) {
        let barHeight = dataArray[i];

        ctx.fillStyle = gradient;
        ctx.shadowBlur = 20;
        ctx.shadowColor = "#0ff";

        ctx.fillRect(
            x,
            canvas.height - barHeight,
            barWidth,
            barHeight
        );

        x += barWidth + 1;
    }
}

animate();
