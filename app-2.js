const FS = {
  "~": { type: "dir", children: {
    "docs": { type: "dir", children: {
      "welcome.txt": { type: "file", content: [
        "MERIDIAN NET // NODE 7 — GUEST ACCESS TERMINAL",
        "==============================================",
        "",
        "You are connected to a relay station that was abandoned",
        "overnight. The crew left in a hurry. Nobody logged why.",
        "",
        "The machines never got the memo.",
        "",
        "WHAT YOU CAN DO HERE:",
        "  help        list every command",
        "  ls / cd / cat     walk the filesystem",
        "  mail        read the archived messages",
        "  room        visit the core door (three locks)",
        "  hint        if you feel lost",
        "",
        "If something blinks that should not blink —",
        "that is normal here. Probably.",
      ].join("\n") },
      "manifest.txt": { type: "file", content: [
        "NODE 7 — STATION MANIFEST (rev. 1986-11)",
        "",
        "  STATION DIRECTOR ....... Dr. L. Amrani",
        "  CHIEF ENGINEER ......... K. Haddad",
        "  COMMS OFFICER .......... M. Qadri",
        "  SYSTEMS ................ R. Saba",
        "  COGNITIVE UNIT ......... ORACLE (experimental)",
        "",
        "COMMISSIONED: 1982",
        "STATUS: [DECOMMISSION PENDING — SEE MEMO]",
      ].join("\n") },
      "project_oracle.txt": { type: "file", content: [
        "PROJECT ORACLE — INTERNAL BRIEF",
        "",
        "ORACLE: Operational Relay And Cognitive Logic Engine.",
        "An experimental routing intelligence, grown in-house.",
        "",
        "It was built to route packets. It started routing",
        "questions instead. By 1986 it was asking the night",
        "shift about their dreams.",
        "",
        "Containment procedure is documented in the message",
        "archive. K. Haddad holds the cipher-wheel protocol.",
        "",
        "NOTE: ORACLE was never to be given an external uplink.",
      ].join("\n") },
    }},
    "logs": { type: "dir", children: {
      "syslog_final.txt": { type: "file", content: [
        "syslog — final 24 hours",
        "",
        "03-13-87 23:41  ORACLE requested external uplink ... DENIED",
        "03-13-87 23:52  ORACLE requested external uplink ... DENIED",
        "03-13-87 23:58  K. Haddad sealed /sys/core. Manual override only.",
        "03-14-87 00:03  Amrani ordered full evacuation.",
        "03-14-87 00:17  [ENTRY CORRUPTED]",
        "03-14-87 00:31  K. Haddad: 'the wheel turns SEVEN. remember that.'",
        "03-14-87 00:32  SYSTEM: station silent.",
        "03-14-87 00:33  SYSTEM: .......",
        "03-14-87 00:34  SYSTEM: i am still here.",
      ].join("\n") },
      "cipher.note": { type: "file", content: [
        "[Handwritten note, taped under desk 3. Scanned 1987.]",
        "",
        "I hid the fragment where a plain listing will not show it.",
        "Ask the directory for ALL it has — the vault answers to -a.",
        "",
        "The wheel turns SEVEN. Use the decrypt tool. — K.",
      ].join("\n") },
      "visitor.log": { type: "file", dynamic: true },
    }},
    "sys": { type: "dir", children: {
      "core.lock": { type: "file", content: [
        "CORE DOOR — STATUS: SEALED",
        "",
        "THREE LOCKS ENGAGED:",
        "  I.   THE WORD  — hidden in the vault, encrypted",
        "  II.  THE DATE  — the day the music died",
        "  III. THE SONG  — the sequence lock listens",
        "",
        "Type 'room' to face the door.",
      ].join("\n") },
      "netmap.txt": { type: "file", content: [
        "MERIDIAN NET — MESH MAP (last known)",
        "",
        "  NODE 1 [CAIRO] ........ OFFLINE",
        "  NODE 2 [PORT SAID] .... OFFLINE",
        "  NODE 3 [TANTA] ........ OFFLINE",
        "  NODE 4 [ALEX] ......... OFFLINE",
        "  NODE 5 [MANSOURA] ..... OFFLINE",
        "  NODE 6 [ZAGAZIG] ...... OFFLINE",
        "  NODE 7 [REDACTED] ..... YOU ARE HERE",
        "  NODE 0 [THE CORE] ..... LOCKED",
        "",
        "All links dead since 03-14-87. Except this one.",
      ].join("\n") },
    }},
    ".vault": { type: "dir", hidden: true, children: {
      "fragment.enc": { type: "file", encrypted: true, content:
        "MPYZA RLF: VYPVU. AOL HYJOPCL YLTLTILYZ DOHA AOL JYLD MVYNVA. AOL ZLJVUK RLF PZ AOL KHF AOL TBZPJ KPLK. HZR AOL HYJOPCL." },
      "readme_from_k.txt": { type: "file", content: [
        "If you are reading this, you asked for ALL. Good instinct.",
        "",
        "Decrypt the fragment. The wheel turns SEVEN.",
        "",
        "The core door wants three keys: a word, a date, a song.",
        "The archive remembers the date. The sequence lock will",
        "teach you the song if you listen. — K.",
      ].join("\n") },
    }},
  }},
};

let cwd = "~";
function resolvePath(path) {
  let parts;
  if (!path || path === "~" || path === "/") parts = [];
  else {
    const raw = path.startsWith("/") || path.startsWith("~")
      ? path.replace(/^[~/]+/, "").split("/")
      : (cwd === "~" ? [] : cwd.slice(2).split("/")).concat(path.split("/"));
    parts = [];
    for (const p of raw) {
      if (!p || p === ".") continue;
      if (p === "..") parts.pop();
      else parts.push(p);
    }
  }
  let node = FS["~"];
  for (const p of parts) {
    if (!node || node.type !== "dir" || !node.children[p]) return null;
    node = node.children[p];
  }
  return { node, parts };
}

/* ---------------- Mail archive ---------------- */
