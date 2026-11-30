# CYBRA Live Runtime

Node.js ES-module runtime for local agent orchestration.

## Security model

- Remote agent URLs must use HTTPS.
- Module names are restricted to simple identifiers; path traversal is rejected.
- Every remote module must have a pinned SHA-256 digest in the runtime's integrity map.
- Remote modules must be self-contained; additional imports are rejected.
- Downloads have a timeout and source-size limit.
- Remote modules execute with the privileges of the Node.js process. Only pin code you trust, and run the runtime with the least privileges required.

## Install and test

```bash
npm ci
npm test
```

## Library exports

`index.js` exports `CybraRuntime`, `RemoteLoader`, `SwarmEngine`, and `Memory`.

The `cybra-live-swarm/` directory is a launcher example that uses the same root runtime and integrity-pinned example agent.
