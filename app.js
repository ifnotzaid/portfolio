// Portfolio interactions. No dependencies.

const ADS = [
  {
    id: "kings-bad-day", t: 3.2, title: "King's Bad Day", dur: "0:29", tags: ["Story", "Animation"],
    line: "A Pixar-style King fixes a crack, falls and floods the hall: \"help?\"",
    tests: "Whether a story-first King-in-peril hook in the brand's own style holds attention longer than a gameplay-first open.",
    made: "King kept on-model with references cut from the game's own art, animated with MAGI-2, then real gameplay.",
  },
  {
    id: "royal-jingle", t: 6, title: "Royal Jingle", dur: "0:24", tags: ["Music", "Lip-sync"],
    line: "The King sings an original jingle; gameplay cuts land on the beat.",
    tests: "Whether a sound-led, repeatable earworm lifts completion and brand recall with sound on.",
    made: "Original jingle (ElevenLabs Music), King lip-synced to the verse, cuts placed with Whisper word timestamps. A glitched spin was regenerated with first/last-frame control.",
  },
  {
    id: "help-me", t: 2.5, title: "King \"Help me\"", dur: "0:26", tags: ["Live action", "Hook test"],
    line: "A live-action King trapped in a glass cell as the water rises.",
    tests: "Whether the proven \"save the King\" peril still works in live action and feels new next to animated competitors.",
    made: "Live-action hook generated from text, then a shared gameplay body, so only the hook changes between ads.",
  },
  {
    id: "phone-steal", t: 4, title: "2 AM Phone Steal", dur: "0:26", tags: ["UGC", "Hook test"],
    line: "\"One more level.\" Then his partner grabs the phone and keeps playing.",
    tests: "Whether relatable can't-stop-playing humour converts casual players at a lower CPI.",
    made: "A real game screenshot as the reference so the phone shows Royal Match. Regenerated until the swipes looked like real play.",
  },
];

const FILMS = [
  {
    id: "bt-paris", t: 12.8, title: "Paris", dur: "0:23", tags: ["French", "Brand film"],
    line: "\"I'm never late. Others arrive. Me... I make an entrance.\"",
    tests: "A French-language luxury mood for the brand, beyond the Gulf market: confidence, arrival, Paris at night.",
    made: "One recurring model across every shot, from the watch and earring close-ups to the car door and the walk-up, with wet-cobblestone night lighting matched shot to shot.",
  },
  {
    id: "bt-desert", t: 2.5, title: "Desert", dur: "0:43", tags: ["Arabic", "Brand film"],
    line: "A rider, a vintage car, a Bedouin tent, and the stones laid out on the sand.",
    tests: "Premium brand storytelling for Gulf audiences, with recurring characters across shots.",
    made: "Shot-by-shot scripts with reference images of the real pieces, matched golden-hour lighting, Arabic voice lines with English subtitles.",
  },
  {
    id: "bt-sea", t: 2.5, title: "Sea", dur: "0:30", tags: ["Arabic", "Brand film"],
    line: "A pearl diver goes under; a dhow at sunset; pearls passed hand to hand.",
    tests: "A heritage story (pearl diving) that ties the product to the region.",
    made: "Underwater and surface shots kept consistent in character and colour, ending on the logo card.",
  },
  {
    id: "bt-night", t: 1, title: "Night", dur: "0:30", tags: ["Arabic", "Brand film"],
    line: "A fortress under the Milky Way, an amethyst geode, a moonstone pendant.",
    tests: "A night-sky mood for the moonstone and amethyst pieces.",
    made: "Night scenes with lantern and starlight, product close-ups matched to the real stones, logo resolved against the stars.",
  },
];

const ALL = [...ADS, ...FILMS];
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
const pad = (n) => String(n).padStart(2, "0");
const clock = (t) => `${pad(Math.floor(t / 60))}:${pad(Math.floor(t % 60))}`;

// cards

