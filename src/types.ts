export type EpochResolvable = number | bigint | Date;

export interface SnowflakeGenOptions {
  timestamp?: EpochResolvable;
}

export interface DeconstructedSnowflake {
  id: bigint;
  timestamp: bigint;
  nodeId: number;
  seq: number;
  epoch: bigint;
}

export interface PikaPrefixDefinition<P extends string> {
  prefix: P;
  description?: string;
  secure?: boolean;
  metadata?: Record<string, unknown>;
}

export interface DecodedPika<P extends string>
  extends Omit<DeconstructedSnowflake, "id"> {
  prefix: P;
  tail: string;
  snowflake: bigint;
  nodeId: number;
  seq: number;
  version: 1;
  prefixRecord: PikaPrefixDefinition<P>;
  /** @deprecated use `.prefixRecord` instead */
  prefix_record: PikaPrefixDefinition<P>;
}

export interface PikaInitializationOptions {
  epoch?: EpochResolvable;
  nodeId?: number;
  suppressPrefixWarnings?: boolean;
  disableLowercase?: boolean;
}

export type PrefixInit<V extends string> = V | PikaPrefixDefinition<V>;
export type LowercasePrefixInit<V extends string> = Lowercase<V> extends V
  ? PrefixInit<V>
  : PrefixInit<Lowercase<V>>;
