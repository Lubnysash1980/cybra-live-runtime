import { CybraRuntime } from "../runtime/core.js";

const integrity = {
    "example-agent": "8e5c84c0ead1908cdf5a97fc29792945c6ce638b5216713a8094de4853aa40f8",
};
const baseUrl = process.env.CYBRA_AGENT_BASE_URL
    || "https://raw.githubusercontent.com/Lubnysash1980/cybra-live-runtime/master/remote";

const runtime = new CybraRuntime(baseUrl, { integrity });

async function boot() {
    await runtime.loadAgent("example-agent");
    await runtime.start();
}

const shutdown = () => runtime.stop();
process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);

boot().catch((error) => {
    console.error("CYBRA live swarm failed to start:", error.message);
    process.exitCode = 1;
});
