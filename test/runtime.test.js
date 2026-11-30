import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";

import { RemoteLoader } from "../remote/loader.js";
import { SwarmEngine } from "../swarm/engine.js";
import { Memory } from "../memory/store.js";
import { CybraRuntime } from "../runtime/core.js";

test("RemoteLoader requires HTTPS", () => {
    assert.throws(
        () => new RemoteLoader("http://example.test/remote", { integrity: {} }),
        /HTTPS/,
    );
});

test("RemoteLoader rejects path traversal names before fetching", async () => {
    const loader = new RemoteLoader("https://example.test/remote", { integrity: {} });
    await assert.rejects(loader.load("../outside"), /Invalid remote module name/);
});

test("RemoteLoader verifies integrity before importing a self-contained module", async () => {
    const source = 'export default class Agent { act() { return "verified"; } }';
    const hash = createHash("sha256").update(source, "utf8").digest("hex");
    const originalFetch = globalThis.fetch;
    let fetchCount = 0;

    globalThis.fetch = async () => {
        fetchCount += 1;
        return new Response(source, { status: 200 });
    };

    try {
        const loader = new RemoteLoader("https://example.test/remote", {
            integrity: { agent: hash },
        });
        const module = await loader.load("agent");
        const instance = new module.default();

        assert.equal(instance.act(), "verified");
        await loader.load("agent");
        assert.equal(fetchCount, 1);
    } finally {
        globalThis.fetch = originalFetch;
    }
});

test("RemoteLoader rejects a module whose hash does not match", async () => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = async () => new Response(
        'export default class Agent {}',
        { status: 200 },
    );

    try {
        const loader = new RemoteLoader("https://example.test/remote", {
            integrity: { agent: "a".repeat(64) },
        });
        await assert.rejects(loader.load("agent"), /integrity check failed/);
    } finally {
        globalThis.fetch = originalFetch;
    }
});

test("SwarmEngine isolates an agent failure from other agents", async () => {
    const engine = new SwarmEngine();
    engine.register({ act: async () => "ok" });
    engine.register({ act: async () => { throw new Error("agent failed"); } });

    const results = await engine.tick({ type: "tick" });
    assert.equal(results[0].status, "fulfilled");
    assert.equal(results[0].result, "ok");
    assert.equal(results[1].status, "rejected");
    assert.equal(results[1].error, "agent failed");
});

test("SwarmEngine rejects invalid and duplicate agents", () => {
    const engine = new SwarmEngine();
    const agent = { act: async () => true };

    assert.throws(() => engine.register({}), /act/);
    engine.register(agent);
    assert.throws(() => engine.register(agent), /already registered/);
});

test("Memory stores and retrieves values", () => {
    const memory = new Memory();
    memory.set("counter", 3);
    assert.equal(memory.get("counter"), 3);
    assert.equal(memory.get("missing"), undefined);
});

test("CybraRuntime stop cancels future scheduled ticks", async () => {
    const runtime = new CybraRuntime("https://example.test/remote", { integrity: {} });
    let calls = 0;
    runtime.swarm.register({ act: async () => { calls += 1; } });

    await runtime.start({ intervalMs: 100 });
    runtime.stop();
    await new Promise((resolve) => setTimeout(resolve, 150));

    assert.equal(calls, 1);
    assert.equal(runtime.running, false);
});
