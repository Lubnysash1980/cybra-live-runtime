import { RemoteLoader } from "../remote/loader.js";
import { SwarmEngine } from "../swarm/engine.js";
import { Memory } from "../memory/store.js";

export class CybraRuntime {
    constructor(repoUrl, options = {}) {
        this.loader = new RemoteLoader(repoUrl, options);
        this.swarm = new SwarmEngine();
        this.memory = new Memory();
        this.running = false;
        this.timer = null;
    }

    async loadAgent(name) {
        const module = await this.loader.load(name);
        if (typeof module?.default !== "function") {
            throw new TypeError(`Remote agent "${name}" must export a default class`);
        }

        const agent = new module.default(this.memory);
        this.swarm.register(agent);
        return agent;
    }

    async tickOnce() {
        const event = {
            type: "tick",
            ts: Date.now(),
        };
        return this.swarm.tick(event);
    }

    async start(options = {}) {
        const intervalMs = Number(options.intervalMs || 1500);
        if (!Number.isInteger(intervalMs) || intervalMs < 100 || intervalMs > 60000) {
            throw new RangeError("intervalMs must be between 100 and 60000");
        }
        if (this.running) return;

        this.running = true;

        const runTick = async () => {
            if (!this.running) return;

            try {
                const result = await this.tickOnce();
                console.log("Cybra swarm tick:", result);
            } catch (error) {
                console.error("Cybra swarm tick failed:", error.message);
            }

            if (this.running) {
                this.timer = setTimeout(runTick, intervalMs);
            }
        };

        await runTick();
    }

    stop() {
        this.running = false;
        if (this.timer) {
            clearTimeout(this.timer);
            this.timer = null;
        }
    }
}
