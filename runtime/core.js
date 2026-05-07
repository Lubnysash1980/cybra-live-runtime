import { RemoteLoader } from "../remote/loader.js";
import { SwarmEngine } from "../swarm/engine.js";
import { Memory } from "../memory/store.js";

export class CybraRuntime {
  constructor(repoUrl) {
    this.loader = new RemoteLoader(repoUrl);
    this.swarm = new SwarmEngine();
    this.memory = new Memory();
  }

  async loadAgent(name) {
    const mod = await this.loader.load(name);

    if (mod?.default) {
      this.swarm.register(new mod.default(this.memory));
    }
  }

  async start() {
    console.log("🧠 Cybra LIVE runtime started");

    // heartbeat loop
    setInterval(async () => {
      const event = {
        type: "tick",
        ts: Date.now()
      };

      const result = await this.swarm.tick(event);

      console.log("🧬 swarm tick:", result);
    }, 1500);
  }
}
