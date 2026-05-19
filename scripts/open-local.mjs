import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const port = Number(process.env.PORT ?? 5173);
const url = `http://127.0.0.1:${port}/`;
const serverScript = path.join(root, "scripts", "dev-server.mjs");
const runtimeDir = path.join(root, ".runtime");
const pidFile = path.join(runtimeDir, "delphy-server.pid");

function sleep(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function isServerReady() {
  return new Promise((resolve) => {
    const request = http.get(url, (response) => {
      response.resume();
      resolve(response.statusCode !== undefined && response.statusCode < 500);
    });

    request.setTimeout(600, () => {
      request.destroy();
      resolve(false);
    });

    request.on("error", () => resolve(false));
  });
}

function startServer() {
  const child = spawn(process.execPath, [serverScript], {
    cwd: root,
    detached: true,
    env: {
      ...process.env,
      PORT: String(port)
    },
    stdio: "ignore",
    windowsHide: true
  });

  mkdirSync(runtimeDir, { recursive: true });
  writeFileSync(pidFile, String(child.pid), "utf8");
  child.unref();
}

function openBrowser() {
  if (process.platform === "win32") {
    const child = spawn("cmd", ["/c", "start", "", url], {
      detached: true,
      stdio: "ignore",
      windowsHide: true
    });
    child.unref();
    return;
  }

  const command = process.platform === "darwin" ? "open" : "xdg-open";
  const child = spawn(command, [url], {
    detached: true,
    stdio: "ignore"
  });
  child.unref();
}

let ready = await isServerReady();

if (!ready) {
  startServer();

  for (let index = 0; index < 30; index += 1) {
    await sleep(150);
    ready = await isServerReady();

    if (ready) {
      break;
    }
  }
}

if (!ready) {
  console.error(`Delphy local server could not start at ${url}`);
  process.exitCode = 1;
} else {
  openBrowser();
  console.log(`Delphy opened: ${url}`);
}
