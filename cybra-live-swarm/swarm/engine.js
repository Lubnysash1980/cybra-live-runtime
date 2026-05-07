export class SwarmEngine {
  constructor(memory) {
    this.agents = [];
    this.memory = memory;
  }

  register(agent) {
    this.agents.push(agent);
  }

  async tick(event) {
    const results = [];

    for (const agent of this.agents) {
      const r = await agent.act(event, this.memory);
      results.push(r);
    }

    return results;
  }
}
