import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { formatUnits } from 'viem';
import {
  useAccount,
  useBytecode,
  useChainId,
  usePublicClient,
  useReadContract,
  useReadContracts,
} from 'wagmi';
import {
  MILESTONE_STATUSES,
  PROJECT_STATUSES,
  USDC_DECIMALS,
  milestoneEscrowAbi,
  mockUsdcAbi,
  type ActivityDTO,
  type ProjectDTO,
} from '@pactflow/shared';
import { escrowApi, type ApiProjectRecord } from '@/lib/api';
import { APP_CONFIG } from '@/lib/contracts';
import { formatRelativeTime, shortAddr } from '@/lib/utils';

function toUsdcNumber(raw: bigint | undefined): number {
  if (!raw) return 0;
  return Number(formatUnits(raw, USDC_DECIMALS));
}

function mergeOnChainAndApiProject(
  onChain: {
    id: bigint;
    client: `0x${string}`;
    freelancer: `0x${string}`;
    arbiter: `0x${string}`;
    arbiterFeeBps: number;
    status: number;
    totalAmount: bigint;
    fundedAmount: bigint;
    releasedAmount: bigint;
    metadataHash: `0x${string}`;
  },
  onChainMilestones: ReadonlyArray<{
    amount: bigint;
    deadline: bigint;
    submittedAt: bigint;
    status: number;
    deliverableHash: `0x${string}`;
  }>,
  allowanceRaw: bigint | undefined,
  apiMeta?: ApiProjectRecord,
  chainEvents?: ActivityDTO[]
): ProjectDTO {
  const id = Number(onChain.id);
  const totalAmount = toUsdcNumber(onChain.totalAmount);

  return {
    id,
    title: apiMeta?.title ?? `Escrow Agreement #${id}`,
    category: apiMeta?.category ?? 'Web3 Development',
    description:
      apiMeta?.description ??
      'On-chain verified milestone escrow contract deployed on Base Sepolia.',
    client: onChain.client,
    freelancer: onChain.freelancer,
    arbiter: onChain.arbiter,
    arbiterFeeBps: Number(onChain.arbiterFeeBps),
    status: PROJECT_STATUSES[onChain.status] ?? 'Created',
    approvedAllowance: toUsdcNumber(allowanceRaw),
    totalAmount,
    fundedAmount: toUsdcNumber(onChain.fundedAmount),
    releasedAmount: toUsdcNumber(onChain.releasedAmount),
    metadataHash: onChain.metadataHash,
    milestones: onChainMilestones.map((ms, idx) => {
      const metaMs = apiMeta?.milestones.find((m) => m.milestoneIndex === idx);
      const deadlineDate = new Date(Number(ms.deadline) * 1000).toISOString().slice(0, 10);
      return {
        index: idx,
        title: metaMs?.title ?? `Milestone #${idx + 1}`,
        scope: metaMs?.scope ?? 'On-chain verified milestone deliverable.',
        amount: toUsdcNumber(ms.amount),
        deadline: metaMs?.deadline ?? deadlineDate,
        status: MILESTONE_STATUSES[ms.status] ?? 'Pending',
        submittedAt:
          ms.submittedAt > 0n
            ? Number(ms.submittedAt) * 1000
            : (metaMs?.submittedAt ?? null),
        deliverableUrl: metaMs?.deliverableUrl ?? '',
        deliverableNotes: metaMs?.deliverableNotes ?? '',
        deliverableHash:
          ms.deliverableHash !==
          '0x0000000000000000000000000000000000000000000000000000000000000000'
            ? shortAddr(ms.deliverableHash)
            : metaMs?.deliverableHash
              ? shortAddr(metaMs.deliverableHash)
              : '',
        disputeReason: metaMs?.disputeReason ?? undefined,
        disputeRaisedBy: metaMs?.disputeRaisedBy ?? undefined,
        resolutionSummary: metaMs?.resolutionSummary ?? undefined,
      };
    }),
    activities:
      chainEvents && chainEvents.length > 0
        ? chainEvents
        : (apiMeta?.activities ?? []).map((a) => ({
            event: a.event,
            actor: a.actor,
            detail: a.detail,
            hash: a.txHash,
            time: formatRelativeTime(a.createdAt),
            timestamp: a.createdAt,
          })),
  };
}

