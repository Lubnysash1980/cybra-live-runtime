export class Memory {
  constructor() {
    this.state = new Map();
  }

  set(k, v) {
    this.state.set(k, v);
  }

  get(k) {
    return this.state.get(k);
  }
}
