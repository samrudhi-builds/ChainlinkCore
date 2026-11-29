# ChainlinkCore

ChainlinkCore is a small JavaScript console demo of how blocks are numbered, hashed, and linked. Each run builds a fresh chain in memory.

## Run the demo

Install [Bun](https://bun.com/docs/installation). The demo was tested with Bun 1.4.5 and has no package dependencies. From the project directory, run `bun start` or `bun run index.js`.

```text
Block 0: [64-character SHA-256 hash]
Block 1: [64-character SHA-256 hash]
Block 2: [64-character SHA-256 hash]
Chain valid: true
```

The hashes vary because the demo creates new timestamps each time.

## How it works

- The first block, called the genesis block, has index `0` and the predecessor value `"0"`. Each new block increments the index and stores the preceding block’s hash.
- Each block stores a copy of its JSON data. SHA-256 hashes a JSON array containing the index, timestamp, previous hash, and data in that order.
- `isChainValid()` walks the linked list and checks the indexes, previous hashes, recalculated hashes, and tail. This checks internal consistency. Someone who controls the entire chain can recalculate its hashes after changing it.

## Tests

Run `bun test`. The tests cover block numbering, hash inputs, broken links, changed data, invalid input, and the demo output. GitHub Actions runs the demo and tests.

## License

This project is licensed under the MIT License. See [LICENSE.md](LICENSE.md) for details.

Copyright (c) 2025 Samrudhi B