export function useEscrowEnvironment() {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();

  const isCorrectNetwork = !isConnected || chainId === APP_CONFIG.chainId;

  const { data: escrowBytecode, isLoading: checkingBytecode } = useBytecode({
    address: APP_CONFIG.escrowAddress,
    chainId: APP_CONFIG.chainId,
    query: {
      enabled: Boolean(APP_CONFIG.escrowAddress),
      staleTime: 60_000,
    },
  });

  const isContractsReady = Boolean(
    APP_CONFIG.isContractsConfigured &&
      (!checkingBytecode ? Boolean(escrowBytecode && escrowBytecode !== '0x') : true)
  );

  const { data: liveBalanceRaw, refetch: refetchBalance } = useReadContract({
    abi: mockUsdcAbi,
    address: APP_CONFIG.mockUsdcAddress,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    query: {
      enabled: Boolean(APP_CONFIG.mockUsdcAddress && isConnected && address),
    },
  });

  const activeBalance = toUsdcNumber(liveBalanceRaw as bigint | undefined);

  return {
    isConnected,
    connectedAddress: address,
    chainId,
    isCorrectNetwork,
    isContractsConfigured: APP_CONFIG.isContractsConfigured,
    isContractsReady,
    activeAddress: address ?? '',
    activeLabel: address ? shortAddr(address) : 'Not Connected',
    activeBalance,
    refetchBalance,
  };
}

