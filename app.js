"use strict";

const devices = Array.from(document.querySelectorAll("[data-device]"), (button) => ({
  button,
  id: button.dataset.device,
  label: button.getAttribute("aria-label"),
  initial: button.getAttribute("aria-checked") === "true",
  on: button.getAttribute("aria-checked") === "true",
}));
const allOff = document.querySelector("#all-off");
const reset = document.querySelector("#reset");
const pause = document.querySelector("#pause");
const clear = document.querySelector("#clear");
const counter = document.querySelector("#device-count");
const announcement = document.querySelector("#announcement");
const feed = document.querySelector("#feed");
const events = document.querySelector("#events");
const emptyFeed = document.querySelector("#empty-feed");
const feedState = document.querySelector("#feed-state");
const demo = document.querySelector("#demo");
const clock = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
const maxEvents = 48;
const backlog = [];
let paused = false;
let demoVisible = false;
let nextDevice = 0;
let timer;

function renderCount() {
  const on = devices.filter((device) => device.on).length;
  counter.textContent = `${on} of ${devices.length} switches on`;
  allOff.disabled = on === 0;
}

function renderEvent({ kind, topic, value, date, packet }) {
  const row = document.createElement("li");
  const head = document.createElement("div");
  const type = document.createElement("span");
  const time = document.createElement("time");
  const detail = document.createElement("div");
  const payload = document.createElement("span");

  head.className = "event-head";
  if (packet) row.className = "packet-arrival";
  type.className = `event-kind ${kind}`;
  type.textContent = kind;
  time.className = "event-time";
  time.dateTime = date.toISOString();
  time.textContent = clock.format(date);
  detail.className = "event-detail";
  detail.textContent = `${topic} `;
  payload.className = "event-value";
  payload.textContent = value;

  head.append(type, time);
  detail.append(payload);
  row.append(head, detail);
  const follow = feed.scrollHeight - feed.scrollTop - feed.clientHeight < 35;
  events.append(row);
  if (events.children.length > maxEvents) events.firstElementChild.remove();
  emptyFeed.hidden = true;
  if (follow) feed.scrollTop = feed.scrollHeight;
}

function logEvent(kind, topic, value, packet = false) {
  const entry = { kind, topic, value, packet, date: new Date() };
  if (!paused) {
    renderEvent(entry);
  } else {
    backlog.push(entry);
    if (backlog.length > maxEvents) backlog.shift();
  }
}

function setSwitch(device, on) {
  if (device.on === on) return;
  device.on = on;
  device.button.setAttribute("aria-checked", String(on));
  const topic = `demo/switch/${device.id}`;
  const state = on ? "ON" : "OFF";
  logEvent("command", `${topic}/set`, state, true);
  logEvent("state", `${topic}/state`, state, true);
}

function setPaused(value) {
  paused = value;
  pause.textContent = paused ? "Resume feed" : "Pause feed";
  feedState.lastChild.textContent = paused ? " Paused" : " Simulated feed";
  if (!paused) backlog.splice(0).forEach(renderEvent);
  syncTimer();
}

function syncTimer() {
  clearInterval(timer);
  if (!paused && demoVisible && !document.hidden) {
    timer = setInterval(() => {
      const device = devices[nextDevice];
      logEvent("poll", `demo/switch/${device.id}/state`, device.on ? "ON" : "OFF");
      nextDevice = (nextDevice + 1) % devices.length;
    }, 6500);
  }
}

function seedEvents() {
  logEvent("session", "demo/bridge/availability", "online");
  logEvent("discovery", "demo/switch/entry-light/config", "switch");
  logEvent("availability", "demo/switch/entry-light/availability", "online");
  logEvent("state", "demo/switch/entry-light/state", "ON");
  feed.scrollTop = 0;
}

function clearFeed() {
  events.replaceChildren();
  backlog.length = 0;
  emptyFeed.hidden = false;
}

for (const device of devices) {
  device.button.disabled = false;
  device.button.addEventListener("click", () => {
    setSwitch(device, !device.on);
    renderCount();
    announcement.textContent = `${device.label} turned ${device.on ? "on" : "off"}.`;
  });
}

allOff.addEventListener("click", () => {
  for (const device of devices) setSwitch(device, false);
  renderCount();
  announcement.textContent = "All six fictional switches are off.";
});

reset.addEventListener("click", () => {
  for (const device of devices) {
    device.on = device.initial;
    device.button.setAttribute("aria-checked", String(device.initial));
  }
  clearFeed();
  nextDevice = 0;
  setPaused(false);
  renderCount();
  seedEvents();
  announcement.textContent = "Simulation reset to its starting state.";
});

pause.addEventListener("click", () => {
  setPaused(!paused);
  announcement.textContent = paused ? "Activity feed paused." : "Activity feed resumed.";
});

clear.addEventListener("click", () => {
  clearFeed();
  announcement.textContent = "Activity cleared.";
});

for (const button of [reset, pause, clear]) button.disabled = false;
document.addEventListener("visibilitychange", syncTimer);
if ("IntersectionObserver" in window) {
  new IntersectionObserver(([entry]) => {
    demoVisible = entry.isIntersecting;
    syncTimer();
  }).observe(demo);
} else {
  demoVisible = true;
  syncTimer();
}
renderCount();
seedEvents();

const menu = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#nav-links");
const header = document.querySelector(".header");
const smallScreen = matchMedia("(max-width: 37rem)");
navigation.dataset.menuReady = "";

function updateAnchorOffset() {
  const gap = 12;
  document.documentElement.style.setProperty("--anchor-offset", `${Math.ceil(header.getBoundingClientRect().height) + gap}px`);
}

function setMenu(open) {
  navigation.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
}

function syncMenu() {
  menu.hidden = !smallScreen.matches;
  setMenu(false);
  updateAnchorOffset();
}

menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") !== "true"));
navigation.addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (!link || !smallScreen.matches) return;
  setMenu(false);
  const heading = document.querySelector(`${link.hash} h2`);
  if (heading) {
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menu.focus();
  }
});
document.addEventListener("pointerdown", (event) => {
  if (!menu.contains(event.target) && !navigation.contains(event.target)) setMenu(false);
});
smallScreen.addEventListener("change", syncMenu);
syncMenu();
if ("ResizeObserver" in window) {
  new ResizeObserver(updateAnchorOffset).observe(header);
} else {
  window.addEventListener("resize", updateAnchorOffset, { passive: true });
}
