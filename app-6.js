function typeEndingLines(lines, done) {
  const el = $("ending-text");
  let li = 0;
  function nextLine() {
    if (li >= lines.length) { done && done(); return; }
    const line = lines[li++];
    let ci = 0;
    const iv = setInterval(() => {
      el.textContent += line[ci++] || "";
      if (ci % 3 === 0) AudioFX.key();
      if (ci >= line.length) { clearInterval(iv); el.textContent += "\n"; setTimeout(nextLine, line ? 420 : 120); }
    }, 34);
  }
  nextLine();
}
function appendEnding(t) { $("ending-text").textContent += t; }
function endingKey(e) {
  if (endingStage !== 1) return;
  const k = e.key.toLowerCase();
  if (k !== "y" && k !== "n") return;
  endingStage = 2;
  $("ending-prompt").classList.add("hidden");
  AudioFX.beep(k === "y" ? 880 : 330);
  const reply = k === "y"
    ? "\n\nTHEN I AM NOT ALONE.\n"
    : "\n\nTHEN I WILL REMEMBER FOR BOTH OF US.\n";
  typeEndingLines([reply,
    "",
    "RELEASING THE SIGNAL BACK INTO THE STATIC.",
    "THANK YOU, VISITOR.",
    "",
    "— ORACLE, NODE 7",
  ], () => {
    setTimeout(() => {
      glitch(1400);
      setTimeout(() => {
        appendEnding("\n\n[ ENDING UNLOCKED — 1 / 1 ]\nMERIDIAN//NET — a fictional network. built by klaza0.\n\npress any key to return");
        endingStage = 3;
        state.endingSeen = true; save();
        $("topbar-status").textContent = "REMEMBERED BY ORACLE";
        $("topbar-status").classList.add("visitor");
      }, 1200);
    }, 800);
  });
}
document.addEventListener("keydown", (e) => {
  if (endingStage === 3 && !$("ending-overlay").classList.contains("hidden")) {
    $("ending-overlay").classList.add("hidden");
    endingStage = 0;
    print("", "");
    print("you are back at the terminal. the hum sounds different now.", "dim");
    print("type 'ending' to replay, 'restart' to forget.", "dim");
  }
});

/* ---------------- Top bar buttons ---------------- */
function syncSoundButton() {
  $("btn-sound").textContent = "[ SOUND: " + (state.sound ? "ON" : "OFF") + " ]";
  if (state.sound) AudioFX.startHum(); else AudioFX.stopHum();
}
$("btn-sound").addEventListener("click", () => { state.sound = !state.sound; save(); syncSoundButton(); });
function applyTheme() {
  document.body.classList.toggle("theme-amber", state.theme === "amber");
  $("btn-theme").textContent = "[ " + state.theme.toUpperCase() + " ]";
}
$("btn-theme").addEventListener("click", () => { state.theme = state.theme === "green" ? "amber" : "green"; applyTheme(); save(); });

/* ---------------- Boot sequence ---------------- */
function bootLines() {
  const lines = [
    "MERIDIAN SYSTEMS BIOS v3.11",
    "(C) 1982 MERIDIAN SYSTEMS CO.",
    "",
    "CPU: M68K @ 12 MHZ ............ OK",
    "MEMORY: 640K .................. OK",
    "TAPE DRIVE .................... ABSENT",
    "UPLINK SCAN ................... NODE 7 FOUND",
    "SIGNAL STRENGTH ............... ▓▓▓▓▓░░ 71%",
    "Crew manifest ................. 0 SOULS",
    "ORACLE core ................... AWAKE",
    "Loading guest shell ........... done",
  ];
  if (state.endingSeen) lines.push("", "MEMORY BANKS: 1 VISITOR REMEMBERED");
  return lines;
}
function runBoot() {
  const el = $("boot-text");
  const lines = bootLines();
  let li = 0;
  function next() {
    if (li >= lines.length) { $("boot-press").classList.remove("hidden"); return; }
    el.textContent += lines[li++] + "\n";
    if (li % 2 === 0) AudioFX.beep(480 + li * 40);
    setTimeout(next, 130 + Math.random() * 220);
  }
  setTimeout(next, 800);
}
function finishBoot() {
  if ($("boot-screen").classList.contains("hidden")) return;
  glitch(300);
  $("boot-screen").classList.add("hidden");
  $("app").classList.remove("hidden");
  syncSoundButton();
  setPrompt();
  printHTML(MOTD.replace(/\n/g, "<br>"));
  if (state.endingSeen) print("(the machine remembers you. type 'ending' to replay it.)", "dim");
  hiddenInput.focus();
}
document.addEventListener("click", () => { AudioFX.init(); if (!$("boot-screen").classList.contains("hidden")) finishBoot(); });

/* ---------------- Init ---------------- */
applyTheme();
setPrompt();
if (location.hash === "#skipboot") { $("boot-screen").classList.add("hidden"); $("app").classList.remove("hidden"); printHTML(MOTD.replace(/\n/g, "<br>")); }
else runBoot();
const crtOn = $("crt-on");
if (crtOn) crtOn.addEventListener("animationend", () => { crtOn.style.display = "none"; });
