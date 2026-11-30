import test from 'node:test';
import assert from 'node:assert/strict';
import { privateKeyToAccount } from 'viem/accounts';
import {
  buildDeliverableMessage,
  buildDisputeMessage,
  buildProjectMetadataMessage,
  buildResolutionMessage,
  hashPayload,
} from '@pactflow/shared';
import { createApp } from '../src/app.js';
import { createLocalOrRemoteDb } from '../src/db/local.js';

// Deterministic test keys (Anvil defaults)
const clientAccount = privateKeyToAccount(
  '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80'
);
const freelancerAccount = privateKeyToAccount(
  '0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d'
);
const arbiterAccount = privateKeyToAccount(
  '0x5de4111afa1a4b94908f83103eb1f1706367c2e68ca870fc3fb9a804cdab365a'
);
const outsiderAccount = privateKeyToAccount(
  '0x7c852118294e51e653712a81e05800f419141751be58f605c371e15141b007a6'
);

test('EIP-191 verified API metadata lifecycle (create, deliverable, dispute, resolution, auth guards)', async () => {
  const { db, close } = await createLocalOrRemoteDb({ dataDir: 'memory://' });
  const app = createApp(db);

  try {
    const healthRes = await app.request('/health');
    assert.equal(healthRes.status, 200);

    const issuedAt = Date.now();
    const metadataHash = hashPayload({ title: 'Audit Vault', milestones: 1 });
    const createMsg = buildProjectMetadataMessage({
      projectId: 1,
      client: clientAccount.address,
      metadataHash,
      issuedAt,
    });
    const createSig = await clientAccount.signMessage({ message: createMsg });

    // 1. Reject forged signature from outsider pretending to be client
    const forgedRes = await app.request('/api/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        projectId: 1,
        title: 'Audit Vault',
        category: 'Security Audit',
        description: 'Review ERC-4626',
        client: clientAccount.address,
        freelancer: freelancerAccount.address,
        arbiter: arbiterAccount.address,
        arbiterFeeBps: 200,
        metadataHash,
        milestones: [
          {
            index: 0,
            title: 'Initial Report',
            scope: 'Slither + Foundry tests',
            amount: 1500,
            deadline: '2026-12-10',
          },
        ],
        auth: {
          signer: outsiderAccount.address,
          signature: createSig,
          issuedAt,
        },
      }),
    });
    assert.equal(forgedRes.status, 403);

    // 2. Accept valid Client EIP-191 signature
    const createRes = await app.request('/api/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        projectId: 1,
        title: 'Audit Vault',
        category: 'Security Audit',
        description: 'Review ERC-4626',
        client: clientAccount.address,
        freelancer: freelancerAccount.address,
        arbiter: arbiterAccount.address,
        arbiterFeeBps: 200,
        metadataHash,
        milestones: [
          {
            index: 0,
            title: 'Initial Report',
            scope: 'Slither + Foundry tests',
            amount: 1500,
            deadline: '2026-12-10',
          },
        ],
        auth: {
          signer: clientAccount.address,
          signature: createSig,
          issuedAt,
        },
      }),
    });
    assert.equal(createRes.status, 201);

    // 3. Only Freelancer may submit deliverable
    const deliverableHash = hashPayload({ url: 'https://github.com/pactflow/audit/pull/1' });
    const delivMsg = buildDeliverableMessage({
      projectId: 1,
      milestoneIndex: 0,
      deliverableHash,
      issuedAt,
    });
    const clientDelivSig = await clientAccount.signMessage({ message: delivMsg });
    const badDelivRes = await app.request('/api/projects/1/milestones/0/deliverable', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        deliverableUrl: 'https://github.com/pactflow/audit/pull/1',
        deliverableNotes: 'Done',
        deliverableHash,
        auth: { signer: clientAccount.address, signature: clientDelivSig, issuedAt },
      }),
    });
    assert.equal(badDelivRes.status, 403);

    const freelancerDelivSig = await freelancerAccount.signMessage({ message: delivMsg });
    const okDelivRes = await app.request('/api/projects/1/milestones/0/deliverable', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        deliverableUrl: 'https://github.com/pactflow/audit/pull/1',
        deliverableNotes: 'Done',
        deliverableHash,
        auth: { signer: freelancerAccount.address, signature: freelancerDelivSig, issuedAt },
      }),
    });
    assert.equal(okDelivRes.status, 200);

    // 4. Client raises dispute
    const reasonHash = hashPayload({ reason: 'Missing fuzz tests' });
    const disputeMsg = buildDisputeMessage({
      projectId: 1,
      milestoneIndex: 0,
      reasonHash,
      issuedAt,
    });
    const disputeSig = await clientAccount.signMessage({ message: disputeMsg });
    const disputeRes = await app.request('/api/projects/1/milestones/0/dispute', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        reason: 'Missing fuzz tests',
        reasonHash,
        auth: { signer: clientAccount.address, signature: disputeSig, issuedAt },
      }),
    });
    assert.equal(disputeRes.status, 200);

    // 5. Arbiter resolves dispute
    const resolutionHash = hashPayload({ clientBps: 5000, note: 'Split fairly' });
    const resMsg = buildResolutionMessage({
      projectId: 1,
      milestoneIndex: 0,
      clientBps: 5000,
      resolutionHash,
      issuedAt,
    });
    const resSig = await arbiterAccount.signMessage({ message: resMsg });
    const okRes = await app.request('/api/projects/1/milestones/0/resolution', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        clientBps: 5000,
        note: 'Split fairly',
        resolutionHash,
        auth: { signer: arbiterAccount.address, signature: resSig, issuedAt },
      }),
    });
    assert.equal(okRes.status, 200);

    // 6. Verify persisted state by ID and by hash (and 404 on invalid/numeric hash)
    const getRes = await app.request('/api/projects/1');
    assert.equal(getRes.status, 200);
    const data = (await getRes.json()) as any;
    assert.equal(data.project.title, 'Audit Vault');
    assert.equal(data.project.milestones[0].deliverableUrl, 'https://github.com/pactflow/audit/pull/1');
    assert.equal(data.project.milestones[0].disputeReason, 'Missing fuzz tests');
    assert.match(data.project.milestones[0].resolutionSummary, /Client 50%/);
    assert.equal(data.project.activities.length, 4);

    const byHashRes = await app.request(`/api/projects/by-hash/${metadataHash}`);
    assert.equal(byHashRes.status, 200);
    const byHashData = (await byHashRes.json()) as any;
    assert.equal(byHashData.project.id, 1);

    const numericHashRes = await app.request('/api/projects/by-hash/109');
    assert.equal(numericHashRes.status, 404);

    const unknownHashRes = await app.request(
      '/api/projects/by-hash/0x0000000000000000000000000000000000000000000000000000000000000000'
    );
    assert.equal(unknownHashRes.status, 404);
  } finally {
    await close?.();
  }
});
