// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title MilestoneEscrow
 * @notice Gas-optimized single-manager ERC-20 milestone escrow with 7-day timeout
 *         auto-release safety hatch and proportional on-chain dispute resolution.
 */
contract MilestoneEscrow is ReentrancyGuard {
    using SafeERC20 for IERC20;

    uint256 public constant TIMEOUT_PERIOD = 7 days;
    uint16 public constant MAX_ARBITER_FEE_BPS = 1_000; // 10%
    uint256 public constant MAX_MILESTONES = 20;
    uint16 private constant BPS_DENOMINATOR = 10_000;

    enum ProjectStatus {
        Created,
        Active,
        Completed,
        Cancelled
    }

    enum MilestoneStatus {
        Pending,
        Submitted,
        Approved,
        Disputed,
        Refunded
    }

    struct Milestone {
        uint256 amount;
        uint64 deadline;
        uint64 submittedAt;
        MilestoneStatus status;
        bytes32 deliverableHash;
    }

    struct Project {
        uint256 id;
        address client;
        address freelancer;
        address arbiter;
        uint16 arbiterFeeBps;
        ProjectStatus status;
        uint256 totalAmount;
        uint256 fundedAmount;
        uint256 releasedAmount;
        bytes32 metadataHash;
        uint256 milestoneCount;
    }

    IERC20 public immutable token;
    uint256 public nextProjectId = 1;
    uint256 public totalLockedAmount;
    uint256 public totalReleasedAmount;

    mapping(uint256 => Project) private _projects;
    mapping(uint256 => Milestone[]) private _milestones;
    mapping(address => uint256[]) private _userProjectIds;

    event ProjectCreated(
        uint256 indexed projectId,
        address indexed client,
        address indexed freelancer,
        address arbiter,
        uint16 arbiterFeeBps,
        uint256 totalAmount,
        bytes32 metadataHash,
        uint256 milestoneCount
    );

    event ProjectFunded(uint256 indexed projectId, address indexed client, uint256 amount);
    event ProjectCancelled(uint256 indexed projectId, address indexed client);

    event MilestoneSubmitted(
        uint256 indexed projectId,
        uint256 indexed milestoneIndex,
        address indexed freelancer,
        bytes32 deliverableHash,
        uint64 submittedAt
    );

    event MilestoneApproved(
        uint256 indexed projectId,
        uint256 indexed milestoneIndex,
        address indexed client,
        uint256 amount
    );

    event MilestoneAutoReleased(
        uint256 indexed projectId,
        uint256 indexed milestoneIndex,
        address indexed freelancer,
        uint256 amount
    );

    event DisputeRaised(
        uint256 indexed projectId,
        uint256 indexed milestoneIndex,
        address indexed raisedBy,
        bytes32 reasonHash
    );

    event DisputeResolved(
        uint256 indexed projectId,
        uint256 indexed milestoneIndex,
        address indexed arbiter,
        uint256 clientShare,
        uint256 freelancerShare,
        uint256 arbiterFee,
        bytes32 resolutionHash
    );

    error ZeroAddress();
    error InvalidPartyConfiguration();
    error FeeTooHigh();
    error InvalidMilestoneConfiguration();
    error ZeroAmount();
    error ProjectNotFound();
    error Unauthorized();
    error InvalidProjectStatus();
    error InvalidMilestoneIndex();
    error InvalidMilestoneStatus();
    error InvalidDeliverableHash();
    error TimeoutNotReached();
    error InvalidSplitBps();

    constructor(address tokenAddress) {
        if (tokenAddress == address(0)) revert ZeroAddress();
        token = IERC20(tokenAddress);
    }

    /**
     * @notice Creates a milestone escrow agreement and indexes it for all three parties.
     */
    function createProject(
        address freelancer,
        address arbiter,
        uint16 arbiterFeeBps,
        bytes32 metadataHash,
        uint256[] calldata milestoneAmounts,
        uint64[] calldata milestoneDeadlines
    ) external returns (uint256 projectId) {
        if (freelancer == address(0) || arbiter == address(0)) revert ZeroAddress();
        if (freelancer == msg.sender || arbiter == msg.sender || arbiter == freelancer) {
            revert InvalidPartyConfiguration();
        }
        if (arbiterFeeBps > MAX_ARBITER_FEE_BPS) revert FeeTooHigh();

        uint256 count = milestoneAmounts.length;
        if (count == 0 || count > MAX_MILESTONES || count != milestoneDeadlines.length) {
            revert InvalidMilestoneConfiguration();
        }

        projectId = nextProjectId++;
        uint256 totalAmount = 0;

        for (uint256 i = 0; i < count; i++) {
            uint256 amount = milestoneAmounts[i];
            if (amount == 0) revert ZeroAmount();
            totalAmount += amount;

            _milestones[projectId].push(
                Milestone({
                    amount: amount,
                    deadline: milestoneDeadlines[i],
                    submittedAt: 0,
                    status: MilestoneStatus.Pending,
                    deliverableHash: bytes32(0)
                })
            );
        }

        _projects[projectId] = Project({
            id: projectId,
            client: msg.sender,
            freelancer: freelancer,
            arbiter: arbiter,
            arbiterFeeBps: arbiterFeeBps,
            status: ProjectStatus.Created,
            totalAmount: totalAmount,
            fundedAmount: 0,
            releasedAmount: 0,
            metadataHash: metadataHash,
            milestoneCount: count
        });

        _userProjectIds[msg.sender].push(projectId);
        _userProjectIds[freelancer].push(projectId);
        _userProjectIds[arbiter].push(projectId);

        emit ProjectCreated(
            projectId,
            msg.sender,
            freelancer,
            arbiter,
            arbiterFeeBps,
            totalAmount,
            metadataHash,
            count
        );
    }

    /**
     * @notice Client locks the full escrow amount after approving ERC-20 allowance.
     */
    function fundProject(uint256 projectId) external nonReentrant {
        Project storage project = _getExistingProject(projectId);
        if (msg.sender != project.client) revert Unauthorized();
        if (project.status != ProjectStatus.Created) revert InvalidProjectStatus();

        uint256 amount = project.totalAmount;
        project.status = ProjectStatus.Active;
        project.fundedAmount = amount;
        totalLockedAmount += amount;

        token.safeTransferFrom(msg.sender, address(this), amount);

        emit ProjectFunded(projectId, msg.sender, amount);
    }

    /**
     * @notice Cancels a project before it has been funded.
     */
    function cancelUnfundedProject(uint256 projectId) external {
        Project storage project = _getExistingProject(projectId);
        if (msg.sender != project.client) revert Unauthorized();
        if (project.status != ProjectStatus.Created) revert InvalidProjectStatus();

        project.status = ProjectStatus.Cancelled;

        emit ProjectCancelled(projectId, msg.sender);
    }

    /**
     * @notice Freelancer submits deliverable proof hash and starts the 7-day timeout window.
     */
    function submitMilestone(
        uint256 projectId,
        uint256 milestoneIndex,
        bytes32 deliverableHash
    ) external {
        Project storage project = _getExistingProject(projectId);
        if (msg.sender != project.freelancer) revert Unauthorized();
        if (project.status != ProjectStatus.Active) revert InvalidProjectStatus();
        if (milestoneIndex >= project.milestoneCount) revert InvalidMilestoneIndex();
        if (deliverableHash == bytes32(0)) revert InvalidDeliverableHash();

        Milestone storage ms = _milestones[projectId][milestoneIndex];
        if (ms.status != MilestoneStatus.Pending) revert InvalidMilestoneStatus();

        uint64 nowTs = uint64(block.timestamp);
        ms.status = MilestoneStatus.Submitted;
        ms.submittedAt = nowTs;
        ms.deliverableHash = deliverableHash;

        emit MilestoneSubmitted(projectId, milestoneIndex, msg.sender, deliverableHash, nowTs);
    }

    /**
     * @notice Client approves a submitted milestone and releases funds to the freelancer.
     */
    function approveMilestone(uint256 projectId, uint256 milestoneIndex) external nonReentrant {
        Project storage project = _getExistingProject(projectId);
        if (msg.sender != project.client) revert Unauthorized();
        if (project.status != ProjectStatus.Active) revert InvalidProjectStatus();
        if (milestoneIndex >= project.milestoneCount) revert InvalidMilestoneIndex();

        Milestone storage ms = _milestones[projectId][milestoneIndex];
        if (ms.status != MilestoneStatus.Submitted) revert InvalidMilestoneStatus();

        uint256 payout = ms.amount;
        ms.status = MilestoneStatus.Approved;
        project.releasedAmount += payout;
        totalLockedAmount -= payout;
        totalReleasedAmount += payout;
        _syncCompletion(projectId);

        token.safeTransfer(project.freelancer, payout);

        emit MilestoneApproved(projectId, milestoneIndex, msg.sender, payout);
    }

    /**
     * @notice Safety Hatch: Freelancer claims funds if client stays unresponsive for 7 days.
     */
    function claimTimeoutRelease(uint256 projectId, uint256 milestoneIndex) external nonReentrant {
        Project storage project = _getExistingProject(projectId);
        if (msg.sender != project.freelancer) revert Unauthorized();
        if (project.status != ProjectStatus.Active) revert InvalidProjectStatus();
        if (milestoneIndex >= project.milestoneCount) revert InvalidMilestoneIndex();

        Milestone storage ms = _milestones[projectId][milestoneIndex];
        if (ms.status != MilestoneStatus.Submitted) revert InvalidMilestoneStatus();
        if (block.timestamp < uint256(ms.submittedAt) + TIMEOUT_PERIOD) revert TimeoutNotReached();

        uint256 payout = ms.amount;
        ms.status = MilestoneStatus.Approved;
        project.releasedAmount += payout;
        totalLockedAmount -= payout;
        totalReleasedAmount += payout;
        _syncCompletion(projectId);

        token.safeTransfer(project.freelancer, payout);

        emit MilestoneAutoReleased(projectId, milestoneIndex, msg.sender, payout);
    }

    /**
     * @notice Freezes a milestone and halts the 7-day auto-release timer until arbiter decision.
     */
    function raiseDispute(
        uint256 projectId,
        uint256 milestoneIndex,
        bytes32 reasonHash
    ) external {
        Project storage project = _getExistingProject(projectId);
        if (msg.sender != project.client && msg.sender != project.freelancer) revert Unauthorized();
        if (project.status != ProjectStatus.Active) revert InvalidProjectStatus();
        if (milestoneIndex >= project.milestoneCount) revert InvalidMilestoneIndex();

        Milestone storage ms = _milestones[projectId][milestoneIndex];
        if (ms.status != MilestoneStatus.Pending && ms.status != MilestoneStatus.Submitted) {
            revert InvalidMilestoneStatus();
        }

        ms.status = MilestoneStatus.Disputed;

        emit DisputeRaised(projectId, milestoneIndex, msg.sender, reasonHash);
    }

    /**
     * @notice Arbiter splits disputed milestone funds proportionally after deducting arbiter fee.
     * @param clientBps Client's share of the post-fee distributable amount (0..10000).
     */
    function resolveDispute(
        uint256 projectId,
        uint256 milestoneIndex,
        uint16 clientBps,
        bytes32 resolutionHash
    ) external nonReentrant {
        Project storage project = _getExistingProject(projectId);
        if (msg.sender != project.arbiter) revert Unauthorized();
        if (project.status != ProjectStatus.Active) revert InvalidProjectStatus();
        if (milestoneIndex >= project.milestoneCount) revert InvalidMilestoneIndex();
        if (clientBps > BPS_DENOMINATOR) revert InvalidSplitBps();

        Milestone storage ms = _milestones[projectId][milestoneIndex];
        if (ms.status != MilestoneStatus.Disputed) revert InvalidMilestoneStatus();

        uint256 amount = ms.amount;
        uint256 arbiterFee = (amount * project.arbiterFeeBps) / BPS_DENOMINATOR;
        uint256 distributable = amount - arbiterFee;
        uint256 clientShare = (distributable * clientBps) / BPS_DENOMINATOR;
        uint256 freelancerShare = distributable - clientShare;

        ms.status = MilestoneStatus.Refunded;
        project.releasedAmount += amount;
        totalLockedAmount -= amount;
        totalReleasedAmount += amount;
        _syncCompletion(projectId);

        if (arbiterFee > 0) token.safeTransfer(project.arbiter, arbiterFee);
        if (clientShare > 0) token.safeTransfer(project.client, clientShare);
        if (freelancerShare > 0) token.safeTransfer(project.freelancer, freelancerShare);

        emit DisputeResolved(
            projectId,
            milestoneIndex,
            msg.sender,
            clientShare,
            freelancerShare,
            arbiterFee,
            resolutionHash
        );
    }

    function getProject(uint256 projectId) external view returns (Project memory) {
        return _getExistingProject(projectId);
    }

    function getMilestones(uint256 projectId) external view returns (Milestone[] memory) {
        _getExistingProject(projectId);
        return _milestones[projectId];
    }

    function getUserProjectIds(address user) external view returns (uint256[] memory) {
        return _userProjectIds[user];
    }

    function getProtocolStats()
        external
        view
        returns (uint256 projectCount, uint256 lockedAmount, uint256 releasedAmount)
    {
        return (nextProjectId - 1, totalLockedAmount, totalReleasedAmount);
    }

    function _getExistingProject(uint256 projectId) private view returns (Project storage project) {
        project = _projects[projectId];
        if (project.id == 0) revert ProjectNotFound();
    }

    function _syncCompletion(uint256 projectId) private {
        Milestone[] storage list = _milestones[projectId];
        for (uint256 i = 0; i < list.length; i++) {
            MilestoneStatus s = list[i].status;
            if (s != MilestoneStatus.Approved && s != MilestoneStatus.Refunded) {
                return;
            }
        }
        _projects[projectId].status = ProjectStatus.Completed;
    }
}