function card(item, i) {
  const el = document.createElement("article");
  el.className = "card reveal";
  el.innerHTML = `
    <button class="card__btn" type="button" aria-label="Watch ${item.title}">
      <div class="card__frame">
        <img src="media/${item.id}.jpg?v=2" alt="" loading="lazy" decoding="async" width="540" height="960">
        <video muted loop playsinline preload="none"></video>
        <div class="card__shade"></div>
        <div class="card__top"><span>${pad(i + 1)}</span><span class="card__tc">00:00</span></div>
        <div class="card__bottom"><span>${item.dur}</span><span class="card__play"></span></div>
        <div class="card__bar"></div>
      </div>
    </button>
    <div class="card__meta">
      <h3>${item.title}</h3>
      <p>${item.line}</p>
      <div class="tags">${item.tags.map((t) => `<span class="tag">${t}</span>`).join("")}</div>
    </div>`;

  const frame = $(".card__frame", el);
  const video = $("video", el);
  const tc = $(".card__tc", el);
  const bar = $(".card__bar", el);

  // start on the cover frame and only swap once a real frame is drawn, so there is no jump
  // the video waits on the cover frame, so showing it never jumps
  let wanted = false;
  const go = () => {
    if (!wanted) return;
    el.classList.add("is-playing");
    video.play().catch(() => {});
  };
  const start = () => {
    wanted = true;
    if (video.src) return go();
    video.addEventListener("loadedmetadata", () => (video.currentTime = item.t), { once: true });
    video.addEventListener("seeked", go, { once: true });
    video.preload = "auto";
    video.src = `media/${item.id}.mp4`;
  };
  const stop = () => {
    wanted = false;
    video.pause();
    el.classList.remove("is-playing");
    // rewind to the cover frame once the fade out is done
    setTimeout(() => { if (!wanted && video.readyState) video.currentTime = item.t; }, 400);
  };

  video.addEventListener("timeupdate", () => {
    tc.textContent = clock(video.currentTime);
    if (video.duration) bar.style.setProperty("--p", video.currentTime / video.duration);
  });

  if (finePointer) {
    el.addEventListener("pointerenter", start);
    el.addEventListener("pointerleave", () => {
      stop();
      frame.style.setProperty("--rx", "0deg");
      frame.style.setProperty("--ry", "0deg");
    });
    if (!reduced) {
      el.addEventListener("pointermove", (e) => {
        const r = frame.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        frame.style.setProperty("--mx", `${x * 100}%`);
        frame.style.setProperty("--my", `${y * 100}%`);
        frame.style.setProperty("--ry", `${(x - 0.5) * 7}deg`);
        frame.style.setProperty("--rx", `${(0.5 - y) * 7}deg`);
      });
    }
  } else {
    // on touch, preview whichever card is in the middle of the carousel
    new IntersectionObserver(([e]) => (e.intersectionRatio > 0.75 ? start() : stop()), { threshold: [0, 0.75] }).observe(el);
  }

  $(".card__btn", el).addEventListener("click", () => openViewer(ALL.indexOf(item)));
  return el;
}

ADS.forEach((a, i) => $("#adGrid").append(card(a, i)));
FILMS.forEach((f, i) => $("#filmGrid").append(card(f, i)));

// viewer

const viewer = $("#viewer");
const vVideo = $("#viewerVideo");
const playBtn = $("#viewerPlay");
const fill = $("#scrubFill");
const scrub = $("#scrub");
let current = 0;

// prev/next stay inside the section the video belongs to
const group = (i) => (i < ADS.length ? [0, ADS.length - 1] : [ADS.length, ALL.length - 1]);

function step(d) {
  const [lo, hi] = group(current);
  const i = current + d;
  if (i >= lo && i <= hi) show(i);
}

