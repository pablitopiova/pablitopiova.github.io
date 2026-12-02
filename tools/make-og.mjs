// Renders the social preview (assets/og.png) and the icons (assets/favicon.png,
// assets/apple-touch-icon.png) with a local headless Edge or Chrome. Run after
// changing tools/og-card.html or assets/brand/logo.png.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = path.resolve(import.meta.dirname, "..");
const browsers = [
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
];
const browser = browsers.find((b) => fs.existsSync(b));
if (!browser) throw new Error("No Edge or Chrome found to render the images.");

function shot(html, out, w, h) {
  execFileSync(browser, ["--headless", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1", "--default-background-color=00000000",
    `--window-size=${w},${h}`, `--screenshot=${path.join(root, out)}`, pathToFileURL(path.join(root, html)).href], { stdio: "ignore" });
  console.log(`${out} (${w}x${h})`);
}

// Icon pages are generated here so the logo is centered on a square, padded canvas.
const iconHtml = (size, pad, bg) => `<!doctype html><html><body style="margin:0;width:${size}px;height:${size}px;display:grid;place-items:center;background:${bg}">
<img src="../assets/brand/logo.png" style="max-width:${size - pad * 2}px;max-height:${size - pad * 2}px"></body></html>`;
const tmp = (name, html) => { const f = path.join(root, "tools", name); fs.writeFileSync(f, html); return path.relative(root, f); };

shot("tools/og-card.html", "assets/og.png", 1200, 630);
const fav = tmp(".icon-64.html", iconHtml(64, 2, "transparent"));
const apple = tmp(".icon-180.html", iconHtml(180, 24, "#ffffff"));
shot(fav, "assets/favicon.png", 64, 64);
shot(apple, "assets/apple-touch-icon.png", 180, 180);
fs.rmSync(path.join(root, fav));
fs.rmSync(path.join(root, apple));
