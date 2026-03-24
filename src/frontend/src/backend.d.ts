import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface HighScoreEntry {
    level: bigint;
    score: bigint;
    timestamp: Time;
}
export type Time = bigint;
export interface backendInterface {
    getAllHighScores(): Promise<Array<HighScoreEntry>>;
    getHighScore(level: bigint): Promise<HighScoreEntry | null>;
    saveHighScore(level: bigint, score: bigint): Promise<void>;
}
