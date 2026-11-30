import { keccak256, stringToHex } from 'viem';

/**
 * Canonical EIP-191 message builders shared between frontend (signMessage)
 * and backend API (verifyMessage) to prevent tampering or replay across actions.
 */
export function buildProjectMetadataMessage(params: {
  projectId: number;
  client: string;
  metadataHash: string;
  issuedAt: number;
}): string {
  return [
    'PactFlow Escrow Metadata Authorization',
    `Action: SAVE_PROJECT_METADATA`,
    `ChainId: 84532`,
    `ProjectId: ${params.projectId}`,
    `Client: ${params.client.toLowerCase()}`,
    `MetadataHash: ${params.metadataHash.toLowerCase()}`,
    `IssuedAt: ${params.issuedAt}`,
  ].join('\n');
}

export function buildDeliverableMessage(params: {
  projectId: number;
  milestoneIndex: number;
  deliverableHash: string;
  issuedAt: number;
}): string {
  return [
    'PactFlow Escrow Deliverable Authorization',
    `Action: SUBMIT_DELIVERABLE`,
    `ChainId: 84532`,
    `ProjectId: ${params.projectId}`,
    `MilestoneIndex: ${params.milestoneIndex}`,
    `DeliverableHash: ${params.deliverableHash.toLowerCase()}`,
    `IssuedAt: ${params.issuedAt}`,
  ].join('\n');
}

export function buildDisputeMessage(params: {
  projectId: number;
  milestoneIndex: number;
  reasonHash: string;
  issuedAt: number;
}): string {
  return [
    'PactFlow Escrow Dispute Authorization',
    `Action: RAISE_DISPUTE`,
    `ChainId: 84532`,
    `ProjectId: ${params.projectId}`,
    `MilestoneIndex: ${params.milestoneIndex}`,
    `ReasonHash: ${params.reasonHash.toLowerCase()}`,
    `IssuedAt: ${params.issuedAt}`,
  ].join('\n');
}

export function buildResolutionMessage(params: {
  projectId: number;
  milestoneIndex: number;
  clientBps: number;
  resolutionHash: string;
  issuedAt: number;
}): string {
  return [
    'PactFlow Escrow Arbitration Authorization',
    `Action: RESOLVE_DISPUTE`,
    `ChainId: 84532`,
    `ProjectId: ${params.projectId}`,
    `MilestoneIndex: ${params.milestoneIndex}`,
    `ClientBps: ${params.clientBps}`,
    `ResolutionHash: ${params.resolutionHash.toLowerCase()}`,
    `IssuedAt: ${params.issuedAt}`,
  ].join('\n');
}

export function hashPayload(value: unknown): `0x${string}` {
  return keccak256(stringToHex(JSON.stringify(value)));
}
