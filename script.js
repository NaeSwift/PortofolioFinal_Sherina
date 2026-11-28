const $ = (id) => document.getElementById(id);

/* ===== Dipakai di semua halaman ===== */

// Menu navigasi untuk HP
const menuBtn = $("menuBtn");
const navLinks = $("navLinks");
menuBtn.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", open);
});
navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
  });
});

// Tahun otomatis di footer
$("year").textContent = new Date().getFullYear();

// Tombol kembali ke atas
const toTop = $("toTop");
const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
function toggleToTop() { toTop.classList.toggle("show", window.scrollY > 600); }
window.addEventListener("scroll", toggleToTop, { passive: true });
toggleToTop();
toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: calm.matches ? "auto" : "smooth" }));

// Matahari yang bergeser mengikuti kursor / sentuhan di sepanjang garis khatulistiwa
function followSun(area, sun) {
  if (!area || !sun) return;
  const move = (x) => {
    const r = area.getBoundingClientRect();
    sun.style.left = Math.min(96, Math.max(4, ((x - r.left) / r.width) * 100)) + "%";
  };
  area.addEventListener("mousemove", (e) => move(e.clientX));
  area.addEventListener("touchmove", (e) => move(e.touches[0].clientX), { passive: true });
}

/* ===== Halaman profil (index.html) ===== */

// Pengalaman: isi di sini, kosong = tampil pesan "belum ada"
const experiences = [
  // { time: "2025", title: "Activity / organization name", description: "Your role and what you achieved." },
];
const timeline = $("timeline");
const emptyState = $("emptyState");
if (timeline) {
  if (experiences.length === 0) {
    timeline.hidden = true;
    emptyState.hidden = false;
  } else {
    timeline.hidden = false;
    emptyState.hidden = true;
    experiences.forEach((item) => {
      const li = document.createElement("li");
      const time = document.createElement("span");
      time.className = "when";
      time.textContent = item.time;
      const body = document.createElement("div");
      const title = document.createElement("h3");
      title.textContent = item.title;
      const description = document.createElement("p");
      description.textContent = item.description;
      body.append(title, description);
      li.append(time, body);
      timeline.appendChild(li);
    });
  }
}

followSun(document.querySelector(".hero"), $("sun"));
followSun($("partisi"), $("sun2"));

// Foto profil: foto kedua muncul lewat cahaya lembut yang mengikuti kursor
const photo = $("photo");
if (photo) {
  const photoImg = $("photoImg");
  const photoImg2 = $("photoImg2");
  const SPOT_SIZE = 50; // makin besar = cahaya makin lebar
  let revealed = false;

  const clamp = (v) => Math.min(100, Math.max(0, v));
  const pointIn = (e) => {
    const r = photo.getBoundingClientRect();
    return [clamp(((e.clientX - r.left) / r.width) * 100), clamp(((e.clientY - r.top) / r.height) * 100)];
  };
  const spotOpen = (x, y) => {
    revealed = true;
    photoImg2.style.transition = "none";
    photoImg2.style.setProperty("--mx", x + "%");
    photoImg2.style.setProperty("--my", y + "%");
    photoImg2.style.setProperty("--mr", "0%");
    void photoImg2.offsetWidth; // mulai membesar dari titik masuk
    photoImg2.style.transition = "";
    photoImg2.style.setProperty("--mr", SPOT_SIZE + "%");
  };
  const spotMove = (x, y) => {
    photoImg2.style.setProperty("--mx", x + "%");
    photoImg2.style.setProperty("--my", y + "%");
  };
  const spotClose = () => {
    revealed = false;
    photoImg2.style.setProperty("--mr", "0%");
  };

  // Mouse: hover
  photo.addEventListener("pointerenter", (e) => { if (e.pointerType !== "touch") spotOpen(...pointIn(e)); });
  photo.addEventListener("pointermove", (e) => { if (revealed) spotMove(...pointIn(e)); });
  photo.addEventListener("pointerleave", (e) => { if (e.pointerType !== "touch") spotClose(); });
  // HP: tekan dan geser, lepas jari untuk menutup
  photo.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "touch") {
      photo.setPointerCapture(e.pointerId);
      spotOpen(...pointIn(e));
    }
  });
  const endTouch = (e) => { if (e.pointerType === "touch") spotClose(); };
  photo.addEventListener("pointerup", endTouch);
  photo.addEventListener("pointercancel", endTouch);
  // Keyboard: fokus untuk membuka, Enter / Spasi untuk buka-tutup
  photo.addEventListener("focus", () => { if (!revealed && photo.matches(":focus-visible")) spotOpen(50, 50); });
  photo.addEventListener("blur", spotClose);
  photo.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      revealed ? spotClose() : spotOpen(50, 50);
    }
  });

  // Kalau foto pertama gagal dimuat: coba format lain, lalu tampilkan inisial "SZ"
  const photoCandidates = [
    "assets/foto-profil.jpg", "assets/foto-profil.jpeg", "assets/foto-profil.png", "assets/foto-profil.webp"
  ];
  let photoIndex = 0;
  photoImg.addEventListener("error", () => {
    photoIndex += 1;
    if (photoIndex < photoCandidates.length) {
      photoImg.src = photoCandidates[photoIndex];
    } else {
      photo.classList.add("no-img");
    }
  });
  // Kalau foto kedua tidak ada, perlakukan seperti satu foto saja
  photoImg2.addEventListener("error", () => photoImg2.remove());
  if (photoImg.complete && photoImg.naturalWidth === 0) photoImg.dispatchEvent(new Event("error"));
  if (photoImg2.complete && photoImg2.naturalWidth === 0) photoImg2.dispatchEvent(new Event("error"));
}

