// Theme toggle
const root = document.documentElement;
document.getElementById("themeToggle").addEventListener("click", () => {
  const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  root.setAttribute("data-theme", next);
  localStorage.setItem("theme", next);
});

// Mobile menu
const navLinks = document.getElementById("navLinks");
document.getElementById("menuToggle").addEventListener("click", () => navLinks.classList.toggle("open"));
navLinks.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => navLinks.classList.remove("open")));

// Reveal on scroll
const io = new IntersectionObserver(
  (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); } }),
  { threshold: 0, rootMargin: "0px 0px -8% 0px" }
);
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
// Safety net: never leave content hidden
setTimeout(() => document.querySelectorAll(".reveal").forEach((el) => el.classList.add("visible")), 2500);

// Active nav link
const links = [...navLinks.querySelectorAll("a")];
const spy = new IntersectionObserver(
  (entries) => entries.forEach((e) => {
    if (e.isIntersecting) links.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === "#" + e.target.id));
  }),
  { rootMargin: "-45% 0px -50% 0px" }
);
document.querySelectorAll("section[id]").forEach((s) => spy.observe(s));

// Filters (projects & certificates)
function setupFilter(filtersId, itemsSelector) {
  const chips = document.querySelectorAll(`#${filtersId} .chip`);
  chips.forEach((chip) =>
    chip.addEventListener("click", () => {
      chips.forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      const f = chip.dataset.filter;
      document.querySelectorAll(itemsSelector).forEach((p) => {
        const show = f === "all" || p.dataset.cat.split(" ").includes(f);
        p.classList.toggle("hidden", !show);
        if (show) p.classList.add("visible");
      });
    })
  );
}
setupFilter("filters", "#projectsGrid .project");
setupFilter("certFilters", "#certsGrid .cert");

// Certificate lightbox
const lb = document.getElementById("lightbox");
const lbImg = document.getElementById("lbImg");
document.querySelectorAll(".cert-thumb").forEach((b) =>
  b.addEventListener("click", () => {
    lbImg.src = b.dataset.full;
    lbImg.alt = b.querySelector("img").alt;
    lb.hidden = false;
  })
);
const closeLb = () => { lb.hidden = true; lbImg.src = ""; };
lb.addEventListener("click", closeLb);
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !lb.hidden) closeLb(); });

const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

// Contact form (FormSubmit AJAX, with a normal POST as fallback)
const form = document.getElementById("contactForm");
const statusEl = document.getElementById("formStatus");
const setStatus = (cls, text) => { if (statusEl) { statusEl.className = "form-status " + cls; statusEl.textContent = text; } };
if (new URLSearchParams(location.search).get("sent") === "1") {
  setStatus("ok", "Thanks! Your message has been sent — I'll get back to you soon.");
  history.replaceState(null, "", location.pathname + "#contact");
}
if (form) {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = form.querySelector("button[type=submit]");
    btn.disabled = true;
    setStatus("", "Sending…");
    let res, data = {};
    try {
      res = await fetch(form.action.replace("formsubmit.co/", "formsubmit.co/ajax/"), {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(form),
      });
      data = await res.json().catch(() => ({}));
    } catch (err) {
      // Network/CORS problem: submit the classic way (FormSubmit page, then back here)
      form.submit();
      return;
    }
    btn.disabled = false;
    const ok = res.ok && String(data.success) !== "false";
    if (ok) {
      form.reset();
      setStatus("ok", "Thanks! Your message has been sent — I'll get back to you soon.");
    } else if (/activat/i.test(data.message || "")) {
      setStatus("err", "This contact form is being activated. Please try again in a little while, or email me directly at ayoubkochtbene@gmail.com.");
    } else {
      setStatus("err", (data.message ? data.message + " — " : "") + "You can also email me directly at ayoubkochtbene@gmail.com.");
    }
  });
}

// Project card slideshows (auto-rotate, faster on hover)
document.querySelectorAll(".p-cover").forEach((cover) => {
  const imgs = cover.querySelectorAll(".slides img");
  if (imgs.length < 2) return;
  const dots = cover.querySelectorAll(".dots i");
  let i = 0, timer = null;
  const show = (n) => {
    imgs[i].classList.remove("on"); dots[i] && dots[i].classList.remove("on");
    i = n % imgs.length;
    imgs[i].classList.add("on"); dots[i] && dots[i].classList.add("on");
  };
  const start = (ms) => { clearInterval(timer); timer = setInterval(() => show(i + 1), ms); };
  start(3500 + Math.random() * 1500);
  cover.addEventListener("mouseenter", () => { show(i + 1); start(1600); });
  cover.addEventListener("mouseleave", () => start(3500));
});

// Click a project screenshot to enlarge it
document.querySelectorAll(".p-cover.zoomable").forEach((cover) =>
  cover.addEventListener("click", () => {
    const img = cover.querySelector(".slides img.on") || cover.querySelector("img");
    if (!img || !lb) return;
    lbImg.src = img.src;
    lbImg.alt = img.alt;
    lb.hidden = false;
  })
);
