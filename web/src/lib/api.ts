import type {
  CreateProjectMetadataPayload,
  RaiseDisputeMetadataPayload,
  ResolveDisputeMetadataPayload,
  SubmitDeliverablePayload,
} from '@pactflow/shared';
import { APP_CONFIG } from './contracts';

export interface ApiProjectRecord {
  id: number;
  title: string;
  category: string;
  description: string;
  clientAddress: string;
  freelancerAddress: string;
  arbiterAddress: string;
  arbiterFeeBps: number;
  metadataHash: string;
  txHash: string | null;
  createdAt: number;
  updatedAt: number;
  milestones: Array<{
    milestoneIndex: number;
    title: string;
    scope: string;
    amount: number;
    deadline: string;
    deliverableUrl: string;
    deliverableNotes: string;
    deliverableHash: string;
    submittedAt: number | null;
    disputeReason: string | null;
    disputeRaisedBy: string | null;
    resolutionSummary: string | null;
  }>;
  activities: Array<{
    event: string;
    actor: string;
    detail: string;
    txHash: string;
    createdAt: number;
  }>;
}

const base = APP_CONFIG.apiBaseUrl.replace(/\/$/, '');

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${base}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error((err as { error?: string }).error || 'API request failed');
  }
  return res.json() as Promise<T>;
}

export const escrowApi = {
  listProjects: () => requestJson<{ projects: ApiProjectRecord[] }>('/api/projects'),
  getProject: (id: number) =>
    requestJson<{ project: ApiProjectRecord }>(`/api/projects/${id}`),
  getProjectByHash: (hash: string) =>
    requestJson<{ project: ApiProjectRecord }>(
      `/api/projects/by-hash/${encodeURIComponent(hash)}`
    ),
  createProjectMetadata: (payload: CreateProjectMetadataPayload) =>
    requestJson<{ ok: boolean; projectId: number }>('/api/projects', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  submitDeliverable: (
    projectId: number,
    milestoneIndex: number,
    payload: SubmitDeliverablePayload
  ) =>
    requestJson<{ ok: boolean }>(
      `/api/projects/${projectId}/milestones/${milestoneIndex}/deliverable`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    ),
  raiseDispute: (
    projectId: number,
    milestoneIndex: number,
    payload: RaiseDisputeMetadataPayload
  ) =>
    requestJson<{ ok: boolean }>(
      `/api/projects/${projectId}/milestones/${milestoneIndex}/dispute`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    ),
  resolveDispute: (
    projectId: number,
    milestoneIndex: number,
    payload: ResolveDisputeMetadataPayload
  ) =>
    requestJson<{ ok: boolean; resolutionSummary: string }>(
      `/api/projects/${projectId}/milestones/${milestoneIndex}/resolution`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    ),
};
