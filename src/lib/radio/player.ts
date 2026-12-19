import { Directory, type Station } from "./directory";
import { createWaveform } from "./waveform";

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
  const dialog = root.querySelector<HTMLDialogElement>(
    'dialog[aria-labelledby="radio-question"]',
  )!;
  const controls = root.querySelector<HTMLElement>("#controls")!;
  const title = root.querySelector<HTMLElement>("#station")!;
  const signal = root.querySelector<HTMLElement>("#signal")!;
  const volume = root.querySelector<HTMLInputElement>("#radio-volume")!;
  const plain = new Audio();
  let audio = plain;
  audio.preload = "none";
  let wave: ReturnType<typeof createWaveform>;
  const directOnly = new Set<string>();
  const recent: Station[] = [];
  const panel = root.querySelector<HTMLDialogElement>("#listening-history")!;
  const historyButton = button("history");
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

  function showHistory() {
    const list = panel.querySelector("ol")!;
    list.replaceChildren();
    for (const station of recent) {
      const item = document.createElement("li");
      const choice = document.createElement("button");
      choice.className =
        "flex flex-col items-start w-full text-left gap-1 rounded-lg p-3 hover:bg-elevated";
      const label = document.createElement("span");
      label.className = "font-semibold";
      label.textContent = station.name;
      const country = document.createElement("span");
      const playing = current?.url === station.url && state === "live";
      country.className = playing ? "text-accent" : "text-secondary";
      country.textContent =
        (playing ? "Live · " : "") + regions.of(station.country);
      choice.append(label, country);
      choice.onclick = () => {
        panel.close();
        if (current?.url === station.url && state === "live") return;
        attempts = 0;
        previousIndex = -1;
        connected = history.at(-1)?.url === station.url;
        tune(station);
      };
      item.append(choice);
      list.append(item);
    }
  }
  historyButton.onclick = () => {
    showHistory();
    panel.showModal();
  };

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
    historyButton.hidden = idle || !recent.length;
    if (panel.open) showHistory();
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
    wave?.stop();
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
    const station = await directory!.next(
      recent.slice(0, 10).reverse(),
      failed,
    );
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
    const target =
      wave?.ready && !directOnly.has(station.url) ? wave.audio : plain;
    target.volume = audio.volume;
    target.muted = audio.muted;
    audio = target;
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
    function streamError() {
      if (token !== generation) return;
      if (audio !== plain && state === "connecting") {
        directOnly.add(station.url);
        tune(station);
      } else fail();
    }
    function wait() {
      state = "connecting";
      render();
      clearTimeout(timeout);
      timeout = window.setTimeout(fail, 8000);
    }
    audio.onerror = streamError;
    audio.onended = fail;
    audio.onwaiting = wait;
    audio.onplaying = () => {
      clearTimeout(timeout);
      if (audio === wave?.audio) wave.start();
      if (!connected) {
        if (previousIndex >= 0) history.splice(previousIndex + 1);
        else history.push(station);
        if (history.length > 50) history.shift();
        const index = recent.findIndex((entry) => entry.url === station.url);
        if (index >= 0) recent.splice(index, 1);
        recent.unshift(station);
        if (recent.length > 50) recent.pop();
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
      } else streamError();
    });
  }

  invite.onclick = () => dialog.showModal();
  button("cancel-radio").onclick = () => dialog.close();
  button("start-radio").onclick = () => {
    dialog.close();
    try {
      wave = createWaveform(root.querySelector("canvas")!);
      wave?.resume();
    } catch {
      // Playback can still use the unprocessed audio element.
    }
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
    wave?.resume();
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
    recent.length = 0;
    panel.querySelector("ol")!.replaceChildren();
    directOnly.clear();
    wave?.close();
    wave = undefined;
    plain.volume = audio.volume;
    plain.muted = audio.muted;
    audio = plain;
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
