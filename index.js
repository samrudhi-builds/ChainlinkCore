import { createHash } from "node:crypto";

export class Block {
  constructor(index, timestamp, data, previousHash = "0") {
    const serializedData = JSON.stringify(data);
    if (serializedData === undefined) {
      throw new TypeError("Block data must be JSON-serializable.");
    }

    this.index = index;
    this.timestamp = timestamp;
    this.data = JSON.parse(serializedData);
    this.previousHash = previousHash;
    this.hash = this.createHash();
    this.next = null;
  }

  createHash() {
    const contents = JSON.stringify([
      this.index,
      this.timestamp,
      this.previousHash,
      this.data,
    ]);
    return createHash("sha256").update(contents).digest("hex");
  }
}

export class Blockchain {
  constructor(timestamp = Date.now()) {
    this.head = new Block(0, timestamp, "Genesis Block");
    this.tail = this.head;
  }

  addBlock(data, timestamp = Date.now()) {
    const block = new Block(this.tail.index + 1, timestamp, data, this.tail.hash);
    this.tail.next = block;
    this.tail = block;
    return block;
  }

  isChainValid() {
    let index = 0;
    let previousHash = "0";
    let lastBlock = null;

    try {
      for (let block = this.head; block !== null; block = block.next) {
        if (!(block instanceof Block) ||
            block.index !== index ||
            block.previousHash !== previousHash ||
            block.hash !== block.createHash()) {
          return false;
        }

        lastBlock = block;
        previousHash = block.hash;
        index++;
      }
    } catch (error) {
      if (error instanceof TypeError) return false;
      throw error;
    }

    return lastBlock !== null && lastBlock === this.tail;
  }

  printChain() {
    for (let block = this.head; block !== null; block = block.next) {
      console.log("Block " + block.index + ": " + block.hash);
    }
  }
}

if (import.meta.main) {
  const blockchain = new Blockchain();
  blockchain.addBlock({ amount: 4 });
  blockchain.addBlock({ amount: 10 });
  blockchain.printChain();
  console.log("Chain valid: " + blockchain.isChainValid());
}