export function useEscrowProjects() {
  const env = useEscrowEnvironment();
  const canQueryContracts = Boolean(APP_CONFIG.escrowAddress && APP_CONFIG.mockUsdcAddress);

  const apiProjectsQuery = useQuery({
    queryKey: ['api-projects'],
    queryFn: () => escrowApi.listProjects(),
    enabled: env.isConnected && canQueryContracts,
    retry: 1,
    staleTime: 15_000,
  });

  const statsQuery = useReadContract({
    abi: milestoneEscrowAbi,
    address: APP_CONFIG.escrowAddress,
    functionName: 'getProtocolStats',
    query: { enabled: Boolean(APP_CONFIG.escrowAddress) },
  });

  const userProjectIdsQuery = useReadContract({
    abi: milestoneEscrowAbi,
    address: APP_CONFIG.escrowAddress,
    functionName: 'getUserProjectIds',
    args: env.connectedAddress ? [env.connectedAddress] : undefined,
    query: {
      enabled: Boolean(APP_CONFIG.escrowAddress && env.isConnected && env.connectedAddress),
    },
  });

  const projectIds = useMemo(() => {
    const raw = (userProjectIdsQuery.data as bigint[] | undefined) ?? [];
    return [...new Set(raw.map((id) => Number(id)))].sort((a, b) => b - a);
  }, [userProjectIdsQuery.data]);

  const projectsBatchQuery = useReadContracts({
    contracts: projectIds.flatMap((id) => [
      {
        abi: milestoneEscrowAbi,
        address: APP_CONFIG.escrowAddress!,
        functionName: 'getProject',
        args: [BigInt(id)],
      } as const,
      {
        abi: milestoneEscrowAbi,
        address: APP_CONFIG.escrowAddress!,
        functionName: 'getMilestones',
        args: [BigInt(id)],
      } as const,
    ]),
    query: { enabled: Boolean(APP_CONFIG.escrowAddress && projectIds.length > 0) },
  });

  const allowanceQuery = useReadContract({
    abi: mockUsdcAbi,
    address: APP_CONFIG.mockUsdcAddress,
    functionName: 'allowance',
    args:
      env.connectedAddress && APP_CONFIG.escrowAddress
        ? [env.connectedAddress, APP_CONFIG.escrowAddress]
        : undefined,
    query: {
      enabled: Boolean(
        APP_CONFIG.mockUsdcAddress && APP_CONFIG.escrowAddress && env.connectedAddress
      ),
    },
  });

  const projects: ProjectDTO[] = useMemo(() => {
    if (!env.isConnected || !canQueryContracts) return [];

    const apiList = apiProjectsQuery.data?.projects ?? [];
    const results = projectsBatchQuery.data ?? [];
    const allowance = allowanceQuery.data as bigint | undefined;

    const mapped: ProjectDTO[] = [];
    for (let i = 0; i < projectIds.length; i++) {
      const pRes = results[i * 2];
      const mRes = results[i * 2 + 1];
      if (pRes?.status === 'success' && mRes?.status === 'success') {
        const id = projectIds[i];
        const apiMeta = apiList.find((item) => item.id === id);
        mapped.push(
          mergeOnChainAndApiProject(
            pRes.result as any,
            mRes.result as any,
            allowance,
            apiMeta
          )
        );
      }
    }
    return mapped;
  }, [
    env.isConnected,
    canQueryContracts,
    apiProjectsQuery.data,
    projectsBatchQuery.data,
    allowanceQuery.data,
    projectIds,
  ]);

  const protocolMetrics = useMemo(() => {
    const tuple = statsQuery.data as [bigint, bigint, bigint] | undefined;
    return {
      totalProjects: tuple ? Number(tuple[0]) : 0,
      totalLocked: tuple ? toUsdcNumber(tuple[1]) : 0,
      totalReleased: tuple ? toUsdcNumber(tuple[2]) : 0,
    };
  }, [statsQuery.data]);

  const refetchAll = async () => {
    await Promise.all([
      env.refetchBalance(),
      statsQuery.refetch(),
      userProjectIdsQuery.refetch(),
      projectsBatchQuery.refetch(),
      allowanceQuery.refetch(),
      apiProjectsQuery.refetch(),
    ]);
  };

  return {
    env,
    projects,
    protocolMetrics,
    isLoading:
      env.isConnected &&
      canQueryContracts &&
      (userProjectIdsQuery.isLoading || projectsBatchQuery.isLoading),
    refetchAll,
  };
}

