import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { spawn } from "node:child_process";
import { once } from "node:events";
import net from "node:net";
import path from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { after, before, test } from "node:test";
import ts from "typescript";

const projectRoot = process.cwd();
const preloadPath = fileURLToPath(new URL("./mock-odcloud.cjs", import.meta.url));
const serviceKey = "test-secret-service-key";
const storageSource = await readFile(
  new URL("../app/records/record-storage.ts", import.meta.url),
  "utf8",
);
const raceEntrySource = await readFile(
  new URL("../app/records/race-entry.ts", import.meta.url),
  "utf8",
);
const raceEntryModule = await import(
  `data:text/javascript;base64,${Buffer.from(
    ts.transpileModule(raceEntrySource, {
      compilerOptions: { module: ts.ModuleKind.ES2022, target: ts.ScriptTarget.ES2022 },
    }).outputText,
  ).toString("base64")}`
);
const storageModule = await import(
  `data:text/javascript;base64,${Buffer.from(
    ts.transpileModule(storageSource, {
      compilerOptions: { module: ts.ModuleKind.ES2022, target: ts.ScriptTarget.ES2022 },
    }).outputText,
  ).toString("base64")}`
);
let server;
let serverUrl;
let serverOutput = "";

async function getAvailablePort() {
  const socket = net.createServer();
  socket.listen(0, "127.0.0.1");
  await once(socket, "listening");
  const address = socket.address();
  socket.close();
  await once(socket, "close");

  assert.ok(address && typeof address !== "string");
  return address.port;
}

before(async () => {
  const port = await getAvailablePort();
  serverUrl = `http://127.0.0.1:${port}`;
  const nextBin = path.join(projectRoot, "node_modules/next/dist/bin/next");
  const nodeOptions = [
    process.env.NODE_OPTIONS,
    `--require=${JSON.stringify(preloadPath)}`,
  ]
    .filter(Boolean)
    .join(" ");

  server = spawn(
    process.execPath,
    [nextBin, "start", "--hostname", "127.0.0.1", "--port", String(port)],
    {
      cwd: projectRoot,
      env: { ...process.env, NODE_OPTIONS: nodeOptions, ODCLOUD_SERVICE_KEY: serviceKey },
      stdio: ["ignore", "pipe", "pipe"],
    },
  );
  server.stdout.setEncoding("utf8").on("data", (chunk) => {
    serverOutput += chunk;
  });
  server.stderr.setEncoding("utf8").on("data", (chunk) => {
    serverOutput += chunk;
  });

  let ready = false;
  for (let attempt = 0; attempt < 60; attempt += 1) {
    if (server.exitCode !== null) {
      throw new Error(`Next.js server exited early:\n${serverOutput}`);
    }

    try {
      const response = await fetch(`${serverUrl}/race`);
      if (response.ok) {
        ready = true;
        break;
      }
    } catch {
      await delay(500);
    }
  }

  assert.ok(ready, `Next.js server did not start:\n${serverOutput}`);
});

after(async () => {
  if (!server || server.exitCode !== null) {
    return;
  }

  const exited = once(server, "exit");
  server.kill("SIGTERM");
  await Promise.race([exited, delay(5000)]);
});

async function getPage(pathname) {
  const response = await fetch(`${serverUrl}${pathname}`);
  return { response, html: await response.text() };
}

const chromePath =
  process.env.CHROME_BIN ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

