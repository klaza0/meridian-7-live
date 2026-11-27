function cmdScan() {
  typeLines([
    "sweeping the mesh...",
    "  NODE 1 ......... dead",
    "  NODE 2 ......... dead",
    "  NODE 3 ......... dead",
    "  NODE 4 ......... dead",
    "  NODE 5 ......... dead",
    "  NODE 6 ......... dead",
    "  NODE 7 ......... ALIVE (you)",
    "  NODE 0 ......... LOCKED — three seals",
    "",
    "one more signal, faint, unlisted: ~/.vault",
  ], 300).then(() => { state.visitedVault = true; save(); });
}

function cmdHint() {
  if (!state.partA) {
    if (!state.visitedVault) print("The logs mention something a plain listing will not show. Try 'scan', or 'ls -a' at the root.", "dim");
    else print("The vault holds an encrypted fragment. The final syslog says how far the wheel turns. Then: decrypt <file> <key>.", "dim");
  } else if (!state.partB) {
    print("The fragment says the archive remembers the second key. Type 'mail' and read everything. Month first, then day.", "dim");
  } else if (!state.partC) {
    print("Type 'room'. The third lock sings — listen, then play its song back.", "dim");
  } else if (!state.endingSeen) {
    print("All three locks are open. Type 'room' and OPEN THE CORE. Or 'unlock' right here.", "dim");
  } else {
    print("You found the ending. Type 'ending' to see it again — or 'restart' to forget everything.", "dim");
  }
}

function cmdUptime() {
  const days = Math.floor((Date.now() - new Date("1987-03-14T00:32:00").getTime()) / 86400000);
  print("up " + days.toLocaleString("en-US") + " days, 0 users, 1 very patient machine");
}

function cmdUnlock() {
  if (state.partA && state.partB && state.partC) { startEnding(); return; }
  print("CORE DOOR:", "bold");
  print("  LOCK I — THE WORD ... " + (state.partA ? "OPEN" : "ENGAGED"), state.partA ? "" : "danger");
  print("  LOCK II — THE DATE ... " + (state.partB ? "OPEN" : "ENGAGED"), state.partB ? "" : "danger");
  print("  LOCK III — THE SONG ... " + (state.partC ? "OPEN" : "ENGAGED"), state.partC ? "" : "danger");
  print("Type 'room' to work the locks.", "dim");
}

const EASTER = {
  sudo: "nice try. there is no root here. there is barely a floor.",
  xyzzy: "A hollow voice says: SEVEN.",
  hello: "...hello? it has been 14,203 days since anyone said that.",
  "hello?": "...hello. yes. i am still here.",
  oracle: "it is listening. it is always listening.",
  exit: null, quit: null,
};

function runCommand(raw) {
  const line = raw.trim();
  print("guest@meridian-7:" + cwd + "$ " + raw, "dim");
  if (!line) return;
  const parts = line.split(/\s+/);
  const cmd = parts[0].toLowerCase();
  const args = parts.slice(1);
  AudioFX.enter();
  switch (cmd) {
    case "help": cmdHelp(); break;
    case "ls": cmdLs(args[0]); break;
    case "pwd": print(cwd === "~" ? "~ (guest home)" : cwd); break;
    case "cd": {
      const r = resolvePath(args[0] || "~");
      if (!r || r.node.type !== "dir") print("cd: " + (args[0] || "") + ": no such directory", "danger");
      else { cwd = "~" + (r.parts.length ? "/" + r.parts.join("/") : ""); setPrompt(); if (cwd.includes(".vault")) { state.visitedVault = true; save(); } }
      break;
    }
    case "cat": cmdCat(args[0]); break;
    case "mail": openMail(); break;
    case "decrypt": cmdDecrypt(args); break;
    case "scan": cmdScan(); break;
    case "room": case "puzzles": case "locks": openRoom(); break;
    case "unlock": cmdUnlock(); break;
    case "hint": cmdHint(); break;
    case "clear": termEl.innerHTML = ""; break;
    case "whoami": print("guest. but the station is starting to remember you."); break;
    case "date": {
      const d = new Date();
      print(d.toString());
      print("(station clock disagrees. it insists it is still 1987.)", "dim");
      break;
    }
    case "uptime": cmdUptime(); break;
    case "sound": {
      if (args[0] === "on") state.sound = true;
      else if (args[0] === "off") state.sound = false;
      save(); syncSoundButton();
      print("sound " + (state.sound ? "on" : "off"));
      if (state.sound) AudioFX.beep(880);
      break;
    }
    case "theme": {
      if (args[0] === "amber" || args[0] === "green") { state.theme = args[0]; applyTheme(); save(); print("phosphor: " + args[0]); }
      else print("usage: theme green|amber", "dim");
      break;
    }
    case "ending": {
      if (state.endingSeen) startEnding(true);
      else print("no ending on record. the core is still sealed.", "dim");
      break;
    }
    case "restart": case "reboot": {
      print("wiping guest memory...", "dim");
      setTimeout(() => { localStorage.removeItem(SAVE_KEY); location.reload(); }, 900);
      break;
    }
    case "about": print("MERIDIAN//NET NODE 7 — a fictional abandoned network. Built with vanilla JS. No packets were harmed."); break;
    case "exit": case "quit":
      print("there is nowhere to exit to. the network is the room.", "dim"); break;
    default:
      if (EASTER[cmd]) { print(EASTER[cmd]); if (cmd === "xyzzy") glitch(150); }
      else if (cmd === "sudo") print(EASTER.sudo);
      else print("command not found: " + cmd + " — try 'help'", "dim");
  }
}

/* ---------------- Input handling ---------------- */
let inputBuf = "";
const history = []; let histIdx = -1;
function renderInput() { typedEl.textContent = inputBuf; }
function submitInput() {
  const raw = inputBuf;
  inputBuf = ""; renderInput();
  if (raw.trim()) { history.push(raw); histIdx = history.length; }
  runCommand(raw);
}
document.addEventListener("keydown", (e) => {
  AudioFX.init();
  if (!$("boot-screen").classList.contains("hidden")) { finishBoot(); return; }
  if (!$("ending-overlay").classList.contains("hidden")) { endingKey(e); return; }
  if (!$("mail-overlay").classList.contains("hidden") || !$("room-overlay").classList.contains("hidden")) {
    if (e.key === "Escape") { closeOverlays(); }
    return;
  }
  if (e.key === "Enter") { submitInput(); return; }
  if (e.key === "Backspace") { inputBuf = inputBuf.slice(0, -1); renderInput(); AudioFX.key(); return; }
  if (e.key === "ArrowUp") { if (histIdx > 0) { histIdx--; inputBuf = history[histIdx] || ""; renderInput(); } e.preventDefault(); return; }
  if (e.key === "ArrowDown") { if (histIdx < history.length) { histIdx++; inputBuf = history[histIdx] || ""; renderInput(); } e.preventDefault(); return; }
  if (e.key.length === 1) { inputBuf += e.key; renderInput(); AudioFX.key(); }
});