function show(i) {
  current = i;
  const item = ALL[current];
  const isAd = current < ADS.length;
  const [lo, hi] = group(current);
  $("#vPrev").disabled = current === lo;
  $("#vNext").disabled = current === hi;
  vVideo.src = `media/${item.id}.mp4`;
  $("#vIdx").textContent = `${isAd ? "Spec ad" : "Brand film"} ${pad((isAd ? current : current - ADS.length) + 1)}`;
  $("#vTitle").textContent = item.title;
  $("#vMeta").textContent = `${item.dur} · 9:16 · ${item.tags.join(" · ")}`;
  $("#vDetails").innerHTML = `<div><dt>${isAd ? "What it tests" : "Brief"}</dt><dd>${item.tests}</dd></div><div><dt>How it was made</dt><dd>${item.made}</dd></div>`;
  fill.style.transform = "scaleX(0)";
  vVideo.play().catch(() => playBtn.classList.add("is-paused"));
}

function openViewer(i) {
  $$(".card video").forEach((v) => v.pause());
  heroVideo.pause();
  vVideo.muted = false;
  $("#vMute").textContent = "sound on";
  viewer.showModal();
  show(i);
}

function closeViewer() {
  vVideo.pause();
  vVideo.removeAttribute("src");
  vVideo.load();
  if (viewer.open) viewer.close();
  if (heroInView) heroVideo.play().catch(() => {});
}

const toggle = () => (vVideo.paused ? vVideo.play() : vVideo.pause());
const mute = () => {
  vVideo.muted = !vVideo.muted;
  $("#vMute").textContent = vVideo.muted ? "sound off" : "sound on";
};

vVideo.addEventListener("play", () => playBtn.classList.remove("is-paused"));
vVideo.addEventListener("pause", () => playBtn.classList.add("is-paused"));
vVideo.addEventListener("ended", () => (current === group(current)[1] ? playBtn.classList.add("is-paused") : step(1)));
vVideo.addEventListener("loadedmetadata", () => ($("#vDur").textContent = clock(vVideo.duration)));
vVideo.addEventListener("timeupdate", () => {
  if (!vVideo.duration) return;
  const p = vVideo.currentTime / vVideo.duration;
  fill.style.transform = `scaleX(${p})`;
  scrub.setAttribute("aria-valuenow", Math.round(p * 100));
  $("#vTc").textContent = clock(vVideo.currentTime);
});

playBtn.addEventListener("click", toggle);
$("#vPrev").addEventListener("click", () => step(-1));
$("#vNext").addEventListener("click", () => step(1));
$("#vMute").addEventListener("click", mute);
$("#viewerClose").addEventListener("click", closeViewer);
viewer.addEventListener("cancel", (e) => { e.preventDefault(); closeViewer(); });
viewer.addEventListener("click", (e) => { if (e.target === viewer) closeViewer(); });

// drag to seek
const seek = (e) => {
  const r = scrub.getBoundingClientRect();
  const p = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
  if (vVideo.duration) vVideo.currentTime = p * vVideo.duration;
};
scrub.addEventListener("pointerdown", (e) => {
  scrub.setPointerCapture(e.pointerId);
  seek(e);
  scrub.addEventListener("pointermove", seek);
});
scrub.addEventListener("pointerup", () => scrub.removeEventListener("pointermove", seek));

// keyboard

const keys = $("#keys");
document.addEventListener("keydown", (e) => {
  if (e.target.closest?.("input, textarea") || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === "?") { keys.open ? keys.close() : keys.showModal(); return; }
  if (!viewer.open) return;
  if (e.key === " " || e.key === "k") { e.preventDefault(); toggle(); }
  else if (e.key === "ArrowRight") step(1);
  else if (e.key === "ArrowLeft") step(-1);
  else if (e.key === "m") mute();
});
keys.addEventListener("click", (e) => { if (e.target === keys) keys.close(); });

// hero monitor: plays while visible, SMPTE timecode at 30 fps

const heroVideo = $("#heroVideo");
const heroTc = $("#heroTc");
// begin on the poster frame (the fall) so the first play does not jump
const heroStart = () => (heroVideo.currentTime = 3.2);
if (heroVideo.readyState >= 1) heroStart();
else heroVideo.addEventListener("loadedmetadata", heroStart, { once: true });
let heroInView = false;
new IntersectionObserver(([e]) => {
  heroInView = e.isIntersecting;
  if (heroInView && !viewer.open) heroVideo.play().catch(() => {});
  else heroVideo.pause();
}, { threshold: 0.3 }).observe(heroVideo);

