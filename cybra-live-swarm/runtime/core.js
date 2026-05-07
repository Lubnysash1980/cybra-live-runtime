import { SwarmEngine } from "../swarm/engine.js";
import { Memory } from "../memory/store.js";
import { RemoteLoader } from "../loader/remote.js";

export class CybraRuntime {
  constructor(repo) {
    this.memory = new Memory();
    this.swarm = new SwarmEngine(this.memory);
    this.loader = new RemoteLoader(repo);
  }

  async loadAgent(name) {
    const mod = await this.loader.load(name);

    if (mod?.default) {
      const instance = new mod.default();
      this.swarm.register(instance);
      console.log("🧬 agent loaded:", name);
    }
  }

  async start() {
    console.log("🧠 Cybra LIVE SWARM started");

    setInterval(async () => {
      const event = {
        type: "tick",
        ts: Date.now()
      };

      const result = await this.swarm.tick(event);

      console.log("🦠 swarm tick:", result);
    }, 1200);
  }
}
