export class SwarmEngine {
  constructor() {
    this.agents = [];
  }

  register(agent) {
    this.agents.push(agent);
  }

  async tick(event) {
    return Promise.all(
      this.agents.map(a => a.act(event))
    );
  }
}