(function tick() {
  const t = heroVideo.currentTime;
  heroTc.textContent = `00:${pad(Math.floor(t / 60))}:${pad(Math.floor(t % 60))}:${pad(Math.floor((t % 1) * 30))}`;
  requestAnimationFrame(tick);
})();

// istanbul clock

const clockEl = $("#clock");
const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Istanbul", hour: "2-digit", minute: "2-digit" });
const setClock = () => (clockEl.textContent = fmt.format(new Date()));
setClock();
setInterval(setClock, 10000);

// reveals, counters, flow line, active nav

const countUp = (el) => {
  const to = Number(el.dataset.count);
  if (reduced) { el.textContent = to.toLocaleString("en-US"); return; }
  const t0 = performance.now();
  const step = (now) => {
    const p = Math.min(1, (now - t0) / 1400);
    el.textContent = Math.round(to * (1 - Math.pow(1 - p, 4))).toLocaleString("en-US");
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};

const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("is-in");
    $$("[data-count]", e.target).forEach(countUp);
    io.unobserve(e.target);
  });
}, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });

$$(".reveal, .flow").forEach((el, i) => {
  if (el.classList.contains("card")) el.style.transitionDelay = `${(i % 4) * 70}ms`;
  io.observe(el);
});

const links = $$(".bar__nav a");
const navIo = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) links.forEach((a) => a.classList.toggle("is-active", a.hash === `#${e.target.id}`));
  });
}, { rootMargin: "-45% 0px -50% 0px" });
$$("section[id]").forEach((s) => navIo.observe(s));

const bar = $(".bar");
addEventListener("scroll", () => bar.classList.toggle("is-scrolled", scrollY > 8), { passive: true });

// magnetic buttons

if (finePointer && !reduced) {
  $$(".magnetic").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      el.style.transform = `translate(${x * 0.18}px, ${y * 0.28}px)`;
    });
    el.addEventListener("pointerleave", () => {
      el.style.transition = "transform .5s cubic-bezier(.2,.7,.1,1), background .25s, color .25s, border-color .25s";
      el.style.transform = "";
      setTimeout(() => (el.style.transition = ""), 500);
    });
  });
}

// code tabs and copy

const toast = (msg) => {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("is-on");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => t.classList.remove("is-on"), 1800);
};

$$(".code__tabs [data-tab]").forEach((tab) => {
  tab.addEventListener("click", () => {
    $$(".code__tabs [data-tab]").forEach((t) => t.setAttribute("aria-selected", t === tab));
    $$(".code__body").forEach((p) => (p.hidden = p.dataset.panel !== tab.dataset.tab));
  });
});

$(".code__copy").addEventListener("click", async () => {
  const panel = $$(".code__body").find((p) => !p.hidden);
  await navigator.clipboard.writeText(panel.textContent);
  toast("Code copied");
});

$("#copyLink").addEventListener("click", async () => {
  await navigator.clipboard.writeText(location.href.split("#")[0]);
  toast("Link copied");
});

// page weight of the code itself, measured live

addEventListener("load", () => {
  document.documentElement.classList.add("is-loaded");
  const nav = performance.getEntriesByType("navigation")[0];
  const own = performance.getEntriesByType("resource").filter((r) => /\.(css|js)(\?|$)/.test(r.name) && r.name.startsWith(location.origin));
  const bytes = [nav, ...own].reduce((s, r) => s + (r?.encodedBodySize || 0), 0);
  if (bytes) $("#weight").textContent = `HTML + CSS + JS: ${(bytes / 1024).toFixed(1)} KB.`;
});

// start the headline as soon as fonts are ready, without waiting for video
document.fonts.ready.then(() => document.documentElement.classList.add("is-loaded"));
