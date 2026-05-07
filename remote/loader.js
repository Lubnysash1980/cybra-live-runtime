export class RemoteLoader {
  constructor(baseUrl) {
    this.baseUrl = baseUrl;
    this.cache = new Map();
  }

  async load(moduleName) {
    const url = `${this.baseUrl}/${moduleName}.js?cache=${Date.now()}`;

    try {
      console.log("🌐 loading remote module:", url);

      const mod = await import(url);

      this.cache.set(moduleName, mod);

      return mod;
    } catch (e) {
      console.log("⚠️ remote load failed:", moduleName);
      return this.cache.get(moduleName) || null;
    }
  }
}
