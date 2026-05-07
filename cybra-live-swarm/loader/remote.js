export class RemoteLoader {
  constructor(baseUrl) {
    this.baseUrl = baseUrl;
    this.cache = new Map();
  }

  async load(name) {
    const url = `${this.baseUrl}/${name}.js`;

    try {
      console.log("🌐 loading:", url);

      const mod = await import(url + `?v=${Date.now()}`);

      this.cache.set(name, mod);

      return mod;
    } catch (e) {
      console.log("⚠️ fallback:", name);

      return this.cache.get(name) || null;
    }
  }
}
