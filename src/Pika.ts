import * as Crypto from "expo-crypto";
import * as Application from "expo-application";
import { Platform } from "react-native";
import { Snowflake } from "./Snowflake";
import { toBase64Url, fromBase64Url } from "./base64url";
import type {
  PikaPrefixDefinition,
  DecodedPika,
  PikaInitializationOptions,
  LowercasePrefixInit,
} from "./types";

export const VALID_PREFIX = /^[a-z0-9_]+$/i;
export const DEFAULT_EPOCH = 1640995200000n; // Jan 1 2022

export class InvalidPrefixError extends TypeError {
  constructor(prefix: string) {
    super(
      `invalid prefix; prefixes must be alphanumeric (a-z0-9_) and may include underscores; received: ${prefix}`
    );
  }
}

function getSecureRandomHex(byteCount: number): string {
  const bytes = Crypto.getRandomBytes(byteCount);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function hashStringToNodeId(str: string): bigint {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  return BigInt(Math.abs(hash) % 1024);
}

function computeNodeId(): bigint {
  try {
    let deviceId: string | null = null;

    if (Platform.OS === "android") {
      const getAndroidId = (Application as { getAndroidId?: () => string })
        .getAndroidId;
      if (typeof getAndroidId === "function") {
        deviceId = getAndroidId();
      }
    }

    if (!deviceId) {
      deviceId = Application.applicationId ?? Application.applicationName;
    }

    if (deviceId) {
      return hashStringToNodeId(deviceId);
    }
  } catch {
    // Fall through to random
  }

  console.warn(
    "[expo-pika-id] Could not compute node ID from device, falling back to 0. " +
      "For distributed systems, provide an explicit nodeId."
  );

  return 0n;
}

export class Pika<Prefixes extends string> {
  public readonly prefixes: Record<string, PikaPrefixDefinition<Prefixes>> = {};
  readonly #snowflake: Snowflake;
  readonly #suppressPrefixWarnings: boolean;
  #nodeId: bigint;

  constructor(
    prefixes: readonly LowercasePrefixInit<Prefixes>[],
    { nodeId, ...opts }: PikaInitializationOptions = {}
  ) {
    this.#nodeId =
      nodeId !== undefined ? BigInt(nodeId) % 1024n : computeNodeId();
    this.#snowflake = new Snowflake(opts.epoch || DEFAULT_EPOCH, this.#nodeId);
    this.#suppressPrefixWarnings = opts.suppressPrefixWarnings ?? false;

    const prefixRecord: Record<string, PikaPrefixDefinition<Prefixes>> = {};
    for (const definition of prefixes) {
      const prefix =
        typeof definition === "string" ? definition : definition.prefix;

      if (!VALID_PREFIX.test(prefix)) {
        throw new InvalidPrefixError(prefix);
      }

      if (typeof definition === "string") {
        prefixRecord[definition] = { prefix: definition as Prefixes };
      } else {
        prefixRecord[prefix] = definition as PikaPrefixDefinition<Prefixes>;
      }
    }
    this.prefixes = prefixRecord;
  }

  validate<T extends Prefixes = Prefixes>(
    maybeId: string,
    expectPrefix?: T
  ): maybeId is `${T}_${string}` {
    if (typeof maybeId !== "string") {
      return false;
    }

    const s = maybeId.split("_");
    const tail = s[s.length - 1];
    const prefix = s.slice(0, s.length - 1).join("_");

    if (!tail) {
      return false;
    }

    if (expectPrefix && prefix !== expectPrefix) {
      return false;
    }

    if (expectPrefix) {
      return prefix === expectPrefix;
    }

    return prefix in this.prefixes;
  }

  gen<Prefix extends Prefixes>(prefix: Prefix): `${Prefix}_${string}` {
    if (!VALID_PREFIX.test(prefix)) {
      throw new InvalidPrefixError(prefix);
    }

    if (!this.prefixes[prefix] && !this.#suppressPrefixWarnings) {
      console.warn(
        `[expo-pika-id] Unregistered prefix (${prefix}) was used. This can cause unknown behavior.`
      );
    }

    const snowflake = this.#snowflake.gen();
    const securePrefix = this.prefixes[prefix]?.secure
      ? `s_${getSecureRandomHex(16)}_`
      : "";

    return `${prefix.toLowerCase()}_${toBase64Url(securePrefix + snowflake)}` as `${Prefix}_${string}`;
  }

  public genSnowflake(): string {
    return this.#snowflake.gen();
  }

  public decode(id: string): DecodedPika<Prefixes> {
    const s = id.split("_");
    const tail = s[s.length - 1];
    const prefix = s.slice(0, s.length - 1).join("_") as Prefixes;

    const decodedTail = fromBase64Url(tail);
    const sf = decodedTail.split("_").pop();

    if (!sf) {
      throw new Error("attempted to decode invalid pika; tail was corrupt");
    }

    const { id: snowflake, ...v } = this.#snowflake.deconstruct(sf);

    return {
      prefix,
      tail,
      prefix_record: this.prefixes[prefix],
      prefixRecord: this.prefixes[prefix],
      snowflake,
      version: 1,
      ...v,
    };
  }
}

export type InferPrefixes<T extends Pika<any>> = T extends Pika<infer P>
  ? P
  : never;
export type InferIds<T extends Pika<any>> = T extends Pika<infer P>
  ? `${P}_${string}`
  : never;
