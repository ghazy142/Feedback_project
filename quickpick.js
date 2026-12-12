// ============================================================
// QUICK PICKS
// Ready-made choices so trainers can build a report by tapping
// instead of typing. Everything picked here is turned into
// sentences with the student's name and pronoun, and added to the
// report next to anything the trainer types in the free-text boxes.
// Loaded after script.js and uses its functions.
// ============================================================

(function () {
  const $ = (id) => document.getElementById(id);

  // ---------- pronouns & name ----------
  let pronoun = "he";

  function firstName() {
    const n = (studentNameInput.value || "").trim();
    return n ? n.split(/\s+/)[0] : "The student";
  }

  function fill(text) {
    const he = pronoun === "she";
    const map = {
      "{Name}": firstName(),
      "{He}": he ? "She" : "He",
      "{he}": he ? "she" : "he",
      "{him}": he ? "her" : "him",
      "{his}": he ? "her" : "his",
      "{His}": he ? "Her" : "His",
      "{himself}": he ? "herself" : "himself",
    };
    return text.replace(/\{(Name|He|he|him|his|His|himself)\}/g, (m) => map[m]);
  }

  // ---------- performance rows ----------
  const ROWS = [
    { key: "engagement", label: "Engagement", options: [
      ["Very engaged", "{he} is very engaged in class and takes an active part in every activity."],
      ["Engaged", "{he} takes part in class activities and stays focused most of the time."],
      ["Needs encouragement", "{he} needs some encouragement to stay focused and take part in activities."],
      ["Low motivation", "{he} showed little motivation during most sessions and needed frequent prompting to stay on task."],
    ]},
    { key: "understanding", label: "Understanding", options: [
      ["Learns quickly", "{he} understands new concepts quickly and applies them on {his} own."],
      ["With some guidance", "{he} understands new concepts with a little guidance and completes the tasks in class."],
      ["Step by step", "when a concept is explained to {him} step by step, {he} understands it and can complete the task in class."],
      ["Needs more time", "{he} needs more time and repetition to understand new concepts."],
    ]},
    { key: "homework", label: "Homework", options: [
      ["Always done", "{he} completes {his} home assignments regularly and on time."],
      ["Mostly done", "{he} completes most of {his} home assignments."],
      ["Sometimes", "{he} completes some of {his} home assignments; doing them every week would help a lot."],
      ["Rarely done", "most home assignments were not completed."],
    ]},
    { key: "punctuality", label: "Punctuality", options: [
      ["Always on time", "{he} always arrives on time and is ready to start."],
      ["Sometimes late", "{he} sometimes arrives late and misses the start of the session."],
      ["Often late", "on several occasions {he} joined the session late, which meant {he} missed the explanation of the new topic."],
      ["Missed sessions", "{he} missed several sessions, which left some gaps in the topics covered."],
    ]},
    { key: "behaviour", label: "Behaviour", options: [
      ["Respectful & helpful", "{he} is polite, respectful and helps classmates when they get stuck."],
      ["Good", "{he} behaves well and follows the class rules."],
      ["Easily distracted", "{he} gets distracted easily and needs reminders to focus on the task."],
      ["Needs reminders", "{he} needs regular reminders to follow the class rules."],
    ]},
    { key: "creativity", label: "Creativity", options: [
      ["Own ideas", "{he} likes to add {his} own ideas and features to the projects."],
      ["Follows examples", "{he} follows the examples well; adding {his} own ideas is the next step."],
      ["Needs ideas", "{he} needs help coming up with {his} own ideas for the projects."],
    ]},
  ];

  const picked = {}; // key -> option index

  function buildRows() {
    const host = $("pickRows");
    host.innerHTML = "";
    ROWS.forEach((row) => {
      const wrap = document.createElement("div");
      wrap.className = "pick-row";
      const name = document.createElement("span");
      name.className = "pick-name";
      name.id = `pick-${row.key}`;
      name.textContent = row.label;
      const chips = document.createElement("div");
      chips.className = "chips";
      chips.setAttribute("role", "radiogroup");
      chips.setAttribute("aria-labelledby", name.id);
      row.options.forEach(([text], i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "chip";
        b.textContent = text;
        b.setAttribute("role", "radio");
        b.setAttribute("aria-checked", "false");
        b.addEventListener("click", () => {
          picked[row.key] = picked[row.key] === i ? undefined : i;
          syncRow(row.key, chips);
          refresh();
        });
        chips.appendChild(b);
      });
      wrap.append(name, chips);
      host.appendChild(wrap);
    });
  }

  function syncRow(key, chips) {
    [...chips.children].forEach((c, i) => c.setAttribute("aria-checked", String(picked[key] === i)));
  }

  function syncAllRows() {
    document.querySelectorAll("#pickRows .pick-row").forEach((wrap, r) => {
      syncRow(ROWS[r].key, wrap.querySelector(".chips"));
    });
  }

  // ---------- course topics (strong / needs practice) ----------
  const strong = new Set();
  const weak = new Set();

  function currentTopics() {
    return [...document.querySelectorAll("#previewCovered li")]
      .map((li) => {
        const t = li.querySelector(".r-topic");
        return t ? t.firstChild.textContent.trim() : "";
      })
      .filter(Boolean)
      .filter((t, i, a) => a.indexOf(t) === i);
  }

  // One chip per topic; each tap cycles: not set -> strong -> needs practice -> not set
  function buildTopics() {
    const topics = currentTopics();
    [strong, weak].forEach((set) => [...set].forEach((t) => { if (!topics.includes(t)) set.delete(t); }));
    $("topicsBox").hidden = topics.length === 0;
    const host = $("topicsChips");
    host.innerHTML = "";
    topics.forEach((t) => {
      const state = strong.has(t) ? "strong" : weak.has(t) ? "weak" : "none";
      const b = document.createElement("button");
      b.type = "button";
      b.className = "chip small topic " + state;
      b.textContent = (state === "strong" ? "✓ " : state === "weak" ? "↻ " : "") + t;
      b.setAttribute("aria-label", `${t}: ${state === "strong" ? "strong" : state === "weak" ? "needs more practice" : "not marked"}`);
      b.addEventListener("click", () => {
        if (state === "none") strong.add(t);
        else if (state === "strong") { strong.delete(t); weak.add(t); }
        else weak.delete(t);
        buildTopics();
        refresh();
      });
      host.appendChild(b);
    });
  }

  function listJoin(items) {
    const l = items.map((t) => t.charAt(0).toLowerCase() === t.charAt(0) ? t : (/^[A-Z][a-z]/.test(t) && !/^(Micro|MIT|Scoolcode|Python|Unity|Godot|LEGO|Kodu|Bee|Spike|WeDo|Minecraft|Canva|Krita|Tinkercad|AI)\b/.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t));
    if (l.length <= 1) return l.join("");
    return l.slice(0, -1).join(", ") + " and " + l[l.length - 1];
  }

  function topicsLine() {
    const s = [...strong], w = [...weak];
    if (!s.length && !w.length) return "";
    const parts = [];
    if (s.length) parts.push(`{he} is confident with ${listJoin(s)}`);
    if (w.length) parts.push(`{he} needs more practice with ${listJoin(w)}`);
    return "Key topics: " + fill(parts.join("; ") + ".");
  }

  // ---------- opening paragraph ----------
  const OPENINGS = {
    excellent: "{Name} is an excellent student. {He} is curious, works with confidence and often goes beyond the class tasks.",
    verygood: "{Name} is a very good student. {He} understands new topics quickly and takes an active part in class.",
    good: "{Name} is making good, steady progress. {He} works well in class and is building a solid base in the course topics.",
    capable: "{Name} is capable. When a concept is explained to {him} directly, {he} understands it and can complete the task in class. However, {his} overall performance was limited by the following:",
    struggling: "{Name} is finding some of the course material challenging. With regular practice and support, {he} can build a stronger base in the core topics.",
  };

  // ---------- level of mastery ----------
  const BANDS = [
    [9, "Excellent understanding of the course material; works on {his} own and adds {his} own ideas."],
    [7, "Good understanding of the course material; applies new concepts with little help."],
    [5, "Understands new material with direct guidance; some core topics are not yet secure."],
    [3, "Needs support with most core topics; regular practice is needed."],
    [1, "Has not yet understood the core topics of this level; needs a lot of practice."],
  ];
  let autoComment = "";

  function buildMastery() {
    const host = $("masteryPicker");
    host.innerHTML = "";
    for (let i = 1; i <= 10; i++) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "cell";
      b.setAttribute("role", "radio");
      b.setAttribute("aria-label", `${i} out of 10`);
      b.textContent = i;
      b.addEventListener("click", () => setScore(masteryScoreSelect.value === String(i) ? "" : String(i)));
      host.appendChild(b);
    }
    syncMastery();
  }

  function setScore(v) {
    masteryScoreSelect.value = v;
    const c = masteryCommentInput.value.trim();
    if (!c || c === autoComment) {
      const band = v ? BANDS.find(([min]) => Number(v) >= min) : null;
      autoComment = band ? fill(band[1]) : "";
      masteryCommentInput.value = autoComment;
    }
    syncMastery();
    refresh();
  }

  function syncMastery() {
    const v = Number(masteryScoreSelect.value) || 0;
    [...$("masteryPicker").children].forEach((b, i) => {
      b.classList.toggle("on", i < v);
      b.setAttribute("aria-checked", String(i + 1 === v));
    });
    $("masteryReadout").textContent = v ? `${v} / 10` : "No score";
  }

  // ---------- recommendations ----------
  const RECS = [
    { key: "next", finalOnly: true, title: "Next course" },
    { key: "practice", title: "Home practice", text: "rebuilding the class projects on MyLogiscool for 20–30 minutes a week will strengthen what {he} learns in class." },
    { key: "revision", title: "Revision", text: "" },
    { key: "homework", title: "Homework", text: "completing the weekly assignments, even briefly, will have a big impact on {his} progress." },
    { key: "punctuality", title: "Punctuality", text: "arriving on time is important, because each session starts with the explanation of the new concept." },
    { key: "projects", title: "Own projects", text: "building a small game or project from {his} own idea will grow {his} creativity and confidence." },
    { key: "family", title: "Family support", text: "asking {him} to show {his} projects at home will keep {him} motivated and proud of {his} work." },
  ];
  const recOn = new Set();
  let nextReason = "ready";

  function revisionText() {
    const w = [...weak];
    return `practising ${w.length ? listJoin(w) : "the topics covered in class"} at home will help {him} feel more confident.`;
  }

  function nextCourseOptions() {
    const sel = $("nextCourse");
    if (!sel || sel.options.length) return;
    [...courseSelect.querySelectorAll("option")].forEach((o) => {
      const opt = document.createElement("option");
      opt.value = o.textContent.trim();
      opt.textContent = o.textContent.trim();
      sel.appendChild(opt);
    });
  }

  // 161 -> 162, 211 -> 212, 431 -> 432 … when that course exists
  function suggestNext() {
    const sel = $("nextCourse");
    const cur = courseSelect.options[courseSelect.selectedIndex];
    if (!sel || !cur) return;
    const m = cur.textContent.trim().match(/^(\d{3})/);
    if (!m) return;
    const want = String(Number(m[1]) + 1);
    const sameFamily = cur.parentElement.tagName === "OPTGROUP";
    const all = [...courseSelect.querySelectorAll("option")].filter((o) => o.textContent.trim().startsWith(want + " "));
    const match = all.find((o) => (o.parentElement.tagName === "OPTGROUP") === sameFamily) || all[0];
    if (match) sel.value = match.textContent.trim();
  }

  function buildRecs() {
    const host = $("recList");
    host.innerHTML = "";
    const isFinal = feedbackTypeSelect.value === "final";
    RECS.forEach((r) => {
      if (r.finalOnly && !isFinal) return;
      const row = document.createElement("div");
      row.className = "rec";
      const id = `rec-${r.key}`;
      const box = document.createElement("input");
      box.type = "checkbox";
      box.id = id;
      box.checked = recOn.has(r.key);
      box.addEventListener("change", () => {
        if (box.checked) recOn.add(r.key); else recOn.delete(r.key);
        row.classList.toggle("on", box.checked);
        refresh();
      });
      const lab = document.createElement("label");
      lab.htmlFor = id;
      const t = document.createElement("b");
      t.textContent = r.title;
      const p = document.createElement("span");
      p.textContent = r.key === "next" ? "Suggest the next course" :
        r.key === "revision" ? "Practise the topics marked “needs more practice”" :
        fill(r.text).replace(/^./, (c) => c.toUpperCase());
      lab.append(t, p);
      row.append(box, lab);
      row.classList.toggle("on", box.checked);

      if (r.key === "next") {
        const extra = document.createElement("div");
        extra.className = "rec-extra";
        extra.innerHTML = `
          <select id="nextCourse" aria-label="Next course"></select>
          <div class="seg seg-small" role="radiogroup" aria-label="Why this course" id="reasonSeg">
            <button type="button" role="radio" data-value="ready">Ready to move on</button>
            <button type="button" role="radio" data-value="strengthen">Strengthen first</button>
          </div>`;
        row.appendChild(extra);
      }
      host.appendChild(row);
    });

    if ($("nextCourse")) {
      nextCourseOptions();
      suggestNext();
      $("nextCourse").addEventListener("change", () => { recOn.add("next"); $("rec-next").checked = true; $("rec-next").closest(".rec").classList.add("on"); refresh(); });
      segment($("reasonSeg"), nextReason, (v) => { nextReason = v; recOn.add("next"); $("rec-next").checked = true; $("rec-next").closest(".rec").classList.add("on"); refresh(); });
    }
  }

  function recLines() {
    const out = [];
    const isFinal = feedbackTypeSelect.value === "final";
    RECS.forEach((r) => {
      if (!recOn.has(r.key) || (r.finalOnly && !isFinal)) return;
      if (r.key === "next") {
        const raw = $("nextCourse") ? $("nextCourse").value : "";
        if (!raw) return;
        // "212 - Blox Advanced normal 2" -> "212 (Blox Advanced normal 2)"
        const c = raw.replace(/^(\d{3}) - (.+)$/, "$1 ($2)");
        out.push(`Next course: ${c}. ` + fill(nextReason === "ready"
          ? `{Name} is ready for ${c}, where {he} will build on what {he} learned in this course.`
          : `We recommend that {Name} continues with ${c} to strengthen the core topics before moving on to a higher level.`));
        return;
      }
      const text = r.key === "revision" ? revisionText() : r.text;
      out.push(`${r.title}: ${fill(text)}`);
    });
    return out;
  }

  function pointLines() {
    const out = [];
    ROWS.forEach((row) => {
      const i = picked[row.key];
      if (i === undefined) return;
      out.push(`${row.label}: ${fill(row.options[i][1])}`);
    });
    const t = topicsLine();
    if (t) out.push(t);
    return out;
  }

  // ---------- segmented controls ----------
  function segment(host, value, onPick) {
    if (!host) return;
    const set = (v) => [...host.children].forEach((b) => b.setAttribute("aria-checked", String(b.dataset.value === v)));
    set(value);
    [...host.children].forEach((b) => b.addEventListener("click", () => { set(b.dataset.value); onPick(b.dataset.value); }));
    host._set = set;
  }

  // ---------- signer summary ----------
  function syncSigner() {
    $("signerName").textContent = trainerNameInput.value.trim() || "your name";
    const t = trainerTitleInput.value.trim();
    $("signerTitle").textContent = t ? `, ${t}` : "";
  }

  // ---------- wiring ----------
  function refresh() { updatePreview(); }

  window.QuickPick = {
    points: pointLines,
    recs: recLines,
    afterSections() { buildTopics(); },
  };

  segment($("pronounSeg"), pronoun, (v) => {
    pronoun = v;
    buildRecs();
    if (masteryCommentInput.value === autoComment && masteryScoreSelect.value) setScore(masteryScoreSelect.value);
    refresh();
  });

  segment($("typeSeg"), feedbackTypeSelect.value, (v) => {
    feedbackTypeSelect.value = v;
    feedbackTypeSelect.dispatchEvent(new Event("change"));
    buildRecs();
  });

  $("overviewStarter").addEventListener("change", (e) => {
    const k = e.target.value;
    if (!k) return;
    overviewInput.value = fill(OPENINGS[k]);
    e.target.value = "";
    refresh();
  });

  document.querySelectorAll("#lessonQuick button").forEach((b) => b.addEventListener("click", () => {
    lessonsFromInput.value = b.dataset.from;
    lessonsToInput.value = b.dataset.to;
    applyCourseSections();
    refresh();
  }));

  courseSelect.addEventListener("change", () => { suggestNext(); buildTopics(); });
  [lessonsFromInput, lessonsToInput].forEach((el) => el.addEventListener("input", () => { applyCourseSections(); buildTopics(); }));
  studentNameInput.addEventListener("input", () => {
    buildRecs();
    if (masteryCommentInput.value === autoComment && masteryScoreSelect.value) setScore(masteryScoreSelect.value);
  });
  trainerNameInput.addEventListener("input", syncSigner);
  trainerTitleInput.addEventListener("input", syncSigner);

  // Fill example: also pick some choices
  applyTemplateBtn.addEventListener("click", () => {
    if (studentNameInput.value.trim() === "Zeena Haque") { pronoun = "she"; $("pronounSeg")._set("she"); }
    Object.assign(picked, { engagement: 0, understanding: 1, homework: 1, behaviour: 0 });
    syncAllRows();
    const topics = currentTopics();
    if (topics[0]) strong.add(topics[0]);
    if (topics[2]) weak.add(topics[2]);
    buildTopics();
    if (!masteryScoreSelect.value) setScore("8"); else syncMastery();
    ["practice", "projects"].forEach((k) => recOn.add(k));
    buildRecs();
    refresh();
  });

  // Start new: clear every choice
  resetBtn.addEventListener("click", () => {
    Object.keys(picked).forEach((k) => delete picked[k]);
    strong.clear(); weak.clear(); recOn.clear();
    nextReason = "ready";
    autoComment = "";
    syncAllRows();
    $("typeSeg")._set("mid");
    pronoun = "he";
    $("pronounSeg")._set("he");
    syncMastery();
    buildRecs();
    buildTopics();
    refresh();
  });

  // ---------- start ----------
  buildRows();
  buildMastery();
  buildRecs();
  buildTopics();
  syncSigner();
  if (!trainerNameInput.value.trim()) $("signer").open = true;
  refresh();
})();
