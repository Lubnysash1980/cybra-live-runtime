export class SwarmEngine {
    constructor() {
        this.agents = [];
    }

    register(agent) {
        if (!agent || typeof agent.act !== "function") {
            throw new TypeError("Agent must expose an async act(event) function");
        }
        if (this.agents.includes(agent)) {
            throw new Error("Agent is already registered");
        }
        this.agents.push(agent);
        return agent;
    }

    unregister(agent) {
        const index = this.agents.indexOf(agent);
        if (index === -1) return false;
        this.agents.splice(index, 1);
        return true;
    }

    async tick(event) {
        const results = await Promise.allSettled(
            this.agents.map((agent) => Promise.resolve().then(() => agent.act(event))),
        );

        return results.map((result, index) => {
            if (result.status === "fulfilled") {
                return { status: "fulfilled", result: result.value };
            }
            return {
                status: "rejected",
                agentIndex: index,
                error: result.reason instanceof Error ? result.reason.message : String(result.reason),
            };
        });
    }
}
