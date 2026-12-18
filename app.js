const S = window.SITE;
const $ = (id) => document.getElementById(id);
const TYPES = {
  talk: "Talks", video: "Videos", blog: "Posts", article: "Articles",
  community: "Community", code: "Code", mentoring: "Mentoring", podcast: "Podcast", other: "Other",
};
const SOURCES = { youtube: "YouTube", devto: "dev.to", linkedin_post: "LinkedIn", linkedin_article: "LinkedIn", linkedin_event: "LinkedIn", github: "GitHub", meetup: "Meetup", microsoft: "Microsoft" };
const state = { type: "all", year: "all", pillar: "all", q: "" };
const el = (tag, props = {}, ...kids) => {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...kids.filter(Boolean));
  return n;
};

const items = [...S.items].sort((a, b) => b.date.localeCompare(a.date));
const yearOf = (i) => i.date.slice(0, 4);
const fmt = (i) => i.dateApprox ? "Date to be confirmed" : new Date(i.date + "T00:00:00").toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });

$("name").textContent = S.name;
$("bio").textContent = S.bio;
$("year").textContent = new Date().getFullYear();
const LABELS = { linkedin: "LinkedIn", github: "GitHub", mvp: "Microsoft MVP", docker: "Docker Captains" };

const years = [...new Set(items.map(yearOf))];
const pillars = [...new Set(items.map((i) => i.pillar).filter((p) => p && p !== "Unassigned"))].sort();
const count = (...t) => items.filter((i) => t.includes(i.type)).length;

function chips() {
  const present = Object.entries(TYPES).filter(([k]) => count(k) > 0);
  $("typeFilters").replaceChildren(...[["all", "All"], ...present].map(([k, v]) => {
    const b = el("button", { className: "chip", textContent: v, type: "button" });
    b.setAttribute("aria-pressed", String(k === state.type));
    b.onclick = () => { state.type = k; chips(); render(); };
    return b;
  }));
}
$("yearFilter").append(el("option", { value: "all", textContent: "All years" }), ...years.map((y) => el("option", { value: y, textContent: y })));
$("pillarFilter").append(el("option", { value: "all", textContent: "All topics" }), ...pillars.map((p) => el("option", { value: p, textContent: p })));
$("yearFilter").onchange = (e) => { state.year = e.target.value; render(); };
$("pillarFilter").onchange = (e) => { state.pillar = e.target.value; render(); };
$("search").oninput = (e) => { state.q = e.target.value.toLowerCase(); render(); };

// Inline player: YouTube videos and LinkedIn posts (whose embed plays the post's own video).
const ytId = (u) => u.match(/[?&]v=([\w-]{11})/)?.[1] || u.match(/youtu\.be\/([\w-]{11})/)?.[1] || u.match(/youtube\.com\/(?:live|embed|shorts)\/([\w-]{11})/)?.[1];
function embedFor(i) {
  if (!i.url) return null;
  const yt = i.source === "youtube" && ytId(i.url);
  if (yt) return { src: `https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0`, label: "Play video" };
  const urn = i.source === "linkedin_post" && i.url.match(/urn:li:(?:activity|share|ugcPost):\d+/)?.[0];
  if (urn) return { src: `https://www.linkedin.com/embed/feed/update/${urn}`, label: ["video", "talk"].includes(i.type) ? "Watch here" : "View post here", li: true };
  return null;
}
const isVideo = (i) => embedFor(i) && (i.source === "youtube" || ["video", "talk"].includes(i.type));
const stopPlayer = () => $("dMedia").querySelector("iframe")?.remove();
$("detail").addEventListener("close", stopPlayer);

// Deep links (#c-<id>), share and previous/next browse the list currently on screen.
let currentList = items;
let current = null;
const linkFor = (i) => location.origin + location.pathname + "#c-" + encodeURIComponent(i.id);
let pinnedList = null;
const browseList = () => [pinnedList, currentList].find((l) => l?.includes(current)) || items;
const step = (dir) => {
  const list = browseList();
  const next = list[list.indexOf(current) + dir];
  if (next) showDetail(next);
};
$("dPrev").onclick = () => step(-1);
$("dNext").onclick = () => step(1);
$("detail").addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft") step(-1);
  else if (e.key === "ArrowRight") step(1);
});
const canShare = matchMedia("(pointer:coarse)").matches && !!navigator.share;
$("dShare").onclick = async () => {
  const url = linkFor(current);
  if (canShare) return navigator.share({ title: current.title, url }).catch(() => {});
  try {
    await navigator.clipboard.writeText(url);
    $("dShare").textContent = "Link copied ✓";
    setTimeout(() => { $("dShare").textContent = "Copy link"; }, 2000);
  } catch {
    prompt("Copy this link:", url);
  }
};
$("detail").addEventListener("close", () => {
  if (location.hash.startsWith("#c-")) history.replaceState(null, "", location.pathname + location.search);
});
function openFromHash() {
  if (!location.hash.startsWith("#c-")) return;
  const id = decodeURIComponent(location.hash.slice(3));
  const i = items.find((x) => x.id === id);
  if (i) openDetail(i);
}
function openDetail(i, list = null) {
  pinnedList = list;
  showDetail(i);
}
addEventListener("hashchange", openFromHash);

