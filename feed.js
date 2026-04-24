import {
  FilesetResolver,
  GestureRecognizer
} from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14";
// $('map').imageMapResize(); 
const video = document.getElementById("video");
const boxes = document.querySelectorAll(".draggable");

let isBathing = false;
const bunnyImg = document.getElementById("bunnyImg");
const carrot = document.getElementById("carrot");
const bunny = document.getElementById("bunny");

let isHand = false;
const bunnyImg2 = document.getElementById("bunnyImg");
const hand = document.getElementById("hand");
const bunny2 = document.getElementById("bunny");

// =================================================
// ✔️ Multi-hand State
// =================================================
const handState = {
  0: { selected: null, grabbing: false },
  1: { selected: null, grabbing: false }
};

let handPositions = {
  0: { x: 0, y: 0 },
  1: { x: 0, y: 0 }
};


// =================================================
// 📸 Webcam setup
// =================================================
const stream = await navigator.mediaDevices.getUserMedia({
  video: { facingMode: "user" }
});

video.srcObject = stream;
await video.play();


// =================================================
// ✔️ Mediapipe
// =================================================
const vision = await FilesetResolver.forVisionTasks(
  "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
);

const recognizer = await GestureRecognizer.createFromOptions(vision, {
  baseOptions: {
    modelAssetPath:
      "https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task"
  },
  numHands: 2
});


// =================================================
// ✔️ Distance
// =================================================
function dist(x1, y1, x2, y2) {
  return Math.hypot(x1 - x2, y1 - y2);
}


// =================================================
// ✔️ Main Loop
// =================================================
async function loop() {
  const result = await recognizer.recognize(video);

  if (result.landmarks && result.landmarks.length > 0) {

    for (let i = 0; i < result.landmarks.length; i++) {
      const lm = result.landmarks[i];

      // =================================================
      // ✅ Map hand position
      // =================================================
      let x = lm[9].x * window.innerWidth;
      let y = lm[9].y * window.innerHeight;

      // =================================================
      // ✔️ Flip horizontally
      // =================================================
      x = window.innerWidth - x;

      handPositions[i] = { x, y };
    }
  }

  const gestures = result.gestures || [];

  // =================================================
  // ✔️ Per hand process
  // =================================================
  for (let i = 0; i < gestures.length; i++) {

    const gesture = gestures[i][0].categoryName;
    const hand = handPositions[i];
    const state = handState[i];

    if (!hand) continue;


   // =================================================
   // ✊ Grab
   // =================================================
    if (gesture === "Closed_Fist") {

      if (!state.grabbing) {
        let minDist = Infinity;
        let nearest = null;

        boxes.forEach((box) => {
          const rect = box.getBoundingClientRect();
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;

          const d = dist(hand.x, hand.y, cx, cy);

          if (d < minDist && d < 150) {
            minDist = d;
            nearest = box;
          }
        });

        state.selected = nearest;
        state.grabbing = true;
      }

      if (state.selected) {
        state.selected.style.left = hand.x - 60 + "px";
        state.selected.style.top = hand.y - 60 + "px";
      }
    }

   // =================================================
   // ✋ Release
   // =================================================
    if (gesture === "Open_Palm") {
      state.grabbing = false;
      state.selected = null;
    }
  }

  // =================================================
  // ✔️ Proximity Check
  // =================================================
 const a = carrot.getBoundingClientRect();
const b = bunny.getBoundingClientRect();

const ax = a.left + a.width / 2;
const ay = a.top + a.height / 2;

const bx = b.left + b.width / 2;
const by = b.top + b.height / 2;

const closeEnough = dist(ax, ay, bx, by) < 120;

if (closeEnough && !isBathing) {
  isBathing = true;

  bunnyImg.src = "./img/eat.gif?start=" + Date.now();
}

if (!closeEnough && isBathing) {
  isBathing = false;
  bunnyImg.src = "./img/eatstatic.png";
}
const c = hand.getBoundingClientRect();
const d = bunny2.getBoundingClientRect();

const cx = c.left + c.width / 2;
const cy = c.top + c.height / 2;

const dx = d.left + d.width / 2;
const dy = d.top + d.height / 2;

const closeHand = dist(cx, cy, dx, dy) < 120;

if (closeHand && !isHand) {
  isHand = true;

  bunnyImg2.src = "./img/eathand.gif?start=" + Date.now();
}

if (!closeHand && isHand) {
  isHand = false;
  bunnyImg2.src = "./img/eatstatic.png";
}
  requestAnimationFrame(loop);
}



loop();