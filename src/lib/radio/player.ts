import { Directory, type Station } from "./directory";

type State =
  "idle" | "searching" | "connecting" | "live" | "paused" | "blocked" | "error";
export function initRadio() {
  const root = document.querySelector<HTMLElement>("#world-radio")!;
  const button = (id: string) =>
    root.querySelector<HTMLButtonElement>("#" + id)!;
  const invite = button("try-radio"),
    prev = button("previous"),
    play = button("play"),
    next = button("next"),
    mute = button("mute");
  const dialog = root.querySelector("dialog")!;
  const controls = root.querySelector<HTMLElement>("#controls")!;
  const title = root.querySelector<HTMLElement>("#station")!;
  const signal = root.querySelector<HTMLElement>("#signal")!;
  const volume = root.querySelector<HTMLInputElement>("#radio-volume")!;
  const audio = new Audio();
  audio.preload = "none";
  let directory: Directory | undefined;
  let state: State = "idle";
  let current: Station | undefined;
  const history: Station[] = [];
  const failed = new Set<string>();
  const regions = new Intl.DisplayNames(["en"], { type: "region" });
  let generation = 0;
  let timeout: number;
  let attempts = 0;
  let previousIndex = -1;
  let connected = false;

  function icon(control: HTMLButtonElement, label: string, second: boolean) {
    control.setAttribute("aria-label", label);
    control.title = label;
    control
      .querySelectorAll("svg")
      .forEach((svg, i) =>
        svg.classList.toggle("hidden", i !== Number(second)),
      );
  }

  function render() {
    const idle = state === "idle";
    const active =
      state === "live" || state === "connecting" || state === "searching";
    invite.hidden = !idle;
    controls.hidden = idle;
    const country = current ? regions.of(current.country) : "";
    const messages = {
      idle: "Discover live stations",
      searching: "Finding a station…",
      connecting: "Connecting…",
      live: "Live",
      paused: "Paused",
      blocked: "Press play to listen",
      error: "Try again",
    };
    title.textContent =
      state === "error"
        ? "Radio unavailable"
        : (current?.name ?? "World Radio");
    signal.textContent = [messages[state], country].filter(Boolean).join(" · ");
    title.title = title.textContent + " — " + signal.textContent;
    signal.classList.toggle("text-accent", state === "live");
    prev.disabled = history.length < (connected ? 2 : 1);
    next.disabled = state === "searching";
    icon(play, active ? "Pause" : state === "error" ? "Retry" : "Play", active);
  }

  function updateVolume() {
    const silent = audio.muted || audio.volume === 0;
    icon(mute, silent ? "Unmute" : "Mute", silent);
    volume.value = String(audio.volume);
  }
  try {
    const saved = Number(localStorage.getItem("radio-volume") ?? 0.6);
    if (saved >= 0 && saved <= 1) audio.volume = saved;
  } catch {
    /* Device volume remains available. */
  }
  volume.oninput = () => {
    audio.volume = Number(volume.value);
    audio.muted = false;
    try {
      localStorage.setItem("radio-volume", volume.value);
    } catch {
      /* Storage is optional. */
    }
    updateVolume();
  };
  mute.onclick = () => {
    if (audio.volume === 0) {
      audio.volume = 0.6;
      audio.muted = false;
    } else audio.muted = !audio.muted;
    updateVolume();
  };

  function disconnect() {
    generation++;
    clearTimeout(timeout);
    audio.onplaying =
      audio.onerror =
      audio.onended =
      audio.onwaiting =
      audio.onpause =
        null;
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
  }

  function pause() {
    disconnect();
    state = "paused";
    render();
  }

  async function randomStation() {
    disconnect();
    const token = generation;
    current = undefined;
    connected = false;
    previousIndex = -1;
    state = "searching";
    render();
    const station = await directory!.next(history.slice(-10), failed);
    if (token !== generation) return;
    if (!station) {
      state = "error";
      render();
      return;
    }
    tune(station);
  }

  function tune(station: Station) {
    disconnect();
    const token = generation;
    current = station;
    state = "connecting";
    render();
    const fail = () => {
      if (token !== generation) return;
      failed.add(station.url);
      if (++attempts < 3) {
        void randomStation();
        return;
      }
      disconnect();
      current = undefined;
      connected = false;
      state = "error";
      render();
    };
    function wait() {
      state = "connecting";
      render();
      clearTimeout(timeout);
      timeout = window.setTimeout(fail, 8000);
    }
    audio.onerror = audio.onended = fail;
    audio.onwaiting = wait;
    audio.onplaying = () => {
      clearTimeout(timeout);
      if (!connected) {
        if (previousIndex >= 0) history.splice(previousIndex + 1);
        else history.push(station);
        if (history.length > 50) history.shift();
        connected = true;
        directory?.report(station);
      }
      attempts = 0;
      state = "live";
      audio.onpause = () => {
        if (!audio.error && !audio.ended && audio.paused) pause();
      };
      render();
    };
    wait();
    audio.src = station.url;
    audio.play().catch((error) => {
      if (token !== generation) return;
      if (error.name === "NotAllowedError") {
        disconnect();
        state = "blocked";
        render();
      } else fail();
    });
  }

  invite.onclick = () => dialog.showModal();
  button("cancel-radio").onclick = () => dialog.close();
  button("start-radio").onclick = () => {
    dialog.close();
    directory = new Directory();
    void randomStation();
    play.focus();
  };
  play.onclick = () => {
    if (["live", "connecting", "searching"].includes(state)) {
      pause();
      return;
    }
    attempts = 0;
    if (current) tune(current);
    else void randomStation();
  };
  next.onclick = () => {
    attempts = 0;
    void randomStation();
  };
  prev.onclick = () => {
    attempts = 0;
    previousIndex = history.length - (connected ? 2 : 1);
    connected = false;
    tune(history[previousIndex]);
  };
  button("stop-radio").onclick = () => {
    disconnect();
    directory?.close();
    directory = undefined;
    history.length = 0;
    failed.clear();
    attempts = 0;
    current = undefined;
    connected = false;
    state = "idle";
    render();
    invite.focus();
  };
  window.addEventListener("pagehide", () => {
    if (directory) pause();
  });
  updateVolume();
  render();
}
