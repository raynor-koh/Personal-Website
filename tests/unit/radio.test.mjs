import { expect, test, spyOn } from "bun:test";
import {
  chooseStation,
  Directory,
  parseStations,
} from "../../src/lib/radio/directory";

const row = {
  stationuuid: "47c462ad-e2cd-43bf-876a-020471632bc3",
  name: "Test station",
  url_resolved: "https://radio.example/live",
  countrycode: "SG",
  codec: "MP3",
  hls: 0,
  lastcheckok: 1,
};

test("only distinct, working HTTPS MP3 streams enter the queue", () => {
  const invalid = [
    { lastcheckok: 0 },
    { codec: "UNKNOWN" },
    { hls: 1 },
    { name: " " },
    { url_resolved: "http://radio.example/" },
    { url_resolved: "https://localhost/" },
    { url_resolved: "https://127.0.0.1/" },
  ];
  expect(
    parseStations([
      null,
      row,
      row,
      ...invalid.map((entry) => ({ ...row, ...entry })),
    ]),
  ).toHaveLength(1);
});

test("Next prefers a new country and skips failed and current stations", () => {
  const [current] = parseStations([row]);
  const local = { ...current, url: "https://radio.example/local" };
  const abroad = { ...current, country: "JP", url: "https://radio.example/jp" };
  const choices = [current, local, abroad];
  expect(chooseStation(choices, [current], new Set())).toBe(abroad);
  expect(chooseStation(choices, [current], new Set([abroad.url]))).toBe(local);
  expect(chooseStation([current], [current], new Set())).toBeUndefined();
});

test("directory fails over and serves the next station from the queue", async () => {
  const batch = Array.from({ length: 12 }, (_, i) => ({
    ...row,
    url_resolved: row.url_resolved + i,
  }));
  const request = spyOn(globalThis, "fetch")
    .mockRejectedValueOnce(new Error("offline"))
    .mockResolvedValueOnce(Response.json(batch));
  try {
    const directory = new Directory();
    expect(request).not.toHaveBeenCalled();
    const first = await directory.next([], new Set());
    const second = await directory.next([first], new Set());
    expect(second.url).not.toBe(first.url);
    expect(request).toHaveBeenCalledTimes(2);
    expect(new URL(request.mock.calls[0][0]).host).not.toBe(
      new URL(request.mock.calls[1][0]).host,
    );
    directory.close();
  } finally {
    request.mockRestore();
  }
});
