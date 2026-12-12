import { Buffer } from "buffer";
import { Address } from "@stellar/stellar-sdk";
import {
  AssembledTransaction,
  Client as ContractClient,
  ClientOptions as ContractClientOptions,
  MethodOptions,
  Result,
  Spec as ContractSpec,
} from "@stellar/stellar-sdk/contract";
import type {
  u32,
  i32,
  u64,
  i64,
  u128,
  i128,
  u256,
  i256,
  Option,
  Timepoint,
  Duration,
} from "@stellar/stellar-sdk/contract";
export * from "@stellar/stellar-sdk";
export * as contract from "@stellar/stellar-sdk/contract";
export * as rpc from "@stellar/stellar-sdk/rpc";

if (typeof window !== "undefined") {
  //@ts-ignore Buffer exists
  window.Buffer = window.Buffer || Buffer;
}





export interface Milestone {
  amount: i128;
  delivery_note: string;
  evidence_hash: Option<Buffer>;
  status: MilestoneStatus;
  submitted_at: u64;
  title: string;
}


export interface UserStats {
  deals_completed: u32;
  disputes_involved: u32;
  volume_settled: i128;
}

export enum DealStatus {
  Draft = 0,
  Active = 1,
  Completed = 2,
  Cancelled = 3,
}


export interface EscrowDeal {
  arbiter: string;
  auto_release_secs: u64;
  client: string;
  created_at: u64;
  id: u64;
  milestones: Array<Milestone>;
  provider: string;
  settled_amount: i128;
  status: DealStatus;
  title: string;
  token: string;
  total_amount: i128;
}


export interface MilestoneInput {
  amount: i128;
  title: string;
}


export interface ProtocolConfig {
  admin: string;
  fee_bps: u32;
  paused: boolean;
  treasury: string;
  version: u32;
}

export enum MilestoneStatus {
  Pending = 0,
  Submitted = 1,
  Approved = 2,
  AutoReleased = 3,
  Disputed = 4,
  Resolved = 5,
  Refunded = 6,
}


export interface CreateDealParams {
  arbiter: string;
  auto_release_secs: u64;
  client: string;
  creator: string;
  fund_now: boolean;
  milestones: Array<MilestoneInput>;
  provider: string;
  title: string;
  token: string;
}

export const AegisError = {
  1: {message:"AlreadyInitialized"},
  2: {message:"NotInitialized"},
  3: {message:"Unauthorized"},
  4: {message:"ContractPaused"},
  5: {message:"InvalidFeeBps"},
  6: {message:"InvalidParties"},
  7: {message:"InvalidMilestones"},
  8: {message:"InvalidAutoReleaseWindow"},
  9: {message:"DealNotFound"},
  10: {message:"InvalidDealStatus"},
  11: {message:"InvalidMilestoneIndex"},
  12: {message:"InvalidMilestoneStatus"},
  13: {message:"AutoReleaseNotReady"},
  14: {message:"InvalidSplitBps"}
}













export interface Client {
  /**
   * Construct and simulate a version transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Returns the deployed contract schema version.
   */
  version: (options?: MethodOptions) => Promise<AssembledTransaction<u32>>

