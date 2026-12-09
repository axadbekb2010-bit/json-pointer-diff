# json-pointer-diff

Compare JSON documents and report changes using escaped JSON Pointer paths.

Review configuration changes without noise from object key order.

## Run

Requires Node.js 22 or newer. No dependencies, installation, account, or network access required.

```sh
node cli.mjs example.json
# Or pipe a JSON request to stdin:
node cli.mjs < example.json
node --test
```

## Input

Object with before and after JSON values.

```json
{
  "before": {
    "a": 1,
    "x/y": 2
  },
  "after": {
    "a": 3,
    "z": 0
  }
}
```

## Output

```json
[
  {
    "op": "replace",
    "path": "/a",
    "before": 1,
    "value": 3
  },
  {
    "op": "remove",
    "path": "/x~1y",
    "before": 2
  },
  {
    "op": "add",
    "path": "/z",
    "value": 0
  }
]
```

An ordered list of add, remove, and replace changes. Arrays are compared by index.

## Library

```js
import { run } from "./index.mjs";
const result = await run({ before: { a: 1, "x/y": 2 }, after: { a: 3, z: 0 } });
```

The CLI accepts a UTF-8 JSON file path as its only argument, or reads JSON from standard input. It writes JSON to stdout. Invalid input produces an error on stderr and exit code 1. It does not modify input files.

## Scope and limits

This is a change report, not an RFC 6902 patch applier. No move detection. Object keys are sorted; array removals are reported in ascending index order.

Version 0.1.0 is an initial implementation. Review results before using them in a production workflow.

## Development

Run `node --test` after changes. Tests cover examples, edge cases, invalid input, and the CLI protocol. Contributions should include a reproducible example and a regression test.

## License

MIT. See [LICENSE](LICENSE).