export function useEscrowProjectDetail(projectHash: string) {
  const { env, projects, isLoading: listLoading, refetchAll } = useEscrowProjects();
  const publicClient = usePublicClient();

  const normalizedHash = projectHash.toLowerCase();
  const isValidHash = /^0x[a-f0-9]{64}$/.test(normalizedHash);

  const matchedFromList = useMemo(() => {
    if (!isValidHash) return undefined;
    return projects.find((p) => p.metadataHash.toLowerCase() === normalizedHash);
  }, [projects, normalizedHash, isValidHash]);

  const apiByHashQuery = useQuery({
    queryKey: ['api-project-hash', normalizedHash],
    queryFn: () => escrowApi.getProjectByHash(normalizedHash),
    enabled: Boolean(
      APP_CONFIG.escrowAddress && isValidHash && !matchedFromList
    ),
    retry: false,
  });

  const resolvedProjectId =
    matchedFromList?.id ?? apiByHashQuery.data?.project.id ?? 0;

  const onChainProjectQuery = useReadContract({
    abi: milestoneEscrowAbi,
    address: APP_CONFIG.escrowAddress,
    functionName: 'getProject',
    args: [BigInt(resolvedProjectId)],
    query: {
      enabled: Boolean(
        APP_CONFIG.escrowAddress && isValidHash && resolvedProjectId > 0
      ),
    },
  });

  const onChainMilestonesQuery = useReadContract({
    abi: milestoneEscrowAbi,
    address: APP_CONFIG.escrowAddress,
    functionName: 'getMilestones',
    args: [BigInt(resolvedProjectId)],
    query: {
      enabled: Boolean(
        APP_CONFIG.escrowAddress && isValidHash && resolvedProjectId > 0
      ),
    },
  });

  const apiProjectQuery = useQuery({
    queryKey: ['api-project', resolvedProjectId],
    queryFn: () => escrowApi.getProject(resolvedProjectId),
    enabled: resolvedProjectId > 0,
    retry: 1,
  });

  const allowanceQuery = useReadContract({
    abi: mockUsdcAbi,
    address: APP_CONFIG.mockUsdcAddress,
    functionName: 'allowance',
    args:
      env.connectedAddress && APP_CONFIG.escrowAddress
        ? [env.connectedAddress, APP_CONFIG.escrowAddress]
        : undefined,
    query: {
      enabled: Boolean(
        APP_CONFIG.mockUsdcAddress && APP_CONFIG.escrowAddress && env.connectedAddress
      ),
    },
  });

  const eventsQuery = useQuery({
    queryKey: ['escrow-events', APP_CONFIG.escrowAddress, resolvedProjectId],
    enabled: Boolean(
      APP_CONFIG.escrowAddress && publicClient && resolvedProjectId > 0
    ),
    staleTime: 15_000,
    queryFn: async (): Promise<ActivityDTO[]> => {
      if (!publicClient || !APP_CONFIG.escrowAddress) return [];
      const latest = await publicClient.getBlockNumber();
      const fromBlock = latest > 50_000n ? latest - 50_000n : 0n;
      const logs = await publicClient.getContractEvents({
        address: APP_CONFIG.escrowAddress,
        abi: milestoneEscrowAbi,
        args: { projectId: BigInt(resolvedProjectId) },
        fromBlock,
        toBlock: 'latest',
      });

      return logs
        .slice()
        .reverse()
        .map((log) => ({
          event: log.eventName,
          actor: 'On-Chain',
          detail: `Verified Base Sepolia event (${log.eventName})`,
          hash: log.transactionHash ?? '0x',
          time: `Block #${log.blockNumber?.toString() ?? '-'}`,
        }));
    },
  });

  const project = useMemo(() => {
    if (!isValidHash) return undefined;

    if (onChainProjectQuery.data && onChainMilestonesQuery.data) {
      const merged = mergeOnChainAndApiProject(
        onChainProjectQuery.data as any,
        onChainMilestonesQuery.data as any,
        allowanceQuery.data as bigint | undefined,
        apiProjectQuery.data?.project ?? apiByHashQuery.data?.project,
        eventsQuery.data
      );
      return merged.metadataHash.toLowerCase() === normalizedHash
        ? merged
        : undefined;
    }
    return matchedFromList;
  }, [
    isValidHash,
    matchedFromList,
    normalizedHash,
    onChainProjectQuery.data,
    onChainMilestonesQuery.data,
    allowanceQuery.data,
    apiProjectQuery.data,
    apiByHashQuery.data,
    eventsQuery.data,
  ]);

  const isLoading =
    isValidHash &&
    Boolean(APP_CONFIG.escrowAddress) &&
    (listLoading ||
      apiByHashQuery.isLoading ||
      (resolvedProjectId > 0 &&
        (onChainProjectQuery.isLoading || onChainMilestonesQuery.isLoading)));

  const refetchProject = async () => {
    await Promise.all([
      refetchAll(),
      apiByHashQuery.refetch(),
      onChainProjectQuery.refetch(),
      onChainMilestonesQuery.refetch(),
      apiProjectQuery.refetch(),
      allowanceQuery.refetch(),
      eventsQuery.refetch(),
    ]);
  };

  return {
    env,
    project,
    allProjects: projects,
    isLoading,
    isNotFound: !isValidHash || (!isLoading && !project),
    refetchProject,
  };
}
