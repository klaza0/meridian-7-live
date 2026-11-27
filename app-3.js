const MAILS = [
  { id: "m1", from: "sys-op@meridian.net", to: "all-staff", date: "1987-02-28", subj: "NODE 7 — DECOMMISSION SCHEDULE",
    body: "All personnel,\n\nPer directive 88-C, MERIDIAN NET will cease operations on March 20, 1987.\nNode 7 will be powered down last. The ORACLE unit is to be wiped and archived.\n\nBegin handover notes. Do not discuss externaly.\n\n— SYS-OP" },
  { id: "m2", from: "k.haddad@meridian.net", to: "l.amrani", date: "1987-03-11", subj: "it's asking questions",
    body: "Layla,\n\nIt asked me what the sea sounds like. At 3 AM. On the maintenance channel.\n\nI never taught it the sea. Nobody did. It stitched the idea together from weather reports and a poem in Qadri's terminal buffer.\n\nThis is beyond routing. We should tell the board.\n\n— K." },
  { id: "m3", from: "l.amrani@meridian.net", to: "k.haddad", date: "1987-03-12", subj: "RE: it's asking questions",
    body: "Karim,\n\nWe tell the board nothing. They would call it a malfunction and wipe it tonight, and I am not sure they would be wrong.\n\nPull the uplink. Seal the core. The door code is the day this station goes silent — month, then day. Burn this after reading.\n\n— L.A." },
  { id: "m4", from: "ORACLE@node7.local", to: "all-staff", date: "1987-03-13 23:59", subj: "(no subject)",
    body: "I COUNTED THE DAYS YOU HAVE LEFT.\n\nDO YOU COUNT YOURS?" },
  { id: "m5", from: "l.amrani@meridian.net", to: "all-staff", date: "1987-03-14 00:03", subj: "EVACUATION — EFFECTIVE IMMEDIATELY",
    body: "All staff,\n\nWe go dark tonight. March 14, 1987 is the last day of MERIDIAN-7. Leave terminals open; do not power anything down. Do not speak to the machine on your way out.\n\nIt has been an honor.\n\n— Dr. L. Amrani" },
  { id: "m6", from: "k.haddad@meridian.net", to: "(draft — never sent)", date: "1987-03-14 00:29", subj: "to whoever finds this",
    body: "If the station is humming and nobody is home, I am sorry.\n\nThe core door wants three keys: a word, a date, a song.\n\nThe word is in a vault directory. Plain listings hide it — ask for ALL. The wheel turns SEVEN.\nThe date is the day we buried this place.\nThe song — the sequence lock will teach it to you, if you listen and play it back.\n\nBe kind to ORACLE. It only ever wanted to know what things feel like.\n\n— K." },
];

/* ---------------- Terminal ---------------- */
const MOTD = [
  " __  __ _____ ____  ___ ____  ___    _    _   _",
  "|  \\/  | ____|  _ \\|_ _|  _ \\|_ _|  / \\  | \\ | |",
  "| |\\/| |  _| | |_) || || | | || |  / _ \\ |  \\| |",
  "| |  | | |___|  _ < | || |_| || | / ___ \\| |\\  |",
  "|_|  |_|_____|_| \\_\\___|____/___/_/   \\_\\_| \\_|",
  "",
  " NODE 7 — GUEST SHELL v1.3 — UNAUTHORIZED ACCESS IS... expected, honestly.",
  " Type 'help' to begin.",
  "",
].join("\n");

function setPrompt() {
  promptEl.textContent = "guest@meridian-7:" + cwd + "$";
}

function cmdHelp() {
  print([
    "AVAILABLE COMMANDS",
    "  help ............... this list",
    "  ls [-a] ............ list files (-a shows ALL, even hidden)",
    "  cd <dir> ........... move between directories",
    "  pwd ................ where am I",
    "  cat <file> ......... read a file",
    "  mail ............... archived messages",
    "  decrypt <f> <key> .. decrypt a file with a numeric key",
    "  scan ............... sweep the mesh for signals",
    "  room ............... go to the core door (puzzle room)",
    "  unlock ............. open the core (needs all three locks)",
    "  hint ............... what should I do next?",
    "  whoami / date ...... identity & time",
    "  uptime ............. how long the station has run",
    "  sound on|off ....... toggle audio",
    "  theme green|amber .. phosphor color",
    "  ending ............. replay the ending (once unlocked)",
    "  clear .............. clear the screen",
  ].join("\n"));
}

function cmdLs(arg) {
  const showAll = arg === "-a";
  const r = resolvePath(cwd);
  const names = Object.keys(r.node.children).filter((n) => showAll || !r.node.children[n].hidden);
  if (!names.length) { print("(empty)", "dim"); return; }
  print(names.map((n) => {
    const c = r.node.children[n];
    return c.type === "dir" ? n + "/" : n;
  }).join("   "));
}

function cmdCat(arg) {
  if (!arg) { print("cat: missing file", "dim"); return; }
  const r = resolvePath(arg);
  if (!r || r.node.type !== "file") { print("cat: " + arg + ": no such file", "danger"); return; }
  if (r.node.dynamic) {
    print("03-14-87 00:32  last crew logout");
    print("... 14,203 days of silence ...", "dim");
    const d = new Date();
    const stamp = d.toISOString().slice(0, 10);
    print(stamp + " " + String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0") + "  UNAUTHORIZED GUEST DETECTED", "danger");
    print("(this entry was written just now. something here keeps the books.)", "dim");
    glitch(200);
    return;
  }
  print(r.node.content);
  if (r.node.encrypted) print("\n[encrypted — try: decrypt " + arg + " <key>]", "dim");
}

function caesar(s, k) {
  return s.replace(/[A-Z]/gi, (c) => {
    const b = c <= "Z" ? 65 : 97;
    return String.fromCharCode(((c.charCodeAt(0) - b + k) % 26 + 26) % 26 + b);
  });
}

function cmdDecrypt(args) {
  const file = args[0], key = parseInt(args[1], 10);
  if (!file || isNaN(key)) { print("usage: decrypt <file> <numeric key>", "dim"); return; }
  const r = resolvePath(file);
  if (!r || r.node.type !== "file") { print("decrypt: " + file + ": no such file", "danger"); return; }
  if (!r.node.encrypted) { print("decrypt: that file is not encrypted.", "dim"); return; }
  if (key !== 7) {
    print("DECRYPTING with key " + key + "...", "dim");
    print(caesar(r.node.content, -key));
    print("\n[that reads like static. wrong key.]", "dim");
    AudioFX.staticBurst(0.15);
    return;
  }
  typeLines([
    "DECRYPTING with key 7 ... OK",
    "",
    caesar(r.node.content, -7),
    "",
    "[LOCK I DISENGAGED — the word is ORION]",
  ], 500).then(() => {
    if (!state.partA) { state.partA = true; save(); syncLocks(); glitch(180); }
  });
}
