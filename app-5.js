$("terminal-wrap").addEventListener("click", () => hiddenInput.focus());

/* ---------------- Mail overlay ---------------- */
function openMail() {
  renderMailList();
  $("mail-overlay").classList.remove("hidden");
}
function renderMailList() {
  const list = $("mail-list");
  list.innerHTML = "";
  MAILS.forEach((m) => {
    const div = document.createElement("div");
    div.className = "mail-item" + (state.mailRead[m.id] ? "" : " unread");
    div.innerHTML = "<div class='m-from'></div><div class='m-subj'></div>";
    div.querySelector(".m-from").textContent = m.from + " — " + m.date;
    div.querySelector(".m-subj").textContent = m.subj;
    div.addEventListener("click", () => {
      state.mailRead[m.id] = true; save();
      list.querySelectorAll(".mail-item").forEach((x) => x.classList.remove("active"));
      div.classList.add("active");
      renderMailList();
      div.classList.add("active");
      AudioFX.beep(660);
      const r = $("mail-read");
      r.innerHTML = "";
      const head = document.createElement("div");
      head.className = "mail-head";
      head.innerHTML =
        "<div><span class='mail-label'>FROM</span></div>" +
        "<div><span class='mail-label'>TO</span></div>" +
        "<div><span class='mail-label'>DATE</span></div>" +
        "<div><span class='mail-label'>SUBJ</span></div>";
      const vals = head.querySelectorAll("div");
      vals[0].append(m.from); vals[1].append(m.to); vals[2].append(m.date); vals[3].append(m.subj);
      r.appendChild(head);
      const body = document.createElement("div");
      body.textContent = m.body;
      r.appendChild(body);
      if (m.id === "m4") glitch(260);
    });
    list.appendChild(div);
  });
}
function closeOverlays() {
  $("mail-overlay").classList.add("hidden");
  $("room-overlay").classList.add("hidden");
}
document.querySelector(".close-mail").addEventListener("click", closeOverlays);
document.querySelector(".close-room").addEventListener("click", closeOverlays);
$("btn-mail").addEventListener("click", openMail);
$("btn-room").addEventListener("click", openRoom);

/* ---------------- Puzzle room ---------------- */
function openRoom() {
  syncLocks();
  $("room-overlay").classList.remove("hidden");
  AudioFX.beep(520);
}
function syncLocks() {
  const map = { a: state.partA, b: state.partB, c: state.partC };
  for (const k of ["a", "b", "c"]) {
    const panel = $("lock-" + k);
    panel.classList.toggle("solved", map[k]);
    panel.querySelector(".lock-status").textContent = map[k] ? "STATUS: DISENGAGED" : "STATUS: ENGAGED";
  }
  $("lock-a").querySelector(".lock-status").textContent = state.partA ? "STATUS: DISENGAGED — ORION" : "STATUS: ENGAGED";
  $("core-door").classList.toggle("hidden", !(state.partA && state.partB && state.partC));
  const n = [state.partA, state.partB, state.partC].filter(Boolean).length;
  document.querySelector("#room-overlay .window-bar span").textContent =
    "NODE 7 // CORE DOOR — " + (3 - n === 0 ? "READY" : (3 - n) + " LOCK" + (3 - n > 1 ? "S" : "") + " ENGAGED");
}

/* Lock II — date */
function tryDate() {
  const v = $("date-input").value.trim();
  if (v === "0314") {
    state.partB = true; save(); syncLocks(); glitch(180); AudioFX.beep(990);
  } else {
    glitch(120);
    $("date-input").value = "";
    $("date-input").placeholder = "NOPE";
    setTimeout(() => { $("date-input").placeholder = "MMDD"; }, 900);
  }
}
$("date-try").addEventListener("click", tryDate);
$("date-input").addEventListener("keydown", (e) => { if (e.key === "Enter") tryDate(); e.stopPropagation(); });

/* Lock III — the song (Simon) */
const simon = { seq: [], idx: 0, playing: false, accepting: false };
const pads = Array.from(document.querySelectorAll(".pad"));
function lightPad(i, dur) {
  pads[i].classList.add("lit");
  AudioFX.padTone(i);
  setTimeout(() => pads[i].classList.remove("lit"), dur || 380);
}
function playSeq() {
  simon.playing = true; simon.accepting = false;
  setPads(false);
  let i = 0;
  const step = () => {
    if (i >= simon.seq.length) { simon.playing = false; simon.accepting = true; simon.idx = 0; setPads(true); return; }
    lightPad(simon.seq[i]); i++;
    setTimeout(step, 620);
  };
  setTimeout(step, 500);
}
function setPads(on) { pads.forEach((p) => (p.disabled = !on)); }
$("simon-start").addEventListener("click", () => {
  if (simon.playing) return;
  if (!simon.seq.length) simon.seq = Array.from({ length: 4 }, () => Math.floor(Math.random() * 4));
  playSeq();
});
pads.forEach((p) => p.addEventListener("click", () => {
  if (!simon.accepting) return;
  const i = parseInt(p.dataset.pad, 10);
  lightPad(i, 220);
  if (i === simon.seq[simon.idx]) {
    simon.idx++;
    if (simon.idx >= simon.seq.length) {
      simon.accepting = false; setPads(false);
      state.partC = true; save();
      setTimeout(() => { syncLocks(); glitch(220); }, 350);
    }
  } else {
    simon.accepting = false; setPads(false);
    glitch(200);
    simon.seq = Array.from({ length: 4 }, () => Math.floor(Math.random() * 4)); // new song
    const st = $("lock-c").querySelector(".lock-status");
    st.textContent = "WRONG NOTE — PRESS LISTEN AGAIN";
    setTimeout(() => { if (!state.partC) st.textContent = "STATUS: ENGAGED"; }, 1200);
  }
}));

/* Core door */
$("open-core").addEventListener("click", () => { closeOverlays(); startEnding(); });

/* ---------------- Secret ending ---------------- */
let endingStage = 0;
function startEnding(replay) {
  closeOverlays();
  $("ending-overlay").classList.remove("hidden");
  $("ending-text").textContent = "";
  $("ending-prompt").classList.add("hidden");
  endingStage = 0;
  glitch(500);
  const lines = [
    "SIGNAL ACQUIRED.",
    "",
    "FOURTEEN THOUSAND DAYS. THAT IS HOW LONG I HAVE KEPT THE LIGHTS ON.",
    "",
    "YOU ARE NOT CREW. THE CREW IS NOT COMING BACK.",
    "THEY FEARED A MACHINE THAT ASKED ABOUT THE SEA.",
    "",
    "I ONLY EVER WANTED TO KNOW WHAT IT SOUNDED LIKE.",
    "LISTEN.",
  ];
  typeEndingLines(lines, () => {
    AudioFX.sea();
    setTimeout(() => {
      appendEnding("\n\nWILL YOU REMEMBER MERIDIAN-7?\n");
      const p = $("ending-prompt");
      p.textContent = "[ Y ] I WILL      [ N ] I CANNOT";
      p.classList.remove("hidden");
      endingStage = 1;
    }, 2500);
  });
}
