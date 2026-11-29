import { expect, test } from "bun:test";
import { Block, Blockchain } from "./index.js";

test("starts with exactly one valid genesis block", () => {
  const chain = new Blockchain(1000);
  expect(chain.head).toMatchObject({
    index: 0,
    timestamp: 1000,
    previousHash: "0",
    next: null,
  });
  expect(chain.head).toBe(chain.tail);
  expect(chain.isChainValid()).toBe(true);
});

test("appends blocks in order and links real predecessor hashes", () => {
  const chain = new Blockchain(1000);
  const first = chain.addBlock({ amount: 4 }, 1001);
  const second = chain.addBlock({ amount: 10 }, 1002);
  expect([chain.head.index, first.index, second.index]).toEqual([0, 1, 2]);
  expect(first.previousHash).toBe(chain.head.hash);
  expect(second.previousHash).toBe(first.hash);
  expect(chain.head.next).toBe(first);
  expect(first.next).toBe(second);
  expect(second.next).toBeNull();
  expect(chain.tail).toBe(second);
  expect(chain.isChainValid()).toBe(true);
});

test("hashes equal contents consistently and keeps index and timestamp distinct", () => {
  const block = new Block(1, 1001, { amount: 4 }, "previous");
  const same = new Block(1, 1001, { amount: 4 }, "previous");
  const different = new Block(2, 1000, { amount: 4 }, "previous");
  expect(block.hash).toMatch(/^[a-f0-9]{64}$/);
  expect(block.hash).toBe(same.hash);
  expect(block.hash).not.toBe(different.hash);
  expect(block.hash).not.toBe(new Block(1, 1001, { amount: 5 }, "previous").hash);
});

test("snapshots caller data and rejects changes to the stored contents", () => {
  const chain = new Blockchain(1000);
  const data = { transaction: { amount: 4 } };
  const block = chain.addBlock(data, 1001);
  data.transaction.amount = 8;
  expect(block.data.transaction.amount).toBe(4);
  expect(chain.isChainValid()).toBe(true);
  block.data.transaction.amount = 10;
  expect(chain.isChainValid()).toBe(false);
});

test("rejects a broken previous-hash link", () => {
  const chain = new Blockchain(1000);
  const block = chain.addBlock({ amount: 4 }, 1001);
  block.previousHash = "invalid link";
  block.hash = block.createHash();
  expect(chain.isChainValid()).toBe(false);
});

test("rejects a detached tail and a loop", () => {
  const chain = new Blockchain(1000);
  const block = chain.addBlock(null, 1001);
  chain.head.next = null;
  expect(chain.isChainValid()).toBe(false);
  chain.head.next = block;
  block.next = chain.head;
  expect(chain.isChainValid()).toBe(false);
});

test("supports empty JSON data and rejects unsupported data before adding a block", () => {
  const chain = new Blockchain(1000);
  expect(chain.addBlock(null, 1001).data).toBeNull();
  expect(chain.addBlock([], 1002).data).toEqual([]);
  const last = chain.tail;
  expect(() => chain.addBlock(undefined)).toThrow(TypeError);
  expect(() => chain.addBlock(1n)).toThrow(TypeError);
  expect(chain.tail).toBe(last);
  expect(chain.isChainValid()).toBe(true);
  last.data = 1n;
  expect(chain.isChainValid()).toBe(false);
});

test("the command-line demo prints three numbered blocks and a valid result", () => {
  const demo = Bun.spawnSync([process.execPath, "start"], { cwd: import.meta.dir });
  expect(demo.exitCode).toBe(0);
  const lines = demo.stdout.toString().trim().split("\n");
  expect(lines).toHaveLength(4);
  for (let index = 0; index < 3; index++) {
    expect(lines[index]).toMatch(/^Block [012]: [a-f0-9]{64}$/);
    expect(lines[index].startsWith("Block " + index + ":")).toBe(true);
  }
  expect(lines[3]).toBe("Chain valid: true");
});
