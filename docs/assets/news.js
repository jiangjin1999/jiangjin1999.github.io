// Leave a readable list when JavaScript is unavailable or there is just one item.
function enableNews(section) {
  const list = section.querySelector(".news-list");
  const items = Array.from(list.children);
  if (items.length < 2) return;

  const controls = section.querySelector(".news-controls");
  const [previous, next] = controls.querySelectorAll("button");
  const position = controls.querySelector(".news-position");
  const status = section.querySelector(".news-status");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const last = items.length - 1;
  let current = -1;
  section.dataset.slider = "";
  section.setAttribute("aria-roledescription", "carousel");
  controls.hidden = false;

  function select(index) {
    if (index === current) return;
    const movingFocus = list.contains(document.activeElement) && document.activeElement !== list;
    const item = items[index];
    position.textContent = (index + 1) + " / " + items.length;
    previous.setAttribute("aria-disabled", index === 0);
    next.setAttribute("aria-disabled", index === last);
    items.forEach((slide, i) => { slide.inert = i !== index; });
    if (movingFocus) item.querySelector("a")?.focus({preventScroll: true});
    if (current !== -1) {
      status.textContent = "News " + (index + 1) + " of " + items.length + ". " + item.innerText;
    }
    current = index;
  }

  function go(index) {
    if (index < 0 || index > last) return;
    select(index);
    list.scrollTo({left: items[index].offsetLeft, behavior: reducedMotion.matches ? "instant" : "smooth"});
  }

  select(0);
  previous.addEventListener("click", () => go(current - 1));
  next.addEventListener("click", () => go(current + 1));
  section.addEventListener("keydown", event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const targets = {ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: last};
    if (!Object.hasOwn(targets, event.key)) return;
    event.preventDefault();
    go(targets[event.key]);
  });

  // Announce the final snapped item, not every item passed during a swipe.
  let drag, settle;
  list.addEventListener("scroll", () => {
    clearTimeout(settle);
    settle = setTimeout(() => {
      const stride = items[1].offsetLeft;
      if (!stride || drag?.active) return;
      const nearest = Math.round(list.scrollLeft / stride);
      select(Math.max(0, Math.min(nearest, last)));
    }, 90);
  });

  // Let mouse users drag the text too. A click without movement follows the link.
  list.addEventListener("dragstart", event => event.preventDefault());
  list.addEventListener("pointerdown", event => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    drag = {x: event.clientX, left: list.scrollLeft};
  });
  list.addEventListener("pointermove", event => {
    if (!drag || !(event.buttons & 1)) return;
    const delta = drag.x - event.clientX;
    if (!drag.active && Math.abs(delta) < 5) return;
    if (!drag.active) {
      list.setPointerCapture(event.pointerId);
      list.classList.add("dragging");
      drag.active = true;
    }
    list.scrollLeft = drag.left + delta;
  });
  function release(event) {
    if (drag?.active) {
      const delta = drag.x - event.clientX;
      const step = event.type === "pointerup" && Math.abs(delta) > 40 ? Math.sign(delta) : 0;
      list.classList.remove("dragging");
      go(Math.max(0, Math.min(last, current + step)));
    }
    drag = null;
  }
  list.addEventListener("pointerup", release);
  list.addEventListener("pointercancel", release);
  list.addEventListener("lostpointercapture", release);
}

enableNews(document.getElementById("news"));