/* ===== Halaman Catatan PARTISI (kaderisasi.html) ===== */

// Progress bar baca
const bar = $("progress");
if (bar) {
  const updateProgress = () => {
    const el = document.documentElement;
    const max = el.scrollHeight - el.clientHeight;
    bar.style.width = (max > 0 ? (el.scrollTop / max) * 100 : 0) + "%";
  };
  window.addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();
}

// Filter partisi
const filterBtns = document.querySelectorAll(".chip-btn[data-f]");
const groups = document.querySelectorAll(".group");
filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterBtns.forEach((b) => b.classList.remove("on"));
    btn.classList.add("on");
    const f = btn.dataset.f;
    groups.forEach((g) => { g.hidden = !(f === "all" || g.dataset.p === f); });
  });
});

// Buka / tutup semua ringkasan
const toggleAll = $("toggleAll");
if (toggleAll) {
  let allOpen = false;
  toggleAll.addEventListener("click", () => {
    allOpen = !allOpen;
    document.querySelectorAll("details").forEach((d) => { d.open = allOpen; });
    toggleAll.textContent = allOpen ? "Collapse all summaries" : "Expand all summaries";
  });
}

// Soul Compass
const compass = $("compass");
if (compass) {
  const needle = $("needle");
  const center = $("center");
  const points = [
    ["Turning Point", "Which event has changed the way you see things the most so far?"],
    ["Starting Capital", "What do you already have now: skills, support, experience?"],
    ["Growth Gap", "Which part of yourself do you want to develop further?"],
    ["Inner Potential", "What strengths do other people often see in you?"],
    ["Life Direction", "Where do you want to be heading in the next few years?"],
  ];
  const pointBtns = [];
  points.forEach(([name, question], i) => {
    const angle = -90 + i * 72; // titik pertama di atas, searah jarum jam
    const rad = (angle * Math.PI) / 180;
    const b = document.createElement("button");
    b.type = "button";
    b.className = "pt";
    b.textContent = name;
    b.style.left = 50 + 40 * Math.cos(rad) + "%";
    b.style.top = 50 + 40 * Math.sin(rad) + "%";
    b.setAttribute("aria-label", name + ": " + question);
    b.addEventListener("click", () => {
      pointBtns.forEach((x) => x.classList.remove("on"));
      b.classList.add("on");
      needle.style.transform = "rotate(" + (angle + 270) + "deg)";
      const s = document.createElement("strong");
      s.textContent = name;
      const t = document.createElement("span");
      t.textContent = question;
      center.replaceChildren(s, t);
    });
    pointBtns.push(b);
    compass.appendChild(b);
  });
}