function showDetail(i) {
  const d = $("detail");
  current = i;
  stopPlayer();
  history.replaceState(null, "", "#c-" + encodeURIComponent(i.id));
  const list = browseList();
  const pos = list.indexOf(i);
  $("dPrev").disabled = pos <= 0;
  $("dNext").disabled = pos >= list.length - 1;
  $("dPos").textContent = `${pos + 1} of ${list.length}`;
  $("dShare").textContent = canShare ? "Share" : "Copy link";
  const embed = embedFor(i);
  $("dMedia").hidden = !i.thumb && !embed;
  $("dMedia").classList.toggle("noimg", !i.thumb);
  $("dImg").hidden = !i.thumb;
  const play = $("dPlay");
  play.hidden = !embed;
  if (embed) {
    play.replaceChildren(el("span", { textContent: embed.label }));
    play.setAttribute("aria-label", embed.label + ": " + i.title);
    play.onclick = () => {
      const f = el("iframe", { src: embed.src, title: i.title, className: embed.li ? "li" : "", allowFullscreen: true });
      f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      $("dImg").hidden = true;
      play.hidden = true;
      $("dMedia").append(f);
    };
  }
  if (i.thumb) {
    $("dImg").onerror = function () { imageFallback(this, i); };
    $("dImg").src = i.thumb;
  }
  $("dNote").hidden = !i.thumbGenerated;
  $("dTitle").textContent = i.title;
  $("dMeta").textContent = [TYPES[i.type], i.role, SOURCES[i.source], fmt(i)].filter(Boolean).join(" · ");
  $("dDesc").textContent = i.description || "No description available.";
  $("dTags").replaceChildren(...[i.pillar, i.area].filter((t, k, a) => t && t !== "Unassigned" && a.indexOf(t) === k).map((t) => el("span", { className: "tag", textContent: t })));
  const link = $("dLink");
  link.hidden = !i.url;
  link.href = i.url || "#";
  if (!d.open) d.showModal();
  d.scrollTop = 0;
}
$("detail").addEventListener("click", (e) => { if (e.target === e.currentTarget || e.target.closest("[data-close]")) e.currentTarget.close(); });

function imageFallback(img, i) {
  console.warn(`Thumbnail unavailable for ${i.id}: ${i.thumb}`);
  img.onerror = null;
  img.src = "assets/themes/build.jpg";
}

function card(i, cls = "item", tag = "li", note = "", list = null) {
  const title = el("h3", { textContent: i.title });
  const meta = [i.role, SOURCES[i.source], fmt(i)].filter(Boolean).join(" · ");
  const img = i.thumb && el("img", { src: i.thumb, alt: "", loading: "lazy", onerror() { imageFallback(this, i); } });
  const thumb = img && el("div", { className: isVideo(i) ? "thumb playable" : "thumb" }, img);
  const body = el("div", { className: "body" }, el("span", { className: "kind", textContent: TYPES[i.type] || "" }), note && el("span", { className: "why", textContent: note }), title, el("div", { className: "meta", textContent: meta }),
    i.description && el("p", { className: "desc", textContent: i.description }),
    i.pillar && i.pillar !== "Unassigned" && el("span", { className: "tag", textContent: i.pillar }));
  const li = el(tag, { className: cls, tabIndex: 0 }, thumb, body);
  li.setAttribute("role", "button");
  li.setAttribute("aria-label", "View details: " + i.title);
  li.onclick = () => openDetail(i, list);
  li.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openDetail(i, list); } };
  return li;
}