async function withHeadlessChrome(run) {
  const port = await getAvailablePort();
  const profileDirectory = await mkdtemp(path.join(projectRoot, ".next", "chrome-record-prefill-"));
  const chromeOutput = [];
  const chrome = spawn(
    chromePath,
    [
      "--headless=new",
      "--no-sandbox",
      "--disable-gpu",
      "--disable-background-networking",
      "--disable-extensions",
      "--no-first-run",
      "--no-default-browser-check",
      "--remote-allow-origins=*",
      `--remote-debugging-port=${port}`,
      `--user-data-dir=${profileDirectory}`,
      "about:blank",
    ],
    { stdio: ["ignore", "ignore", "pipe"] },
  );
  chrome.stderr.setEncoding("utf8").on("data", (chunk) => chromeOutput.push(chunk));

  let socket;
  try {
    let version;
    for (let attempt = 0; attempt < 80; attempt += 1) {
      if (chrome.exitCode !== null) {
        throw new Error(`Chrome exited early:\n${chromeOutput.join("")}`);
      }

      try {
        const response = await fetch(`http://127.0.0.1:${port}/json/version`);
        if (response.ok) {
          version = await response.json();
          break;
        }
      } catch {
        await delay(100);
      }
    }
    assert.ok(version, `Chrome DevTools did not start:\n${chromeOutput.join("")}`);

    socket = new WebSocket(version.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      socket.addEventListener("open", resolve, { once: true });
      socket.addEventListener("error", reject, { once: true });
    });

    let nextCommandId = 0;
    const pendingCommands = new Map();
    socket.addEventListener("message", (event) => {
      const message = JSON.parse(event.data);
      const pending = pendingCommands.get(message.id);
      if (pending) {
        pendingCommands.delete(message.id);
        clearTimeout(pending.timeout);
        if (message.error) {
          const expression = pending.expression ? ` (${pending.expression.slice(0, 100)})` : "";
          pending.reject(new Error(`${pending.method}${expression}: ${message.error.message}`));
        } else {
          pending.resolve(message.result);
        }
      }
    });

    function send(method, params = {}, sessionId) {
      const id = ++nextCommandId;
      return new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          pendingCommands.delete(id);
          reject(new Error(`Chrome DevTools command timed out: ${method}`));
        }, 15_000);
        pendingCommands.set(id, { resolve, reject, timeout, method, expression: params.expression });
        socket.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
      });
    }

    const { targetId } = await send("Target.createTarget", { url: "about:blank" });
    const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
    await send("Page.enable", {}, sessionId);
    await send("Runtime.enable", {}, sessionId);

    async function evaluate(expression) {
      const response = await send(
        "Runtime.evaluate",
        { expression, returnByValue: true, awaitPromise: true },
        sessionId,
      );
      if (response.exceptionDetails) {
        throw new Error(response.exceptionDetails.text);
      }
      return response.result.value;
    }

    async function waitFor(expression, description) {
      for (let attempt = 0; attempt < 100; attempt += 1) {
        if (await evaluate(expression)) {
          return;
        }
        await delay(100);
      }
      throw new Error(`Timed out waiting for ${description}`);
    }

    await run({ evaluate, send, waitFor, sessionId });
  } finally {
    socket?.close();
    if (chrome.exitCode === null) {
      const exited = once(chrome, "exit");
      chrome.kill("SIGTERM");
      await Promise.race([exited, delay(5000)]);
    }
    await rm(profileDirectory, { recursive: true, force: true });
  }
}

test("renders a runner-focused home page with a working race-list route", async () => {
  const { response, html } = await getPage("/");

  assert.equal(response.status, 200);
  assert.match(html, /러너를 위한/);
  assert.match(html, /대회 찾아보기/);
  assert.match(html, /개인 기록/);
  assert.match(html, /href="\/records"/);
  assert.match(html, /href="\/race"/);
  assert.match(html, /<html lang="ko"/);

  const racePage = await getPage("/race");
  assert.equal(racePage.response.status, 200);
});

test("renders a 404 page for an unknown route", async () => {
  const { response, html } = await getPage("/this-route-does-not-exist");

  assert.equal(response.status, 404);
  assert.match(html, /404/);
  assert.match(html, /페이지를 찾을 수 없습니다/);
  assert.match(html, /href="\/"[^>]*>\s*메인 페이지/);
  assert.match(html, /href="\/race"[^>]*>\s*대회 목록/);
});

test("streams the running loader while the race API response is pending", async () => {
  const response = await fetch(`${serverUrl}/race?page=8`);

  assert.equal(response.status, 200);
  assert.ok(response.body);
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let html = "";

  while (!html.includes("대회 정보를 불러오는 중입니다.")) {
    const { done, value } = await reader.read();
    assert.equal(done, false, "expected the loading state before the page completed");
    html += decoder.decode(value, { stream: true });
  }

  assert.match(html, /대회 정보를 불러오는 중입니다/);
  assert.match(html, /animate-bounce/);
  assert.doesNotMatch(html, /요청한 페이지에 대회가 없습니다/);

  const pendingRead = reader.read();
  const earlyResult = await Promise.race([
    pendingRead,
    delay(150).then(() => null),
  ]);
  assert.notEqual(earlyResult?.done, true, "the API-backed page should still be pending");

  let next = earlyResult ?? (await pendingRead);
  while (!next.done) {
    html += decoder.decode(next.value, { stream: true });
    next = await reader.read();
  }
  html += decoder.decode();
  assert.match(html, /요청한 페이지에 대회가 없습니다/);
});

