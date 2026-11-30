import { createHash } from "node:crypto";

export class RemoteLoader {
    constructor(baseUrl, options = {}) {
        const parsedUrl = new URL(baseUrl);
        if (parsedUrl.protocol !== "https:") {
            throw new TypeError("Remote agent base URL must use HTTPS");
        }

        this.baseUrl = parsedUrl.href.replace(/\/+$/, "");
        this.integrity = { ...(options.integrity || {}) };
        this.timeoutMs = Number(options.timeoutMs || 5000);
        this.maxSourceBytes = Number(options.maxSourceBytes || 256_000);
        this.cache = new Map();

        if (!Number.isInteger(this.timeoutMs) || this.timeoutMs < 100 || this.timeoutMs > 30000) {
            throw new RangeError("timeoutMs must be between 100 and 30000");
        }
        if (!Number.isInteger(this.maxSourceBytes) || this.maxSourceBytes < 1 || this.maxSourceBytes > 1_000_000) {
            throw new RangeError("maxSourceBytes must be between 1 and 1000000");
        }
    }

    async load(moduleName) {
        if (typeof moduleName !== "string" || !/^[a-z0-9][a-z0-9_-]{0,63}$/i.test(moduleName)) {
            throw new TypeError("Invalid remote module name");
        }

        const expectedHash = this.integrity[moduleName];
        if (typeof expectedHash !== "string" || !/^[a-f0-9]{64}$/i.test(expectedHash)) {
            throw new Error(`No trusted SHA-256 integrity hash configured for module: ${moduleName}`);
        }

        if (this.cache.has(moduleName)) {
            return this.cache.get(moduleName);
        }

        const url = new URL(`${moduleName}.js`, `${this.baseUrl}/`);
        let response;
        try {
            response = await fetch(url, {
                cache: "no-store",
                signal: AbortSignal.timeout(this.timeoutMs),
                headers: { Accept: "text/javascript" },
            });
        } catch (error) {
            const cached = this.cache.get(moduleName);
            if (cached) return cached;
            throw new Error(`Remote module request failed: ${error.message}`);
        }

        if (!response.ok) {
            throw new Error(`Remote module request failed with HTTP ${response.status}`);
        }

        const source = await response.text();
        if (Buffer.byteLength(source, "utf8") > this.maxSourceBytes) {
            throw new Error("Remote module exceeds the configured size limit");
        }

        // Only self-contained modules are allowed; relative imports are not supported in data URLs.
        if (/^\s*import\s/m.test(source) || /\bimport\s*\(/.test(source) || /\bexport\s+(?:\*|\{[\s\S]*?\})\s+from\b/.test(source)) {
            throw new Error("Remote modules may not import additional code");
        }

        const actualHash = createHash("sha256").update(source, "utf8").digest("hex");
        if (actualHash !== expectedHash.toLowerCase()) {
            throw new Error(`Remote module integrity check failed: ${moduleName}`);
        }

        const dataUrl = `data:text/javascript;base64,${Buffer.from(source, "utf8").toString("base64")}`;
        const loadedModule = await import(dataUrl);
        this.cache.set(moduleName, loadedModule);
        return loadedModule;
    }
}