const PAGE = 24;
let limit = PAGE;
function render(keepLimit = false) {
  if (!keepLimit) limit = PAGE;
  const list = items.filter((i) =>
    (state.type === "all" || i.type === state.type) &&
    (state.year === "all" || yearOf(i) === state.year) &&
    (state.pillar === "all" || i.pillar === state.pillar) &&
    (!state.q || [i.title, i.description, i.area, i.pillar].join(" ").toLowerCase().includes(state.q)));
  currentList = list;
  const shown = list.slice(0, limit);
  const left = list.length - shown.length;
  $("empty").hidden = list.length > 0;
  $("count").textContent = left > 0 ? `Showing ${shown.length} of ${list.length}` : `${list.length} results`;
  $("showMore").hidden = left <= 0;
  $("showMore").textContent = `Show ${Math.min(left, PAGE)} more (${left} left)`;
  const out = [];
  let last;
  for (const i of shown) {
    if (yearOf(i) !== last) { last = yearOf(i); out.push(el("li", { className: "year", textContent: last })); }
    out.push(card(i));
  }
  $("timeline").replaceChildren(...out);
}

Object.entries(S.links).filter(([, u]) => u).forEach(([k, u]) =>
  $("footLinks").append(el("a", { href: u, target: "_blank", rel: "noopener", textContent: LABELS[k] || k })));

$("showMore").onclick = () => { limit += PAGE; render(true); };

const navToggle = $("navToggle");
const setNav = (open) => { navToggle.setAttribute("aria-expanded", String(open)); $("navLinks").classList.toggle("open", open); };
navToggle.onclick = () => setNav(navToggle.getAttribute("aria-expanded") !== "true");
$("navLinks").addEventListener("click", (e) => { if (e.target.closest("a")) setNav(false); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") setNav(false); });

chips();
render();

// Featured work: picked in data/profile.json (featured: [{ id, note }]), shown in that order.
const featured = (S.featured || []).map((f) => ({ item: items.find((i) => i.id === f.id), note: f.note })).filter((f) => f.item);
const featuredList = featured.map((f) => f.item);
$("featured").replaceChildren(...featured.map((f) => card(f.item, "item", "li", f.note, featuredList)));
$("featuredSec").hidden = !featured.length;
openFromHash();

$("ctaLinkedIn").href = S.links.linkedin;
const ICONS = {
  build: '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/></svg>',
  teach: '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M10 8.5l5 2.5-5 2.5zM8 20h8M12 16v4"/></svg>',
  lead: '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6M15.5 14.3c3 0 5.5 2 5.5 5.2"/></svg>',
};
const goFilter = (o) => { Object.assign(state, { type: "all", pillar: "all" }, o); $("pillarFilter").value = state.pillar; chips(); render(); $("contributions").scrollIntoView(); };
// "Latest" lists skip short LinkedIn posts and clips, so each pillar leads with substantial work.
const substantial = (i) => i.source !== "linkedin_post" || ["article", "code"].includes(i.type);
const recent = (fn, n = 3) => items.filter((i) => !i.dateApprox && substantial(i) && fn(i)).slice(0, n);
[
  { ico: "build", title: "Build", text: "AI agents with Microsoft Foundry, Azure and .NET, from prototype to production.",
    stat: `${items.filter((i) => i.pillar === "Microsoft Foundry & models").length} contributions`,
    links: [["See all →", { pillar: "Microsoft Foundry & models" }]],
    list: recent((i) => i.pillar === "Microsoft Foundry & models" && ["code", "article", "video", "talk"].includes(i.type)) },
  { ico: "teach", title: "Teach", text: "Talks, livestreams and videos for developers, including Microsoft Reactor.",
    stat: `${count("talk")} talks · ${count("video")} videos`,
    links: [["Talks →", { type: "talk" }], ["Videos →", { type: "video" }]],
    list: recent((i) => i.type === "talk" || i.type === "video") },
  { ico: "lead", title: "Lead communities", text: "Organizer of .NET Baires and Global AI Sarasota.",
    stat: `${count("community")} community events`,
    links: [["See all →", { type: "community" }]],
    list: recent((i) => i.type === "community") },
].forEach((p) => {
  const ico = el("span", { className: "ico" });
  ico.innerHTML = ICONS[p.ico];
  const ul = el("ul", { className: "recent" }, ...p.list.map((i) => {
    const b = el("button", { type: "button", className: "recent-item", onclick: () => openDetail(i) }, el("span", { textContent: i.title }), el("small", { textContent: fmt(i) }));
    return el("li", {}, b);
  }));
  const mores = el("div", { className: "mores" }, ...p.links.map(([label, filter]) =>
    el("button", { type: "button", className: "more", textContent: label, onclick: () => goFilter(filter) })));
  $("pillars").append(el("article", { className: "pillar" }, ico, el("h3", { textContent: p.title }), el("p", { textContent: p.text }),
    el("div", { className: "stat-line", textContent: p.stat }), el("div", { className: "recent-h", textContent: "Latest" }), ul, mores));
});