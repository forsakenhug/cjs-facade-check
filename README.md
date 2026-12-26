# CJS Facade Check

Compare a tiny JSON export contract from a Node baseline with the same contract emitted by your production bundler. This catches a build that succeeds but loses or changes a value at the CommonJS/ESM boundary. No dependencies; requires Node 22 or newer.

    node check.mjs evidence/node.json evidence/turbopack-before.json
    node check.mjs evidence/node.json evidence/turbopack-named.json

Exit 0 means the compared keys and values match, 1 means they differ, and 2 means the inputs were unreadable or not JSON objects. Use synthetic public values; the checker prints differing values and does not execute either input.

## A real production build

On Windows, Node and a Webpack build of Next.js 16.6.0-canary.36 produced the same two values. The Turbopack build succeeded but emitted null instead of a known value reached through a default import from a CommonJS module with an __esModule marker. A statically visible named CommonJS export, imported by name from the same module, worked in that build. The files in evidence/ are the original Node and prerendered build outputs. The guard caught the first mismatch and passed when the fixture switched to that explicit named export.

Expose a test-only static route returning a small JSON object with the values your application needs. Collect the baseline by importing the same facade in Node, then compare the route body from the actual production build. The workaround assumes the CommonJS export is statically detectable; do not assume it works for dynamic exports. There is no framework patch and no inference from build exit code alone.

Run the six CLI tests with:

    node --test check.test.mjs

## Reproduce the included fixture

The fixture is self-contained. In example/, install the pinned dependencies with
npm install --ignore-scripts, then run the following PowerShell commands:

    $env:NEXT_TELEMETRY_DISABLED = '1'
    $env:QA_BUILDER = 'webpack'
    npx --no-install next build --webpack
    $env:QA_BUILDER = 'turbo'
    npx --no-install next build --turbopack
    node ../check.mjs ../evidence/node.json .next-turbo/server/app/contract.body

To repeat the passing Turbopack build, remove the default import and change
observed to [tone, tone] in example/fixture/check.mjs. Regenerate both baselines
if you edit the fixture values. This is an example, not a general substitute for
integration tests.
