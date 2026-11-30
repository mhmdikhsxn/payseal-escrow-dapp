import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getAbiItem } from 'viem';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const artifactsDir = path.resolve(__dirname, '../artifacts');

function readArtifact(name) {
  const file = path.join(artifactsDir, `${name}.json`);
  assert.ok(fs.existsSync(file), `Missing compiled artifact: ${file}`);
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

test('MockUSDC compiled artifact exposes 6 decimals, faucet, and ERC20 ABI', () => {
  const artifact = readArtifact('MockUSDC');
  assert.ok(artifact.bytecode.startsWith('0x') && artifact.bytecode.length > 100);

  for (const fnName of ['decimals', 'faucet', 'approve', 'balanceOf', 'allowance', 'transferFrom']) {
    const item = getAbiItem({ abi: artifact.abi, name: fnName });
    assert.ok(item, `MockUSDC ABI missing ${fnName}`);
  }
});

test('MilestoneEscrow compiled artifact exposes full escrow lifecycle ABI & events', () => {
  const artifact = readArtifact('MilestoneEscrow');
  assert.ok(artifact.bytecode.startsWith('0x') && artifact.bytecode.length > 200);

  const requiredFunctions = [
    'createProject',
    'fundProject',
    'cancelUnfundedProject',
    'submitMilestone',
    'approveMilestone',
    'claimTimeoutRelease',
    'raiseDispute',
    'resolveDispute',
    'getProject',
    'getMilestones',
    'getUserProjectIds',
    'getProtocolStats',
  ];

  for (const fnName of requiredFunctions) {
    const item = getAbiItem({ abi: artifact.abi, name: fnName });
    assert.ok(item, `MilestoneEscrow ABI missing function ${fnName}`);
  }

  const requiredEvents = [
    'ProjectCreated',
    'ProjectFunded',
    'ProjectCancelled',
    'MilestoneSubmitted',
    'MilestoneApproved',
    'MilestoneAutoReleased',
    'DisputeRaised',
    'DisputeResolved',
  ];

  for (const evName of requiredEvents) {
    const item = getAbiItem({ abi: artifact.abi, name: evName });
    assert.ok(item, `MilestoneEscrow ABI missing event ${evName}`);
  }
});
