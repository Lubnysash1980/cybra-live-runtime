export default class ExampleAgent {
  constructor() {
    this.energy = 100;
  }

  async act(event, memory) {
    const last = memory.get("counter") || 0;

    const next = last + 1;
    memory.set("counter", next);

    this.energy--;

    return {
      agent: "ExampleAgent",
      event: event.type,
      counter: next,
      energy: this.energy
    };
  }
}
