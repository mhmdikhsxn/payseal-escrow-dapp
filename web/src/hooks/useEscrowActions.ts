import { useNavigate } from '@tanstack/react-router';
import { decodeEventLog, parseUnits } from 'viem';
import { usePublicClient, useSignMessage, useSwitchChain, useWriteContract } from 'wagmi';
import {
  USDC_DECIMALS,
  buildDeliverableMessage,
  buildDisputeMessage,
  buildProjectMetadataMessage,
  buildResolutionMessage,
  hashPayload,
  milestoneEscrowAbi,
  mockUsdcAbi,
  type ProjectDTO,
} from '@pactflow/shared';
import { escrowApi } from '@/lib/api';
import { APP_CONFIG } from '@/lib/contracts';
import { fmtUSDC, randomHex } from '@/lib/utils';
import { useEscrowEnvironment } from './useEscrowData';
import { useTxToast } from './useTxToast';

export interface CreateEscrowDraftInput {
  title: string;
  category: string;
  description: string;
  freelancer: string;
  arbiter: string;
  arbiterFeeBps: number;
  milestones: Array<{
    title: string;
    amount: number;
    deadline: string;
    scope: string;
  }>;
}

export function useEscrowActions(onAfterMutation?: () => Promise<void> | void) {
  const env = useEscrowEnvironment();
  const { showToast, startTxToast } = useTxToast();
  const navigate = useNavigate();
  const { writeContractAsync } = useWriteContract();
  const { signMessageAsync } = useSignMessage();
  const { switchChainAsync } = useSwitchChain();
  const publicClient = usePublicClient();

  const checkLiveGuard = () => {
    if (!env.isConnected || !env.connectedAddress) {
      showToast('Please connect your wallet first.', 'error');
      return false;
    }
    if (!env.isCorrectNetwork) {
      showToast(
        'Transaction blocked: Please switch your network to Base Sepolia first.',
        'error'
      );
      return false;
    }
    if (!APP_CONFIG.escrowAddress || !APP_CONFIG.mockUsdcAddress) {
      showToast(
        'Smart contract addresses are not configured in .env yet.',
        'error'
      );
      return false;
    }
    return true;
  };

  const runLiveTx = async (
    label: string,
    writeFn: () => Promise<`0x${string}`>
  ): Promise<{ hash: `0x${string}`; receipt: any } | null> => {
    if (!checkLiveGuard() || !publicClient) return null;
    const toast = startTxToast(label);
    try {
      const hash = await writeFn();
      toast.setConfirming(hash);
      const receipt = await publicClient.waitForTransactionReceipt({ hash });
      toast.setConfirmed(hash);
      return { hash, receipt };
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Transaction rejected';
      toast.setFailed(msg.slice(0, 140));
      return null;
    }
  };

  const switchToBaseSepolia = async () => {
    try {
      await switchChainAsync({ chainId: APP_CONFIG.chainId });
      showToast('Successfully switched to Base Sepolia (84532).');
    } catch {
      showToast('Failed to switch network from your wallet.', 'error');
    }
  };

  const mintFaucet = async () => {
    if (!APP_CONFIG.mockUsdcAddress) return;
    const res = await runLiveTx('faucet() → Mint 5,000 mUSDC', () =>
      writeContractAsync({
        abi: mockUsdcAbi,
        address: APP_CONFIG.mockUsdcAddress!,
        functionName: 'faucet',
      })
    );
    if (res) await onAfterMutation?.();
  };

  const approveUsdc = async (project: ProjectDTO) => {
    if (!APP_CONFIG.mockUsdcAddress || !APP_CONFIG.escrowAddress) return;
    const amountRaw = parseUnits(String(project.totalAmount), USDC_DECIMALS);
    const res = await runLiveTx(
      `MockUSDC.approve(Escrow, ${fmtUSDC(project.totalAmount)} mUSDC)`,
      () =>
        writeContractAsync({
          abi: mockUsdcAbi,
          address: APP_CONFIG.mockUsdcAddress!,
          functionName: 'approve',
          args: [APP_CONFIG.escrowAddress!, amountRaw],
        })
    );
    if (res) await onAfterMutation?.();
  };

  const fundProject = async (project: ProjectDTO) => {
    if (!APP_CONFIG.escrowAddress) return;
    if (env.activeBalance < project.totalAmount) {
      showToast(
        'Insufficient mUSDC balance. Mint test mUSDC or fund your wallet before locking funds.',
        'error'
      );
      return;
    }

    const res = await runLiveTx(
      `fundProject(#${project.id}) → Lock ${fmtUSDC(project.totalAmount)} mUSDC`,
      () =>
        writeContractAsync({
          abi: milestoneEscrowAbi,
          address: APP_CONFIG.escrowAddress!,
          functionName: 'fundProject',
          args: [BigInt(project.id)],
        })
    );
    if (res) await onAfterMutation?.();
  };

  const cancelProject = async (project: ProjectDTO) => {
    if (!APP_CONFIG.escrowAddress) return;
    const res = await runLiveTx(`cancelUnfundedProject(#${project.id})`, () =>
      writeContractAsync({
        abi: milestoneEscrowAbi,
        address: APP_CONFIG.escrowAddress!,
        functionName: 'cancelUnfundedProject',
        args: [BigInt(project.id)],
      })
    );
    if (res) await onAfterMutation?.();
  };

  const createProject = async (draft: CreateEscrowDraftInput): Promise<number | null> => {
    if (!checkLiveGuard() || !env.connectedAddress || !APP_CONFIG.escrowAddress) {
      return null;
    }

    const total = draft.milestones.reduce((s, m) => s + Number(m.amount), 0);
    const metadataHash = hashPayload({
      title: draft.title.trim(),
      category: draft.category,
      description: draft.description.trim(),
      milestones: draft.milestones,
      salt: randomHex(16),
    });

    const amountsRaw = draft.milestones.map((m) =>
      parseUnits(String(m.amount), USDC_DECIMALS)
    );
    const deadlinesRaw = draft.milestones.map((m) =>
      BigInt(Math.floor(new Date(m.deadline).getTime() / 1000))
    );

    const res = await runLiveTx(
      `createProject — ${fmtUSDC(total)} mUSDC (${draft.milestones.length} Milestones)`,
      () =>
        writeContractAsync({
          abi: milestoneEscrowAbi,
          address: APP_CONFIG.escrowAddress!,
          functionName: 'createProject',
          args: [
            draft.freelancer as `0x${string}`,
            draft.arbiter as `0x${string}`,
            draft.arbiterFeeBps,
            metadataHash,
            amountsRaw,
            deadlinesRaw,
          ],
        })
    );
    if (!res) return null;

    let createdId = 1;
    for (const log of res.receipt.logs) {
      try {
        const decoded = decodeEventLog({
          abi: milestoneEscrowAbi,
          data: log.data,
          topics: log.topics,
        });
        if (decoded.eventName === 'ProjectCreated') {
          createdId = Number((decoded.args as { projectId: bigint }).projectId);
          break;
        }
      } catch {
        // Ignore unrelated logs
      }
    }

    try {
      const issuedAt = Date.now();
      const message = buildProjectMetadataMessage({
        projectId: createdId,
        client: env.connectedAddress,
        metadataHash,
        issuedAt,
      });
      const signature = await signMessageAsync({ message });
      await escrowApi.createProjectMetadata({
        projectId: createdId,
        title: draft.title.trim(),
        category: draft.category,
        description: draft.description.trim(),
        client: env.connectedAddress,
        freelancer: draft.freelancer.trim(),
        arbiter: draft.arbiter.trim(),
        arbiterFeeBps: draft.arbiterFeeBps,
        metadataHash,
        txHash: res.hash,
        milestones: draft.milestones.map((m, idx) => ({
          index: idx,
          title: m.title.trim(),
          scope: m.scope.trim(),
          amount: Number(m.amount),
          deadline: m.deadline,
        })),
        auth: {
          signer: env.connectedAddress,
          signature,
          issuedAt,
        },
      });
    } catch (err) {
      showToast(
        err instanceof Error
          ? `On-chain contract deployed, but saving off-chain metadata failed: ${err.message}`
          : 'Failed to save off-chain metadata.',
        'error'
      );
    }

    await onAfterMutation?.();
    navigate({ to: '/escrow/$hash', params: { hash: metadataHash } });
    return createdId;
  };

  const submitDeliverable = async (
    project: ProjectDTO,
    idx: number,
    url: string,
    notes: string
  ) => {
    if (!checkLiveGuard() || !env.connectedAddress || !APP_CONFIG.escrowAddress) return;
    const deliverableHash = hashPayload({ projectId: project.id, idx, url, notes });

    const res = await runLiveTx(`submitMilestone(#${project.id}, idx=${idx})`, () =>
      writeContractAsync({
        abi: milestoneEscrowAbi,
        address: APP_CONFIG.escrowAddress!,
        functionName: 'submitMilestone',
        args: [BigInt(project.id), BigInt(idx), deliverableHash],
      })
    );
    if (!res) return;

    try {
      const issuedAt = Date.now();
      const message = buildDeliverableMessage({
        projectId: project.id,
        milestoneIndex: idx,
        deliverableHash,
        issuedAt,
      });
      const signature = await signMessageAsync({ message });
      await escrowApi.submitDeliverable(project.id, idx, {
        deliverableUrl: url,
        deliverableNotes: notes,
        deliverableHash,
        txHash: res.hash,
        auth: { signer: env.connectedAddress, signature, issuedAt },
      });
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to save deliverable to API.',
        'error'
      );
    }

    await onAfterMutation?.();
  };

  const approveMilestone = async (project: ProjectDTO, idx: number) => {
    if (!APP_CONFIG.escrowAddress) return;
    const ms = project.milestones[idx];
    const res = await runLiveTx(
      `approveMilestone(#${project.id}, idx=${idx}) → Release ${fmtUSDC(ms.amount)} mUSDC`,
      () =>
        writeContractAsync({
          abi: milestoneEscrowAbi,
          address: APP_CONFIG.escrowAddress!,
          functionName: 'approveMilestone',
          args: [BigInt(project.id), BigInt(idx)],
        })
    );
    if (res) await onAfterMutation?.();
  };

  const claimTimeout = async (project: ProjectDTO, idx: number) => {
    if (!APP_CONFIG.escrowAddress) return;
    const ms = project.milestones[idx];
    const res = await runLiveTx(
      `claimTimeoutRelease(#${project.id}, idx=${idx}) → Auto-Release ${fmtUSDC(ms.amount)} mUSDC`,
      () =>
        writeContractAsync({
          abi: milestoneEscrowAbi,
          address: APP_CONFIG.escrowAddress!,
          functionName: 'claimTimeoutRelease',
          args: [BigInt(project.id), BigInt(idx)],
        })
    );
    if (res) await onAfterMutation?.();
  };

  const raiseDispute = async (project: ProjectDTO, idx: number, reason: string) => {
    if (!checkLiveGuard() || !env.connectedAddress || !APP_CONFIG.escrowAddress) return;
    const finalReason =
      reason.trim() || 'Deliverable mismatch against agreed contract scope.';
    const reasonHash = hashPayload({ projectId: project.id, idx, reason: finalReason });

    const res = await runLiveTx(`raiseDispute(#${project.id}, idx=${idx})`, () =>
      writeContractAsync({
        abi: milestoneEscrowAbi,
        address: APP_CONFIG.escrowAddress!,
        functionName: 'raiseDispute',
        args: [BigInt(project.id), BigInt(idx), reasonHash],
      })
    );
    if (!res) return;

    try {
      const issuedAt = Date.now();
      const message = buildDisputeMessage({
        projectId: project.id,
        milestoneIndex: idx,
        reasonHash,
        issuedAt,
      });
      const signature = await signMessageAsync({ message });
      await escrowApi.raiseDispute(project.id, idx, {
        reason: finalReason,
        reasonHash,
        txHash: res.hash,
        auth: { signer: env.connectedAddress, signature, issuedAt },
      });
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to save dispute reason.',
        'error'
      );
    }

    await onAfterMutation?.();
  };

  const resolveDispute = async (
    project: ProjectDTO,
    idx: number,
    clientPct: number,
    note: string
  ) => {
    if (!checkLiveGuard() || !env.connectedAddress || !APP_CONFIG.escrowAddress) return;
    const finalNote =
      note.trim() || 'Proportional resolution based on submitted deliverables.';
    const clientBps = clientPct * 100;
    const resolutionHash = hashPayload({
      projectId: project.id,
      idx,
      clientBps,
      note: finalNote,
    });

    const res = await runLiveTx(
      `resolveDispute(#${project.id}, idx=${idx}, clientBps=${clientBps})`,
      () =>
        writeContractAsync({
          abi: milestoneEscrowAbi,
          address: APP_CONFIG.escrowAddress!,
          functionName: 'resolveDispute',
          args: [BigInt(project.id), BigInt(idx), clientBps, resolutionHash],
        })
    );
    if (!res) return;

    try {
      const issuedAt = Date.now();
      const message = buildResolutionMessage({
        projectId: project.id,
        milestoneIndex: idx,
        clientBps,
        resolutionHash,
        issuedAt,
      });
      const signature = await signMessageAsync({ message });
      await escrowApi.resolveDispute(project.id, idx, {
        clientBps,
        note: finalNote,
        resolutionHash,
        txHash: res.hash,
        auth: { signer: env.connectedAddress, signature, issuedAt },
      });
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to save arbitration note.',
        'error'
      );
    }

    await onAfterMutation?.();
  };

  return {
    switchToBaseSepolia,
    mintFaucet,
    approveUsdc,
    fundProject,
    cancelProject,
    createProject,
    submitDeliverable,
    approveMilestone,
    claimTimeout,
    raiseDispute,
    resolveDispute,
  };
}
