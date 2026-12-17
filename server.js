import "dotenv/config";
import crypto from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";

const directory = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const port = Number(process.env.PORT || 3000);
const turnUrlPattern = /^turns?:[A-Za-z0-9.:[\]_-]+(?::\d+)?(?:\?[A-Za-z0-9=&_-]+)?$/i;

app.disable("x-powered-by");
app.get(["/", "/private-watch"], (request, response) => {
  response.sendFile(path.join(directory, "private-watch.html"));
});

app.get("/healthz", (request, response) => {
  response.status(200).json({ status: "ok" });
});

app.get("/api/private-watch/ice-config", (request, response) => {
  const iceServers = [{ urls: ["stun:stun.l.google.com:19302"] }];
  const turnUrls = String(process.env.TURN_URLS || "").split(",").map(value => value.trim())
    .filter(value => turnUrlPattern.test(value));
  const sharedSecret = String(process.env.TURN_SHARED_SECRET || "");

  if (turnUrls.length && sharedSecret.length >= 32) {
    const expiresAt = Math.floor(Date.now() / 1000) + 3600;
    const username = `${expiresAt}:${crypto.randomBytes(8).toString("hex")}`;
    const credential = crypto.createHmac("sha1", sharedSecret).update(username).digest("base64");
    iceServers.push({ urls: turnUrls, username, credential });
  }

  response.set("Cache-Control", "no-store").json({
    iceServers,
    turnConfigured: iceServers.length > 1
  });
});

app.listen(port, process.env.HOST || "0.0.0.0", () => {
  console.log(`Private Watch is running on port ${port}`);
});