export interface Station {
  id: string;
  name: string;
  country: string;
  url: string;
}

const mirrors = [
  "https://de1.api.radio-browser.info",
  "https://fi1.api.radio-browser.info",
];
const cacheKey = "world-radio-v1";
const lifetime = 30 * 60 * 1000;

export function streamUrl(value: unknown) {
  if (typeof value !== "string") return;
  try {
    const url = new URL(value);
    const host = url.hostname;
    if (
      url.protocol !== "https:" ||
      url.username ||
      url.password ||
      !host.includes(".") ||
      /(?:^|\.)(localhost|local|internal|lan)\.?$|^\d+\.\d+\.\d+\.\d+$/.test(
        host,
      )
    )
      return;
    return url.href;
  } catch {
    return;
  }
}

export function parseStations(rows: unknown): Station[] {
  if (!Array.isArray(rows)) return [];
  const stations: Station[] = [];
  const urls = new Set<string>();
  for (const row of rows) {
    if (
      !row ||
      row.lastcheckok !== 1 ||
      row.hls !== 0 ||
      row.codec !== "MP3" ||
      typeof row.name !== "string" ||
      !row.name.trim() ||
      !/^([A-Z]{2})$/.test(row.countrycode) ||
      !/^[a-f0-9-]{36}$/i.test(row.stationuuid)
    )
      continue;
    const url = streamUrl(row.url_resolved) || streamUrl(row.url);
    if (!url || urls.has(url)) continue;
    urls.add(url);
    stations.push({
      id: row.stationuuid,
      name: row.name.trim().slice(0, 120),
      country: row.countrycode,
      url,
    });
  }
  return stations;
}

function pick<T>(list: T[]) {
  return list[Math.floor(Math.random() * list.length)];
}

export function chooseStation(
  stations: Station[],
  recent: Station[],
  failed: Set<string>,
) {
  const available = stations.filter(
    (s) => !failed.has(s.url) && s.url !== recent.at(-1)?.url,
  );
  if (!available.length) return;
  const fresh = available.filter((s) => !recent.some((r) => r.url === s.url));
  const pool = fresh.length ? fresh : available;
  const countries = [...new Set(pool.map((s) => s.country))];
  const unseen = countries.filter(
    (code) => !recent.some((r) => r.country === code),
  );
  const country = pick(unseen.length ? unseen : countries);
  return pick(pool.filter((s) => s.country === country));
}

function cached(): Station[] {
  try {
    const cache = JSON.parse(sessionStorage.getItem(cacheKey) ?? "null");
    if (cache && Date.now() - cache.time < lifetime)
      return parseStations(cache.rows);
  } catch {
    /* Storage is optional. */
  }
  return [];
}

export class Directory {
  private stations = cached();
  private pending?: Promise<void>;
  private mirror = pick(mirrors);
  private controller = new AbortController();

  close() {
    this.controller.abort();
  }

  private async refresh() {
    for (const host of [
      this.mirror,
      ...mirrors.filter((m) => m !== this.mirror),
    ]) {
      if (this.controller.signal.aborted) return;
      try {
        const response = await fetch(
          host +
            "/json/stations/search?hidebroken=true&limit=120&order=random&codec=MP3",
          {
            signal: AbortSignal.any([
              this.controller.signal,
              AbortSignal.timeout(5000),
            ]),
            credentials: "omit",
            referrerPolicy: "no-referrer",
            cache: "no-store",
          },
        );
        if (!response.ok) continue;
        const rows = await response.json();
        const stations = parseStations(rows);
        if (!stations.length) continue;
        this.mirror = host;
        this.stations = stations;
        try {
          sessionStorage.setItem(
            cacheKey,
            JSON.stringify({ time: Date.now(), rows }),
          );
        } catch {
          /* Private browsing. */
        }
        return;
      } catch {
        /* Try the other mirror. */
      }
    }
  }

  private refill() {
    this.pending ??= this.refresh().finally(() => {
      this.pending = undefined;
    });
    return this.pending;
  }

  async next(recent: Station[], failed: Set<string>) {
    let station = chooseStation(this.stations, recent, failed);
    if (!station) {
      await this.refill();
      station = chooseStation(this.stations, recent, failed);
    }
    if (station) {
      this.stations = this.stations.filter((s) => s.url !== station.url);
      if (this.stations.length < 8) void this.refill();
    }
    return station;
  }

  report(station: Station) {
    void fetch(this.mirror + "/json/url/" + station.id, {
      signal: this.controller.signal,
      credentials: "omit",
      referrerPolicy: "no-referrer",
    }).catch(() => {
      /* Reporting must not interrupt playback. */
    });
  }
}