test("renders the personal-record page and its storage disclosure", async () => {
  const { response, html } = await getPage("/records");

  assert.equal(response.status, 200);
  assert.match(html, /나의 러닝 기록/);
  assert.match(html, /저장된 러닝 기록/);
  assert.match(html, /id="record-race-name"/);
  assert.match(html, /마라톤 대회 이름/);
  assert.match(html, /id="record-distance"/);
  assert.match(html, /<select[^>]*id="record-distance"/);
  assert.match(html, /평균 페이스/);
  assert.match(html, /총 횟수/);
  assert.match(html, /LocalStorage/);
  assert.match(html, /기록을 불러오는 중입니다/);
  assert.match(html, /달력 열기/);
  assert.match(html, /href="\/race"/);
  assert.match(html, /href="\/"/);
});

test("passes a race from the list into the personal-record form", async () => {
  const { response: raceResponse, html: raceHtml } = await getPage("/race");

  assert.equal(raceResponse.status, 200);
  assert.match(raceHtml, /이 대회 기록 추가/);
  assert.match(raceHtml, /href="\/records\?raceName=Mock\+Race\+01/);
  assert.match(raceHtml, /href="\/records\?raceName=Mock\+Race\+01[^\"]*raceLocation=Seoul/);
  assert.match(raceHtml, /href="\/"[^>]*>\s*메인 페이지/);
  assert.match(raceHtml, /href="\/records"[^>]*>\s*개인 기록/);

  const query = new URLSearchParams({
    raceName: "Mock Race 01",
    raceDate: "2026. 12. 20.",
    raceLocation: "Seoul",
    raceCategory: "10km",
    raceOrganizer: "Mock Organizer",
  });
  const recordPage = await getPage(`/records?${query.toString()}`);

  assert.equal(recordPage.response.status, 200);
  assert.match(recordPage.html, /id="record-race-name"[^>]*value="Mock Race 01"/);
  assert.match(recordPage.html, /Mock Organizer/);
  assert.match(recordPage.html, /value="2026-12-20"/);
});

test(
  "updates the prefilled race when navigating from an existing record page",
  { skip: !existsSync(chromePath) },
  async () => {
    await withHeadlessChrome(async ({ evaluate, send, waitFor, sessionId }) => {
      const initialRace = new URLSearchParams({
        raceName: "Previously Selected Race",
        raceDate: "2026. 11. 01.",
        raceLocation: "Busan",
        raceCategory: "5km",
        raceOrganizer: "Previous Organizer",
      });
      await send(
        "Page.navigate",
        { url: `${serverUrl}/records?${initialRace.toString()}` },
        sessionId,
      );
      await waitFor(
        `document.querySelector('#record-race-name')?.value === 'Previously Selected Race'`,
        "the initial race name",
      );

      await evaluate(`document.querySelector('a[href="/race"]')?.click()`);
      await waitFor(`location.pathname === '/race'`, "the race list route");
      await waitFor(
        `Array.from(document.querySelectorAll('a')).some(link => link.href.includes('raceName=Mock+Race+01'))`,
        "the first race record link",
      );
      await evaluate(
        `Array.from(document.querySelectorAll('a')).find(link => link.href.includes('raceName=Mock+Race+01'))?.click()`,
      );
      await waitFor(
        `location.pathname === '/records' && location.search.includes('raceName=Mock+Race+01') && document.querySelector('#record-race-name')?.value === 'Mock Race 01'`,
        "the first race name in the form",
      );

      assert.equal(await evaluate(`document.querySelector('#record-date')?.value`), "2026-12-20");
      assert.deepEqual(
        await evaluate(
          `Array.from(document.querySelector('#record-distance').options, option => option.value).join('|')`,
        ),
        "|10",
      );

      await evaluate(`document.querySelector('a[href="/race"]')?.click()`);
      await waitFor(`location.pathname === '/race'`, "the race list route again");
      await waitFor(
        `Array.from(document.querySelectorAll('a')).some(link => link.href.includes('raceName=Mock+Race+02'))`,
        "the second race record link",
      );
      await evaluate(
        `Array.from(document.querySelectorAll('a')).find(link => link.href.includes('raceName=Mock+Race+02'))?.click()`,
      );
      await waitFor(
        `location.pathname === '/records' && location.search.includes('raceName=Mock+Race+02') && document.querySelector('#record-race-name')?.value === 'Mock Race 02'`,
        "the second race name in the form",
      );

      await evaluate(`(() => {
        const select = document.querySelector('#record-distance');
        Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(select, '10');
        select.dispatchEvent(new Event('change', { bubbles: true }));
        const setInputValue = (id, value) => {
          const input = document.querySelector(id);
          Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, value);
          input.dispatchEvent(new Event('input', { bubbles: true }));
        };
        setInputValue('#record-hours', '0');
        setInputValue('#record-minutes', '50');
        setInputValue('#record-seconds', '0');
        return true;
      })()`);
      await evaluate(`document.querySelector('form')?.requestSubmit()`);
      await waitFor(
        `JSON.parse(localStorage.getItem('pace-running-records-v1') || '[]').length === 1`,
        "the saved race record",
      );
      assert.deepEqual(
        JSON.parse(await evaluate(`JSON.stringify((() => {
          const [record] = JSON.parse(localStorage.getItem('pace-running-records-v1') || '[]');
          return { race: record.race, raceOrigin: record.raceOrigin, distanceKm: record.distanceKm };
        })())`)),
        {
          race: {
            name: "Mock Race 02",
            date: "2026. 12. 20.",
            location: "Seoul",
            category: "10km",
            organizer: "Mock Organizer",
          },
          raceOrigin: {
            name: "Mock Race 02",
            date: "2026. 12. 20.",
            location: "Seoul",
            category: "10km",
            organizer: "Mock Organizer",
          },
          distanceKm: 10,
        },
      );

      await evaluate(`document.querySelector('a[href="/race"]')?.click()`);
      await waitFor(
        `location.pathname === '/race' && !Array.from(document.querySelectorAll('a')).some(link => link.href.includes('raceName=Mock+Race+02'))`,
        "the saved race being hidden from the list",
      );
      await evaluate(`document.querySelector('a[href="/records"]')?.click()`);
      await waitFor(`location.pathname === '/records'`, "the personal-record route");
      await waitFor(
        `!!document.querySelector('button[aria-label$="기록 삭제"]')`,
        "the saved record delete button",
      );
      await evaluate(`document.querySelector('button[aria-label$="기록 삭제"]')?.click()`);
      await waitFor(
        `JSON.parse(localStorage.getItem('pace-running-records-v1') || '[]').length === 0`,
        "the record deletion",
      );
      await evaluate(`document.querySelector('a[href="/race"]')?.click()`);
      await waitFor(
        `location.pathname === '/race' && Array.from(document.querySelectorAll('a')).some(link => link.href.includes('raceName=Mock+Race+02'))`,
        "the deleted race being restored to the list",
      );
    });
  },
);

test("prepares an optional race name while preserving selected race details", () => {
  assert.deepEqual(raceEntryModule.createRecordRace("  Local Marathon  "), {
    name: "Local Marathon",
    date: "",
    location: "",
    category: "",
    organizer: "",
  });

  const race = {
    name: "Original name",
    date: "2026. 12. 20.",
    location: "Seoul",
    category: "10km",
    organizer: "Race Org",
  };
  assert.deepEqual(raceEntryModule.createRecordRace("Updated name", race), {
    ...race,
    name: "Updated name",
  });
  assert.equal(raceEntryModule.createRecordRace("  ", race), undefined);
  assert.equal(raceEntryModule.createRecordRace("a".repeat(241))?.name.length, 240);
});

test("hides races linked to saved records and restores them after record deletion", () => {
  const race = {
    name: "Seoul Marathon",
    date: "2026. 12. 20.",
    location: "Seoul",
    category: "10km",
    organizer: "Race Org",
  };
  const record = {
    id: "linked-run",
    date: "2026-12-20",
    distanceKm: 10,
    durationSeconds: 3600,
    memo: "",
    race: raceEntryModule.createRecordRace("Renamed Marathon", race),
    raceOrigin: raceEntryModule.createRaceIdentity(race),
  };

  assert.deepEqual(raceEntryModule.getUnrecordedRaces([race], [record]), []);
  assert.deepEqual(
    raceEntryModule.getUnrecordedRaces([race], storageModule.removeRecord([record], record.id)),
    [race],
  );
  assert.deepEqual(
    raceEntryModule.getUnrecordedRaces(
      [race],
      [{ ...record, raceOrigin: undefined, race: { ...record.race, name: race.name } }],
    ),
    [],
    "legacy race records with matching details should also be recognized",
  );
  assert.deepEqual(
    raceEntryModule.getUnrecordedRaces(
      [race],
      [{ ...record, raceOrigin: undefined, race: { ...record.race, name: race.name, date: "", location: "", category: "", organizer: "" } }],
    ),
    [race],
    "a matching name alone must not hide a race",
  );
});

test("derives selectable race distances and keeps existing custom distances", () => {
  assert.deepEqual(
    raceEntryModule.getRaceDistances("5km, 10 km, 하프코스, 풀코스"),
    [5, 10, 21.0975, 42.195],
  );
  assert.deepEqual(raceEntryModule.getRaceDistances("10000m"), [10]);
  assert.deepEqual(raceEntryModule.getRaceDistances("참가 종목"), []);
  assert.deepEqual(raceEntryModule.getRecordDistanceOptions("10km", 5), [5, 10]);
  assert.deepEqual(raceEntryModule.getRecordDistanceOptions("", 0), [3, 5, 10, 21.0975, 42.195]);
});

test("calculates average pace from total duration and distance", () => {
  assert.equal(
    storageModule.getAveragePaceSeconds([
      { distanceKm: 5, durationSeconds: 1800 },
      { distanceKm: 10, durationSeconds: 3600 },
    ]),
    360,
  );
  assert.equal(storageModule.getAveragePaceSeconds([]), null);
});

test("suggests only a valid single date from the race date", () => {
  assert.equal(raceEntryModule.getSuggestedRecordDate("2026. 12. 20."), "2026-12-20");
  assert.equal(raceEntryModule.getSuggestedRecordDate("2026년 12월 20일"), "2026-12-20");
  assert.equal(raceEntryModule.getSuggestedRecordDate("2026. 12. 20. - 12. 21."), "");
  assert.equal(raceEntryModule.getSuggestedRecordDate("2026. 02. 31."), "");
});

test("stores, restores, updates, and deletes personal running records", () => {
  const values = new Map();
  const storage = {
    getItem(key) {
      return values.get(key) ?? null;
    },
    setItem(key, value) {
      values.set(key, value);
    },
  };
  const record = {
    id: "run-1",
    date: "2026-12-20",
    distanceKm: 5,
    durationSeconds: 1800,
    memo: "저녁 러닝",
  };

  assert.deepEqual(storageModule.readRecords(storage), []);
  assert.deepEqual(storageModule.parseRecords(JSON.stringify([record])), [record]);
  storageModule.writeRecords(storage, [record]);
  assert.deepEqual(storageModule.readRecords(storage), [record]);

  const race = {
    name: "Original race name",
    date: "2026. 12. 20.",
    location: "Seoul",
    category: "10km",
    organizer: "Race Org",
  };
  const withRace = {
    ...record,
    race: raceEntryModule.createRecordRace("Seoul Marathon", race),
  };
  storageModule.writeRecords(storage, storageModule.upsertRecord([record], withRace));
  assert.deepEqual(storageModule.readRecords(storage), [withRace]);

  const updated = {
    ...withRace,
    distanceKm: 10,
    durationSeconds: 3600,
    memo: "거리 늘리기",
    race: raceEntryModule.createRecordRace("Updated Marathon", withRace.race),
  };
  storageModule.writeRecords(storage, storageModule.upsertRecord([record], updated));
  assert.deepEqual(storageModule.readRecords(storage), [updated]);

  storageModule.writeRecords(storage, storageModule.removeRecord([updated], updated.id));
  assert.deepEqual(storageModule.readRecords(storage), []);
});

test("rejects corrupted records and reports browser storage write failures", () => {
  const invalidStorage = {
    getItem() {
      return "not-json";
    },
    setItem() {
      throw new Error("storage is full");
    },
  };

  assert.throws(() => storageModule.readRecords(invalidStorage), /저장된 기록을 읽을 수 없습니다/);
  assert.throws(
    () => storageModule.writeRecords(invalidStorage, []),
    /storage is full/,
  );
  assert.throws(
    () =>
      storageModule.parseRecords(
        JSON.stringify([{ id: "bad", date: "2026-02-31", distanceKm: 5, durationSeconds: 60, memo: "" }]),
      ),
    /저장된 기록 형식이 올바르지 않습니다/,
  );
  assert.throws(
    () =>
      storageModule.parseRecords(
        JSON.stringify([
          {
            id: "bad-race",
            date: "2026-02-28",
            distanceKm: 5,
            durationSeconds: 60,
            memo: "",
            race: { name: "", date: "", location: "", category: "", organizer: "" },
          },
        ]),
      ),
    /저장된 기록 형식이 올바르지 않습니다/,
  );
});

test("renders the first page with nine races and a next-page link", async () => {
  const { response, html } = await getPage("/race");

  assert.equal(response.status, 200);
  assert.match(html, /Mock Race 01/);
  assert.match(html, /Mock Race 09/);
  assert.doesNotMatch(html, /Mock Race 10/);
  assert.match(html, /href="\/race\?page=2"/);
  assert.match(html, /aria-disabled="true"[^>]*aria-label="이전 페이지"/);
});

test("renders a middle page with adjacent page navigation", async () => {
  const { response, html } = await getPage("/race?page=2");

  assert.equal(response.status, 200);
  assert.match(html, /Mock Race 10/);
  assert.match(html, /Mock Race 18/);
  assert.doesNotMatch(html, /Mock Race 09/);
  assert.match(html, /href="\/race\?page=1"/);
  assert.match(html, /href="\/race\?page=3"/);
});

test("renders the last page and disables next navigation", async () => {
  const { response, html } = await getPage("/race?page=3");

  assert.equal(response.status, 200);
  assert.match(html, /Mock Race 19/);
  assert.match(html, /Mock Race 23/);
  assert.match(html, /aria-disabled="true"[^>]*aria-label="다음 페이지"/);
});

test("offers a last-page link when the requested page is out of range", async () => {
  const { response, html } = await getPage("/race?page=99");

  assert.equal(response.status, 200);
  assert.match(html, /요청한 페이지에 대회가 없습니다/);
  assert.match(html, /마지막 페이지 보기/);
  assert.match(html, /href="\/race\?page=3"/);
  assert.doesNotMatch(html, /Mock Race \d+/);
});

test("falls back to the first page for invalid or duplicate page values", async (t) => {
  for (const pathname of [
    "/race?page=-1",
    "/race?page=1.5",
    "/race?page=9007199254740992",
    "/race?page=1&page=2",
  ]) {
    await t.test(pathname, async () => {
      const { response, html } = await getPage(pathname);

      assert.equal(response.status, 200);
      assert.match(html, /Mock Race 01/);
      assert.match(html, /Mock Race 09/);
      assert.doesNotMatch(html, /Mock Race 10/);
    });
  }
});

test("shows the empty state when the API has no races", async () => {
  const { response, html } = await getPage("/race?page=5");

  assert.equal(response.status, 200);
  assert.match(html, /표시할 대회 정보가 없습니다/);
  assert.doesNotMatch(html, /aria-label="대회 목록 페이지"/);
});

test("shows a safe error when the API request fails", async () => {
  const { response, html } = await getPage("/race?page=9");

  assert.equal(response.status, 200);
  assert.match(html, /대회 정보를 불러오지 못했습니다/);
  assert.doesNotMatch(html, /Mock API failure/);
});

test("never includes the server-side service key in rendered HTML", async () => {
  const { response, html } = await getPage("/race?page=2");

  assert.equal(response.status, 200);
  assert.doesNotMatch(html, new RegExp(serviceKey));
  assert.doesNotMatch(html, /serviceKey=/);
});