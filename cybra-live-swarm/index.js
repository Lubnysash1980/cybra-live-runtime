import { CybraRuntime } from "./runtime/core.js";

const runtime = new CybraRuntime(
  "https://raw.githubusercontent.com/YOUR_USER/YOUR_REPO/main/remote"
);

async function boot() {
  await runtime.loadAgent("example-agent");
  await runtime.start();
}

boot();