  /**
   * Construct and simulate a get_deal transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  get_deal: ({deal_id}: {deal_id: u64}, options?: MethodOptions) => Promise<AssembledTransaction<Result<EscrowDeal>>>

  /**
   * Construct and simulate a fund_deal transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Funds a `Draft` deal (e.g. from a shareable Aegis Payment Link), locking tokens in the vault.
   */
  fund_deal: ({deal_id}: {deal_id: u64}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a get_admin transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Returns the current protocol administrator address.
   */
  get_admin: (options?: MethodOptions) => Promise<AssembledTransaction<Result<string>>>

  /**
   * Construct and simulate a is_paused transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Returns whether the protocol emergency circuit-breaker is active.
   */
  is_paused: (options?: MethodOptions) => Promise<AssembledTransaction<boolean>>

  /**
   * Construct and simulate a get_config transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Returns the full protocol configuration.
   */
  get_config: (options?: MethodOptions) => Promise<AssembledTransaction<Result<ProtocolConfig>>>

  /**
   * Construct and simulate a initialize transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Initializes the Aegis Escrow protocol configuration.
   */
  initialize: ({admin, treasury, fee_bps}: {admin: string, treasury: string, fee_bps: u32}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a set_paused transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Toggles the emergency pause state. Requires admin authorization.
   */
  set_paused: ({paused}: {paused: boolean}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a update_fee transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Updates protocol treasury address and fee (in basis points, max 500 = 5%).
   */
  update_fee: ({treasury, fee_bps}: {treasury: string, fee_bps: u32}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a create_deal transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Creates a new multi-milestone escrow deal.
   * - If `fund_now == true`, atomically locks `total_amount` from `client` into the Soroban vault (`DealStatus::Active`).
   * - If `fund_now == false`, creates a shareable invoice/payment link (`DealStatus::Draft`) that `client` can fund later via `fund_deal`.
   */
  create_deal: ({params}: {params: CreateDealParams}, options?: MethodOptions) => Promise<AssembledTransaction<Result<u64>>>

  /**
   * Construct and simulate a raise_dispute transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Freezes a Pending or Submitted milestone for neutral arbitration, halting any auto-release timer.
   * Callable by either the client or the provider.
   */
  raise_dispute: ({caller, deal_id, milestone_index}: {caller: string, deal_id: u64, milestone_index: u32}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a get_deal_count transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  get_deal_count: (options?: MethodOptions) => Promise<AssembledTransaction<u64>>

  /**
   * Construct and simulate a get_user_stats transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Returns on-chain Aegis Trust & Reputation statistics for an address.
   */
  get_user_stats: ({user}: {user: string}, options?: MethodOptions) => Promise<AssembledTransaction<UserStats>>

  /**
   * Construct and simulate a transfer_admin transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Transfers protocol administration to a new address.
   */
  transfer_admin: ({new_admin}: {new_admin: string}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a get_deals_batch transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Batch query returning multiple deals in a single RPC simulation call.
   */
  get_deals_batch: ({deal_ids}: {deal_ids: Array<u64>}, options?: MethodOptions) => Promise<AssembledTransaction<Array<EscrowDeal>>>

  /**
   * Construct and simulate a resolve_dispute transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Designated arbiter resolves a disputed milestone using a basis-point split (`0..=10_000`).
   * Example: `provider_bps = 7000` pays 70% (minus protocol fee) to provider and refunds 30% to client.
   */
  resolve_dispute: ({deal_id, milestone_index, provider_bps}: {deal_id: u64, milestone_index: u32, provider_bps: u32}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a get_client_deals transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  get_client_deals: ({client}: {client: string}, options?: MethodOptions) => Promise<AssembledTransaction<Array<u64>>>

  /**
   * Construct and simulate a refund_milestone transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Voluntary 100% refund of an unsettled milestone back to the client (zero protocol fee).
   * Callable by the provider when a milestone cannot be delivered.
   */
  refund_milestone: ({deal_id, milestone_index}: {deal_id: u64, milestone_index: u32}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a submit_milestone transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Provider submits deliverable proof (SHA-256 hash + delivery link/note) for a milestone,
   * starting the Anti-Ghosting auto-release countdown.
   */
  submit_milestone: ({deal_id, milestone_index, evidence_hash, delivery_note}: {deal_id: u64, milestone_index: u32, evidence_hash: Buffer, delivery_note: string}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a approve_milestone transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Client approves a milestone (either Pending or Submitted), immediately releasing funds to the provider.
   */
  approve_milestone: ({deal_id, milestone_index}: {deal_id: u64, milestone_index: u32}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a cancel_draft_deal transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Cancels an unfunded `Draft` deal. Callable by either the client or provider.
   */
  cancel_draft_deal: ({caller, deal_id}: {caller: string, deal_id: u64}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a get_arbiter_deals transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  get_arbiter_deals: ({arbiter}: {arbiter: string}, options?: MethodOptions) => Promise<AssembledTransaction<Array<u64>>>

  /**
   * Construct and simulate a claim_auto_release transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Anti-Ghosting Shield: Releases funds to the provider if the client has neither approved
   * nor disputed within `auto_release_secs` after milestone submission.
   */
  claim_auto_release: ({deal_id, milestone_index}: {deal_id: u64, milestone_index: u32}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a get_provider_deals transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   */
  get_provider_deals: ({provider}: {provider: string}, options?: MethodOptions) => Promise<AssembledTransaction<Array<u64>>>

}
export class Client extends ContractClient {
  static async deploy<T = Client>(
    /** Options for initializing a Client as well as for calling a method, with extras specific to deploying. */
    options: MethodOptions &
      Omit<ContractClientOptions, "contractId"> & {
        /** The hash of the Wasm blob, which must already be installed on-chain. */
        wasmHash: Buffer | string;
        /** Salt used to generate the contract's ID. Passed through to {@link Operation.createCustomContract}. Default: random. */
        salt?: Buffer | Uint8Array;
        /** The format used to decode `wasmHash`, if it's provided as a string. */
        format?: "hex" | "base64";
      }
  ): Promise<AssembledTransaction<T>> {
    return ContractClient.deploy(null, options)
  }
  constructor(public readonly options: ContractClientOptions) {
    super(
      new ContractSpec([ "AAAAAAAAAC1SZXR1cm5zIHRoZSBkZXBsb3llZCBjb250cmFjdCBzY2hlbWEgdmVyc2lvbi4AAAAAAAAHdmVyc2lvbgAAAAAAAAAAAQAAAAQ=",
        "AAAAAAAAAAAAAAAIZ2V0X2RlYWwAAAABAAAAAAAAAAdkZWFsX2lkAAAAAAYAAAABAAAD6QAAB9AAAAAKRXNjcm93RGVhbAAAAAAH0AAAAApBZWdpc0Vycm9yAAA=",
        "AAAAAAAAAF1GdW5kcyBhIGBEcmFmdGAgZGVhbCAoZS5nLiBmcm9tIGEgc2hhcmVhYmxlIEFlZ2lzIFBheW1lbnQgTGluayksIGxvY2tpbmcgdG9rZW5zIGluIHRoZSB2YXVsdC4AAAAAAAAJZnVuZF9kZWFsAAAAAAAAAQAAAAAAAAAHZGVhbF9pZAAAAAAGAAAAAQAAA+kAAAACAAAH0AAAAApBZWdpc0Vycm9yAAA=",
        "AAAAAAAAADNSZXR1cm5zIHRoZSBjdXJyZW50IHByb3RvY29sIGFkbWluaXN0cmF0b3IgYWRkcmVzcy4AAAAACWdldF9hZG1pbgAAAAAAAAAAAAABAAAD6QAAABMAAAfQAAAACkFlZ2lzRXJyb3IAAA==",
        "AAAAAAAAAEFSZXR1cm5zIHdoZXRoZXIgdGhlIHByb3RvY29sIGVtZXJnZW5jeSBjaXJjdWl0LWJyZWFrZXIgaXMgYWN0aXZlLgAAAAAAAAlpc19wYXVzZWQAAAAAAAAAAAAAAQAAAAE=",
        "AAAAAAAAAChSZXR1cm5zIHRoZSBmdWxsIHByb3RvY29sIGNvbmZpZ3VyYXRpb24uAAAACmdldF9jb25maWcAAAAAAAAAAAABAAAD6QAAB9AAAAAOUHJvdG9jb2xDb25maWcAAAAAB9AAAAAKQWVnaXNFcnJvcgAA",
        "AAAAAAAAADRJbml0aWFsaXplcyB0aGUgQWVnaXMgRXNjcm93IHByb3RvY29sIGNvbmZpZ3VyYXRpb24uAAAACmluaXRpYWxpemUAAAAAAAMAAAAAAAAABWFkbWluAAAAAAAAEwAAAAAAAAAIdHJlYXN1cnkAAAATAAAAAAAAAAdmZWVfYnBzAAAAAAQAAAABAAAD6QAAAAIAAAfQAAAACkFlZ2lzRXJyb3IAAA==",
        "AAAAAAAAAEBUb2dnbGVzIHRoZSBlbWVyZ2VuY3kgcGF1c2Ugc3RhdGUuIFJlcXVpcmVzIGFkbWluIGF1dGhvcml6YXRpb24uAAAACnNldF9wYXVzZWQAAAAAAAEAAAAAAAAABnBhdXNlZAAAAAAAAQAAAAEAAAPpAAAAAgAAB9AAAAAKQWVnaXNFcnJvcgAA",
        "AAAAAAAAAEpVcGRhdGVzIHByb3RvY29sIHRyZWFzdXJ5IGFkZHJlc3MgYW5kIGZlZSAoaW4gYmFzaXMgcG9pbnRzLCBtYXggNTAwID0gNSUpLgAAAAAACnVwZGF0ZV9mZWUAAAAAAAIAAAAAAAAACHRyZWFzdXJ5AAAAEwAAAAAAAAAHZmVlX2JwcwAAAAAEAAAAAQAAA+kAAAACAAAH0AAAAApBZWdpc0Vycm9yAAA=",
        "AAAAAAAAASdDcmVhdGVzIGEgbmV3IG11bHRpLW1pbGVzdG9uZSBlc2Nyb3cgZGVhbC4KLSBJZiBgZnVuZF9ub3cgPT0gdHJ1ZWAsIGF0b21pY2FsbHkgbG9ja3MgYHRvdGFsX2Ftb3VudGAgZnJvbSBgY2xpZW50YCBpbnRvIHRoZSBTb3JvYmFuIHZhdWx0IChgRGVhbFN0YXR1czo6QWN0aXZlYCkuCi0gSWYgYGZ1bmRfbm93ID09IGZhbHNlYCwgY3JlYXRlcyBhIHNoYXJlYWJsZSBpbnZvaWNlL3BheW1lbnQgbGluayAoYERlYWxTdGF0dXM6OkRyYWZ0YCkgdGhhdCBgY2xpZW50YCBjYW4gZnVuZCBsYXRlciB2aWEgYGZ1bmRfZGVhbGAuAAAAAAtjcmVhdGVfZGVhbAAAAAABAAAAAAAAAAZwYXJhbXMAAAAAB9AAAAAQQ3JlYXRlRGVhbFBhcmFtcwAAAAEAAAPpAAAABgAAB9AAAAAKQWVnaXNFcnJvcgAA",
        "AAAAAAAAAJBGcmVlemVzIGEgUGVuZGluZyBvciBTdWJtaXR0ZWQgbWlsZXN0b25lIGZvciBuZXV0cmFsIGFyYml0cmF0aW9uLCBoYWx0aW5nIGFueSBhdXRvLXJlbGVhc2UgdGltZXIuCkNhbGxhYmxlIGJ5IGVpdGhlciB0aGUgY2xpZW50IG9yIHRoZSBwcm92aWRlci4AAAANcmFpc2VfZGlzcHV0ZQAAAAAAAAMAAAAAAAAABmNhbGxlcgAAAAAAEwAAAAAAAAAHZGVhbF9pZAAAAAAGAAAAAAAAAA9taWxlc3RvbmVfaW5kZXgAAAAABAAAAAEAAAPpAAAAAgAAB9AAAAAKQWVnaXNFcnJvcgAA",
        "AAAAAAAAAAAAAAAOZ2V0X2RlYWxfY291bnQAAAAAAAAAAAABAAAABg==",
        "AAAAAAAAAERSZXR1cm5zIG9uLWNoYWluIEFlZ2lzIFRydXN0ICYgUmVwdXRhdGlvbiBzdGF0aXN0aWNzIGZvciBhbiBhZGRyZXNzLgAAAA5nZXRfdXNlcl9zdGF0cwAAAAAAAQAAAAAAAAAEdXNlcgAAABMAAAABAAAH0AAAAAlVc2VyU3RhdHMAAAA=",
        "AAAAAAAAADNUcmFuc2ZlcnMgcHJvdG9jb2wgYWRtaW5pc3RyYXRpb24gdG8gYSBuZXcgYWRkcmVzcy4AAAAADnRyYW5zZmVyX2FkbWluAAAAAAABAAAAAAAAAAluZXdfYWRtaW4AAAAAAAATAAAAAQAAA+kAAAACAAAH0AAAAApBZWdpc0Vycm9yAAA=",
        "AAAAAAAAAEVCYXRjaCBxdWVyeSByZXR1cm5pbmcgbXVsdGlwbGUgZGVhbHMgaW4gYSBzaW5nbGUgUlBDIHNpbXVsYXRpb24gY2FsbC4AAAAAAAAPZ2V0X2RlYWxzX2JhdGNoAAAAAAEAAAAAAAAACGRlYWxfaWRzAAAD6gAAAAYAAAABAAAD6gAAB9AAAAAKRXNjcm93RGVhbAAA",
        "AAAAAAAAAL5EZXNpZ25hdGVkIGFyYml0ZXIgcmVzb2x2ZXMgYSBkaXNwdXRlZCBtaWxlc3RvbmUgdXNpbmcgYSBiYXNpcy1wb2ludCBzcGxpdCAoYDAuLj0xMF8wMDBgKS4KRXhhbXBsZTogYHByb3ZpZGVyX2JwcyA9IDcwMDBgIHBheXMgNzAlIChtaW51cyBwcm90b2NvbCBmZWUpIHRvIHByb3ZpZGVyIGFuZCByZWZ1bmRzIDMwJSB0byBjbGllbnQuAAAAAAAPcmVzb2x2ZV9kaXNwdXRlAAAAAAMAAAAAAAAAB2RlYWxfaWQAAAAABgAAAAAAAAAPbWlsZXN0b25lX2luZGV4AAAAAAQAAAAAAAAADHByb3ZpZGVyX2JwcwAAAAQAAAABAAAD6QAAAAIAAAfQAAAACkFlZ2lzRXJyb3IAAA==",
        "AAAAAAAAAAAAAAAQZ2V0X2NsaWVudF9kZWFscwAAAAEAAAAAAAAABmNsaWVudAAAAAAAEwAAAAEAAAPqAAAABg==",
        "AAAAAAAAAJZWb2x1bnRhcnkgMTAwJSByZWZ1bmQgb2YgYW4gdW5zZXR0bGVkIG1pbGVzdG9uZSBiYWNrIHRvIHRoZSBjbGllbnQgKHplcm8gcHJvdG9jb2wgZmVlKS4KQ2FsbGFibGUgYnkgdGhlIHByb3ZpZGVyIHdoZW4gYSBtaWxlc3RvbmUgY2Fubm90IGJlIGRlbGl2ZXJlZC4AAAAAABByZWZ1bmRfbWlsZXN0b25lAAAAAgAAAAAAAAAHZGVhbF9pZAAAAAAGAAAAAAAAAA9taWxlc3RvbmVfaW5kZXgAAAAABAAAAAEAAAPpAAAAAgAAB9AAAAAKQWVnaXNFcnJvcgAA",
        "AAAAAAAAAIpQcm92aWRlciBzdWJtaXRzIGRlbGl2ZXJhYmxlIHByb29mIChTSEEtMjU2IGhhc2ggKyBkZWxpdmVyeSBsaW5rL25vdGUpIGZvciBhIG1pbGVzdG9uZSwKc3RhcnRpbmcgdGhlIEFudGktR2hvc3RpbmcgYXV0by1yZWxlYXNlIGNvdW50ZG93bi4AAAAAABBzdWJtaXRfbWlsZXN0b25lAAAABAAAAAAAAAAHZGVhbF9pZAAAAAAGAAAAAAAAAA9taWxlc3RvbmVfaW5kZXgAAAAABAAAAAAAAAANZXZpZGVuY2VfaGFzaAAAAAAAA+4AAAAgAAAAAAAAAA1kZWxpdmVyeV9ub3RlAAAAAAAAEAAAAAEAAAPpAAAAAgAAB9AAAAAKQWVnaXNFcnJvcgAA",
        "AAAAAAAAAGdDbGllbnQgYXBwcm92ZXMgYSBtaWxlc3RvbmUgKGVpdGhlciBQZW5kaW5nIG9yIFN1Ym1pdHRlZCksIGltbWVkaWF0ZWx5IHJlbGVhc2luZyBmdW5kcyB0byB0aGUgcHJvdmlkZXIuAAAAABFhcHByb3ZlX21pbGVzdG9uZQAAAAAAAAIAAAAAAAAAB2RlYWxfaWQAAAAABgAAAAAAAAAPbWlsZXN0b25lX2luZGV4AAAAAAQAAAABAAAD6QAAAAIAAAfQAAAACkFlZ2lzRXJyb3IAAA==",
        "AAAAAAAAAExDYW5jZWxzIGFuIHVuZnVuZGVkIGBEcmFmdGAgZGVhbC4gQ2FsbGFibGUgYnkgZWl0aGVyIHRoZSBjbGllbnQgb3IgcHJvdmlkZXIuAAAAEWNhbmNlbF9kcmFmdF9kZWFsAAAAAAAAAgAAAAAAAAAGY2FsbGVyAAAAAAATAAAAAAAAAAdkZWFsX2lkAAAAAAYAAAABAAAD6QAAAAIAAAfQAAAACkFlZ2lzRXJyb3IAAA==",
        "AAAAAAAAAAAAAAARZ2V0X2FyYml0ZXJfZGVhbHMAAAAAAAABAAAAAAAAAAdhcmJpdGVyAAAAABMAAAABAAAD6gAAAAY=",
        "AAAAAAAAAJtBbnRpLUdob3N0aW5nIFNoaWVsZDogUmVsZWFzZXMgZnVuZHMgdG8gdGhlIHByb3ZpZGVyIGlmIHRoZSBjbGllbnQgaGFzIG5laXRoZXIgYXBwcm92ZWQKbm9yIGRpc3B1dGVkIHdpdGhpbiBgYXV0b19yZWxlYXNlX3NlY3NgIGFmdGVyIG1pbGVzdG9uZSBzdWJtaXNzaW9uLgAAAAASY2xhaW1fYXV0b19yZWxlYXNlAAAAAAACAAAAAAAAAAdkZWFsX2lkAAAAAAYAAAAAAAAAD21pbGVzdG9uZV9pbmRleAAAAAAEAAAAAQAAA+kAAAACAAAH0AAAAApBZWdpc0Vycm9yAAA=",
        "AAAAAAAAAAAAAAASZ2V0X3Byb3ZpZGVyX2RlYWxzAAAAAAABAAAAAAAAAAhwcm92aWRlcgAAABMAAAABAAAD6gAAAAY=",
        "AAAAAQAAAAAAAAAAAAAACU1pbGVzdG9uZQAAAAAAAAYAAAAAAAAABmFtb3VudAAAAAAACwAAAAAAAAANZGVsaXZlcnlfbm90ZQAAAAAAABAAAAAAAAAADWV2aWRlbmNlX2hhc2gAAAAAAAPoAAAD7gAAACAAAAAAAAAABnN0YXR1cwAAAAAH0AAAAA9NaWxlc3RvbmVTdGF0dXMAAAAAAAAAAAxzdWJtaXR0ZWRfYXQAAAAGAAAAAAAAAAV0aXRsZQAAAAAAABA=",
        "AAAAAQAAAAAAAAAAAAAACVVzZXJTdGF0cwAAAAAAAAMAAAAAAAAAD2RlYWxzX2NvbXBsZXRlZAAAAAAEAAAAAAAAABFkaXNwdXRlc19pbnZvbHZlZAAAAAAAAAQAAAAAAAAADnZvbHVtZV9zZXR0bGVkAAAAAAAL",
        "AAAAAwAAAAAAAAAAAAAACkRlYWxTdGF0dXMAAAAAAAQAAABEQ3JlYXRlZCAoZS5nLiBGcmVlbGFuY2VyIFBheW1lbnQgTGluaykgYXdhaXRpbmcgY2xpZW50IHRva2VuIGRlcG9zaXQAAAAFRHJhZnQAAAAAAAAAAAAAJkZ1bmRlZCBhbmQgbG9ja2VkIGluIHRoZSBTb3JvYmFuIHZhdWx0AAAAAAAGQWN0aXZlAAAAAAABAAAAFkFsbCBtaWxlc3RvbmVzIHNldHRsZWQAAAAAAAlDb21wbGV0ZWQAAAAAAAACAAAAHkNhbmNlbGxlZCB3aGlsZSBzdGlsbCBpbiBEcmFmdAAAAAAACUNhbmNlbGxlZAAAAAAAAAM=",
        "AAAAAQAAAAAAAAAAAAAACkVzY3Jvd0RlYWwAAAAAAAwAAAAAAAAAB2FyYml0ZXIAAAAAEwAAAAAAAAARYXV0b19yZWxlYXNlX3NlY3MAAAAAAAAGAAAAAAAAAAZjbGllbnQAAAAAABMAAAAAAAAACmNyZWF0ZWRfYXQAAAAAAAYAAAAAAAAAAmlkAAAAAAAGAAAAAAAAAAptaWxlc3RvbmVzAAAAAAPqAAAH0AAAAAlNaWxlc3RvbmUAAAAAAAAAAAAACHByb3ZpZGVyAAAAEwAAAAAAAAAOc2V0dGxlZF9hbW91bnQAAAAAAAsAAAAAAAAABnN0YXR1cwAAAAAH0AAAAApEZWFsU3RhdHVzAAAAAAAAAAAABXRpdGxlAAAAAAAAEAAAAAAAAAAFdG9rZW4AAAAAAAATAAAAAAAAAAx0b3RhbF9hbW91bnQAAAAL",
        "AAAAAQAAAAAAAAAAAAAADk1pbGVzdG9uZUlucHV0AAAAAAACAAAAAAAAAAZhbW91bnQAAAAAAAsAAAAAAAAABXRpdGxlAAAAAAAAEA==",
        "AAAAAQAAAAAAAAAAAAAADlByb3RvY29sQ29uZmlnAAAAAAAFAAAAAAAAAAVhZG1pbgAAAAAAABMAAAAAAAAAB2ZlZV9icHMAAAAABAAAAAAAAAAGcGF1c2VkAAAAAAABAAAAAAAAAAh0cmVhc3VyeQAAABMAAAAAAAAAB3ZlcnNpb24AAAAABA==",
        "AAAAAwAAAAAAAAAAAAAAD01pbGVzdG9uZVN0YXR1cwAAAAAHAAAAAAAAAAdQZW5kaW5nAAAAAAAAAAAAAAAACVN1Ym1pdHRlZAAAAAAAAAEAAAAAAAAACEFwcHJvdmVkAAAAAgAAAAAAAAAMQXV0b1JlbGVhc2VkAAAAAwAAAAAAAAAIRGlzcHV0ZWQAAAAEAAAAAAAAAAhSZXNvbHZlZAAAAAUAAAAAAAAACFJlZnVuZGVkAAAABg==",
        "AAAAAQAAAAAAAAAAAAAAEENyZWF0ZURlYWxQYXJhbXMAAAAJAAAAAAAAAAdhcmJpdGVyAAAAABMAAAAAAAAAEWF1dG9fcmVsZWFzZV9zZWNzAAAAAAAABgAAAAAAAAAGY2xpZW50AAAAAAATAAAAAAAAAAdjcmVhdG9yAAAAABMAAAAAAAAACGZ1bmRfbm93AAAAAQAAAAAAAAAKbWlsZXN0b25lcwAAAAAD6gAAB9AAAAAOTWlsZXN0b25lSW5wdXQAAAAAAAAAAAAIcHJvdmlkZXIAAAATAAAAAAAAAAV0aXRsZQAAAAAAABAAAAAAAAAABXRva2VuAAAAAAAAEw==",
        "AAAABAAAAAAAAAAAAAAACkFlZ2lzRXJyb3IAAAAAAA4AAAAAAAAAEkFscmVhZHlJbml0aWFsaXplZAAAAAAAAQAAAAAAAAAOTm90SW5pdGlhbGl6ZWQAAAAAAAIAAAAAAAAADFVuYXV0aG9yaXplZAAAAAMAAAAAAAAADkNvbnRyYWN0UGF1c2VkAAAAAAAEAAAAAAAAAA1JbnZhbGlkRmVlQnBzAAAAAAAABQAAAAAAAAAOSW52YWxpZFBhcnRpZXMAAAAAAAYAAAAAAAAAEUludmFsaWRNaWxlc3RvbmVzAAAAAAAABwAAAAAAAAAYSW52YWxpZEF1dG9SZWxlYXNlV2luZG93AAAACAAAAAAAAAAMRGVhbE5vdEZvdW5kAAAACQAAAAAAAAARSW52YWxpZERlYWxTdGF0dXMAAAAAAAAKAAAAAAAAABVJbnZhbGlkTWlsZXN0b25lSW5kZXgAAAAAAAALAAAAAAAAABZJbnZhbGlkTWlsZXN0b25lU3RhdHVzAAAAAAAMAAAAAAAAABNBdXRvUmVsZWFzZU5vdFJlYWR5AAAAAA0AAAAAAAAAD0ludmFsaWRTcGxpdEJwcwAAAAAO",
        "AAAABQAAAAAAAAAAAAAAD0RlYWxGdW5kZWRFdmVudAAAAAABAAAAEWRlYWxfZnVuZGVkX2V2ZW50AAAAAAAAAwAAAAAAAAAHZGVhbF9pZAAAAAAGAAAAAAAAAAAAAAAGY2xpZW50AAAAAAATAAAAAAAAAAAAAAAMdG90YWxfYW1vdW50AAAACwAAAAAAAAAC",
        "AAAABQAAAAAAAAAAAAAAD0ZlZVVwZGF0ZWRFdmVudAAAAAABAAAAEWZlZV91cGRhdGVkX2V2ZW50AAAAAAAAAgAAAAAAAAAIdHJlYXN1cnkAAAATAAAAAAAAAAAAAAAHZmVlX2JwcwAAAAAEAAAAAAAAAAI=",
        "AAAABQAAAAAAAAAAAAAAEERlYWxDcmVhdGVkRXZlbnQAAAABAAAAEmRlYWxfY3JlYXRlZF9ldmVudAAAAAAABgAAAAAAAAAHZGVhbF9pZAAAAAAGAAAAAAAAAAAAAAAGY2xpZW50AAAAAAATAAAAAAAAAAAAAAAIcHJvdmlkZXIAAAATAAAAAAAAAAAAAAAFdG9rZW4AAAAAAAATAAAAAAAAAAAAAAAMdG90YWxfYW1vdW50AAAACwAAAAAAAAAAAAAABmZ1bmRlZAAAAAAAAQAAAAAAAAAC",
        "AAAABQAAAAAAAAAAAAAAEEluaXRpYWxpemVkRXZlbnQAAAABAAAAEWluaXRpYWxpemVkX2V2ZW50AAAAAAAAAwAAAAAAAAAFYWRtaW4AAAAAAAATAAAAAAAAAAAAAAAIdHJlYXN1cnkAAAATAAAAAAAAAAAAAAAHZmVlX2JwcwAAAAAEAAAAAAAAAAI=",
        "AAAABQAAAAAAAAAAAAAAEVBhdXNlVG9nZ2xlZEV2ZW50AAAAAAAAAQAAABNwYXVzZV90b2dnbGVkX2V2ZW50AAAAAAEAAAAAAAAABnBhdXNlZAAAAAAAAQAAAAAAAAAC",
        "AAAABQAAAAAAAAAAAAAAEkRlYWxDYW5jZWxsZWRFdmVudAAAAAAAAQAAABRkZWFsX2NhbmNlbGxlZF9ldmVudAAAAAIAAAAAAAAAB2RlYWxfaWQAAAAABgAAAAAAAAAAAAAADGNhbmNlbGxlZF9ieQAAABMAAAAAAAAAAg==",
        "AAAABQAAAAAAAAAAAAAAFERpc3B1dGVSZXNvbHZlZEV2ZW50AAAAAQAAABZkaXNwdXRlX3Jlc29sdmVkX2V2ZW50AAAAAAAGAAAAAAAAAAdkZWFsX2lkAAAAAAYAAAAAAAAAAAAAAA9taWxlc3RvbmVfaW5kZXgAAAAABAAAAAAAAAAAAAAADHByb3ZpZGVyX2JwcwAAAAQAAAAAAAAAAAAAAA9wcm92aWRlcl9wYXlvdXQAAAAACwAAAAAAAAAAAAAADWNsaWVudF9yZWZ1bmQAAAAAAAALAAAAAAAAAAAAAAAMcHJvdG9jb2xfZmVlAAAACwAAAAAAAAAC",
        "AAAABQAAAAAAAAAAAAAAFUFkbWluVHJhbnNmZXJyZWRFdmVudAAAAAAAAAEAAAAXYWRtaW5fdHJhbnNmZXJyZWRfZXZlbnQAAAAAAgAAAAAAAAAOcHJldmlvdXNfYWRtaW4AAAAAABMAAAAAAAAAAAAAAAluZXdfYWRtaW4AAAAAAAATAAAAAAAAAAI=",
        "AAAABQAAAAAAAAAAAAAAFk1pbGVzdG9uZURpc3B1dGVkRXZlbnQAAAAAAAEAAAAYbWlsZXN0b25lX2Rpc3B1dGVkX2V2ZW50AAAAAwAAAAAAAAAHZGVhbF9pZAAAAAAGAAAAAAAAAAAAAAAPbWlsZXN0b25lX2luZGV4AAAAAAQAAAAAAAAAAAAAAAtkaXNwdXRlZF9ieQAAAAATAAAAAAAAAAI=",
        "AAAABQAAAAAAAAAAAAAAFk1pbGVzdG9uZVJlZnVuZGVkRXZlbnQAAAAAAAEAAAAYbWlsZXN0b25lX3JlZnVuZGVkX2V2ZW50AAAAAwAAAAAAAAAHZGVhbF9pZAAAAAAGAAAAAAAAAAAAAAAPbWlsZXN0b25lX2luZGV4AAAAAAQAAAAAAAAAAAAAAA1jbGllbnRfcmVmdW5kAAAAAAAACwAAAAAAAAAC",
        "AAAABQAAAAAAAAAAAAAAFk1pbGVzdG9uZVJlbGVhc2VkRXZlbnQAAAAAAAEAAAAYbWlsZXN0b25lX3JlbGVhc2VkX2V2ZW50AAAABQAAAAAAAAAHZGVhbF9pZAAAAAAGAAAAAAAAAAAAAAAPbWlsZXN0b25lX2luZGV4AAAAAAQAAAAAAAAAAAAAAA9wcm92aWRlcl9wYXlvdXQAAAAACwAAAAAAAAAAAAAADHByb3RvY29sX2ZlZQAAAAsAAAAAAAAAAAAAAA1hdXRvX3JlbGVhc2VkAAAAAAAAAQAAAAAAAAAC",
        "AAAABQAAAAAAAAAAAAAAF01pbGVzdG9uZVN1Ym1pdHRlZEV2ZW50AAAAAAEAAAAZbWlsZXN0b25lX3N1Ym1pdHRlZF9ldmVudAAAAAAAAAQAAAAAAAAAB2RlYWxfaWQAAAAABgAAAAAAAAAAAAAAD21pbGVzdG9uZV9pbmRleAAAAAAEAAAAAAAAAAAAAAANZXZpZGVuY2VfaGFzaAAAAAAAA+4AAAAgAAAAAAAAAAAAAAAJdW5sb2NrX2F0AAAAAAAABgAAAAAAAAAC" ]),
      options
    )
  }
  public readonly fromJSON = {
    version: this.txFromJSON<u32>,
        get_deal: this.txFromJSON<Result<EscrowDeal>>,
        fund_deal: this.txFromJSON<Result<void>>,
        get_admin: this.txFromJSON<Result<string>>,
        is_paused: this.txFromJSON<boolean>,
        get_config: this.txFromJSON<Result<ProtocolConfig>>,
        initialize: this.txFromJSON<Result<void>>,
        set_paused: this.txFromJSON<Result<void>>,
        update_fee: this.txFromJSON<Result<void>>,
        create_deal: this.txFromJSON<Result<u64>>,
        raise_dispute: this.txFromJSON<Result<void>>,
        get_deal_count: this.txFromJSON<u64>,
        get_user_stats: this.txFromJSON<UserStats>,
        transfer_admin: this.txFromJSON<Result<void>>,
        get_deals_batch: this.txFromJSON<Array<EscrowDeal>>,
        resolve_dispute: this.txFromJSON<Result<void>>,
        get_client_deals: this.txFromJSON<Array<u64>>,
        refund_milestone: this.txFromJSON<Result<void>>,
        submit_milestone: this.txFromJSON<Result<void>>,
        approve_milestone: this.txFromJSON<Result<void>>,
        cancel_draft_deal: this.txFromJSON<Result<void>>,
        get_arbiter_deals: this.txFromJSON<Array<u64>>,
        claim_auto_release: this.txFromJSON<Result<void>>,
        get_provider_deals: this.txFromJSON<Array<u64>>
  }
}