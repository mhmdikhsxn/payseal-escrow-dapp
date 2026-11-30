import { z } from 'zod';
import { MILESTONE_STATUSES, PROJECT_STATUSES } from './contracts.js';

export const ethereumAddressSchema = z
  .string()
  .regex(/^0x[a-fA-F0-9]{40}$/, 'Invalid EVM wallet address (expected 0x + 40 hex chars)');

export const bytes32HexSchema = z
  .string()
  .regex(/^0x[a-fA-F0-9]{64}$/, 'Invalid bytes32 hash');

export const txHashSchema = z
  .string()
  .regex(/^0x[a-fA-F0-9]{64}$/, 'Invalid transaction hash');

export const milestoneMetadataInputSchema = z.object({
  index: z.number().int().min(0).max(19),
  title: z.string().trim().min(1, 'Milestone title is required').max(200),
  scope: z.string().trim().min(1, 'Deliverable scope is required').max(2000),
  amount: z.number().positive('Milestone amount must be greater than 0'),
  deadline: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Deadline must use YYYY-MM-DD format'),
});

export const signedAuthEnvelopeSchema = z.object({
  signer: ethereumAddressSchema,
  signature: z.string().regex(/^0x[a-fA-F0-9]+$/, 'Invalid EIP-191 signature'),
  issuedAt: z.number().int().positive(),
});

export const createProjectMetadataSchema = z.object({
  projectId: z.number().int().positive(),
  title: z.string().trim().min(1, 'Project title is required').max(200),
  category: z.string().trim().min(1).max(80),
  description: z.string().trim().max(4000).default(''),
  client: ethereumAddressSchema,
  freelancer: ethereumAddressSchema,
  arbiter: ethereumAddressSchema,
  arbiterFeeBps: z.number().int().min(0).max(1000),
  metadataHash: bytes32HexSchema,
  txHash: txHashSchema.optional(),
  milestones: z.array(milestoneMetadataInputSchema).min(1).max(20),
  auth: signedAuthEnvelopeSchema,
});

export const submitDeliverableSchema = z.object({
  deliverableUrl: z.string().trim().url('Deliverable URL must be a valid URL (https://...)'),
  deliverableNotes: z.string().trim().max(4000).default(''),
  deliverableHash: bytes32HexSchema,
  txHash: txHashSchema.optional(),
  auth: signedAuthEnvelopeSchema,
});

export const raiseDisputeMetadataSchema = z.object({
  reason: z.string().trim().min(3, 'Dispute reason is required').max(4000),
  reasonHash: bytes32HexSchema,
  txHash: txHashSchema.optional(),
  auth: signedAuthEnvelopeSchema,
});

export const resolveDisputeMetadataSchema = z.object({
  clientBps: z.number().int().min(0).max(10000),
  note: z.string().trim().max(2000).default(''),
  resolutionHash: bytes32HexSchema,
  txHash: txHashSchema.optional(),
  auth: signedAuthEnvelopeSchema,
});

export type ProjectStatusType = (typeof PROJECT_STATUSES)[number];
export type MilestoneStatusType = (typeof MILESTONE_STATUSES)[number];

export interface MilestoneDTO {
  index: number;
  title: string;
  scope: string;
  amount: number;
  deadline: string;
  status: MilestoneStatusType;
  submittedAt: number | null;
  deliverableUrl: string;
  deliverableNotes: string;
  deliverableHash: string;
  disputeReason?: string;
  disputeRaisedBy?: string;
  resolutionSummary?: string;
}

export interface ActivityDTO {
  event: string;
  actor: string;
  detail: string;
  hash: string;
  time: string;
  timestamp?: number;
}

export interface ProjectDTO {
  id: number;
  title: string;
  category: string;
  description: string;
  client: string;
  freelancer: string;
  arbiter: string;
  arbiterFeeBps: number;
  status: ProjectStatusType;
  approvedAllowance: number;
  totalAmount: number;
  fundedAmount: number;
  releasedAmount: number;
  metadataHash: string;
  milestones: MilestoneDTO[];
  activities: ActivityDTO[];
}

export type CreateProjectMetadataPayload = z.infer<typeof createProjectMetadataSchema>;
export type SubmitDeliverablePayload = z.infer<typeof submitDeliverableSchema>;
export type RaiseDisputeMetadataPayload = z.infer<typeof raiseDisputeMetadataSchema>;
export type ResolveDisputeMetadataPayload = z.infer<typeof resolveDisputeMetadataSchema>;
