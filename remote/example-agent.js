export default class ExampleAgent {
  constructor(memory) {
    this.memory = memory;
  }

  async act(event) {
    const prev = this.memory.get("last") || 0;

    const next = prev + 1;
    this.memory.set("last", next);

    return {
      agent: "ExampleAgent",
      tick: event.ts,
      state: next
    };
  }
}
