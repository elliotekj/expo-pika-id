import type {
  EpochResolvable,
  SnowflakeGenOptions,
  DeconstructedSnowflake,
} from "./types";

/**
 * A class for generating and deconstructing snowflakes.
 *
 * Pika has put its own spin on Twitter snowflakes to simplify deployment
 * and setup. Instead of having a separate worker and process ID, we have
 * one node ID that takes up the 10 bits these fields would usually use.
 *
 * If we have a snowflake `963584775274749952n` we can represent it as binary:
 * ```
 * 64                                          22           12          0
 *  000011010101111101011111011110000011001010  0001000101  000000000000
 *           number of ms since epoch            node id      sequence
 * ```
 */
export class Snowflake {
  #epoch: bigint;
  #nodeId: bigint;
  #seq = 0n;
  #lastSequenceExhaustion = 0;

  constructor(epoch: EpochResolvable, nodeId: number | bigint) {
    this.#epoch = this.normalizeEpoch(epoch);
    this.#nodeId = BigInt(nodeId);
  }

  public get nodeId(): number {
    return Number(this.#nodeId);
  }

  public gen({ timestamp = Date.now() }: SnowflakeGenOptions = {}): string {
    const nTimestamp = this.normalizeEpoch(timestamp);

    if (this.#seq === 4095n && timestamp === this.#lastSequenceExhaustion) {
      while (Date.now() - (timestamp as number) < 1) {
        continue;
      }
    }

    this.#seq = this.#seq >= 4095n ? 0n : this.#seq + 1n;
    if (this.#seq === 4095n) this.#lastSequenceExhaustion = Date.now();

    return (
      ((nTimestamp - this.#epoch) << 22n) |
      ((this.#nodeId & 0b1111111111n) << 12n) |
      this.#seq
    ).toString();
  }

  public deconstruct(id: string | bigint): DeconstructedSnowflake {
    const bigIntId = BigInt(id);

    return {
      id: bigIntId,
      timestamp: (bigIntId >> 22n) + this.#epoch,
      nodeId: Number((bigIntId >> 12n) & 0b1111111111n),
      seq: Number(bigIntId & 0b111111111111n),
      epoch: this.#epoch,
    };
  }

  private normalizeEpoch(epoch: EpochResolvable): bigint {
    return BigInt(epoch instanceof Date ? epoch.getTime() : epoch);
  }
}
