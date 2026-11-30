// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {MockUSDC} from "../src/MockUSDC.sol";
import {MilestoneEscrow} from "../src/MilestoneEscrow.sol";

contract MilestoneEscrowTest is Test {
    MockUSDC internal usdc;
    MilestoneEscrow internal escrow;

    address internal client = makeAddr("client");
    address internal freelancer = makeAddr("freelancer");
    address internal arbiter = makeAddr("arbiter");
    address internal outsider = makeAddr("outsider");

    uint256 internal constant ONE_USDC = 1e6;

    function setUp() public {
        usdc = new MockUSDC();
        escrow = new MilestoneEscrow(address(usdc));

        vm.prank(client);
        usdc.faucet();
    }

    function _createDefaultProject() internal returns (uint256) {
        uint256[] memory amounts = new uint256[](2);
        amounts[0] = 1_500 * ONE_USDC;
        amounts[1] = 3_000 * ONE_USDC;

        uint64[] memory deadlines = new uint64[](2);
        deadlines[0] = uint64(block.timestamp + 10 days);
        deadlines[1] = uint64(block.timestamp + 20 days);

        vm.prank(client);
        return escrow.createProject(
            freelancer,
            arbiter,
            200, // 2%
            keccak256("project-metadata"),
            amounts,
            deadlines
        );
    }

    function test_FaucetDecimals() public view {
        assertEq(usdc.decimals(), 6);
        assertEq(usdc.balanceOf(client), 5_000 * ONE_USDC);
    }

    function test_HappyPathApproveAndComplete() public {
        uint256 pid = _createDefaultProject();

        vm.startPrank(client);
        usdc.approve(address(escrow), 4_500 * ONE_USDC);
        escrow.fundProject(pid);
        vm.stopPrank();

        MilestoneEscrow.Project memory p = escrow.getProject(pid);
        assertEq(uint8(p.status), uint8(MilestoneEscrow.ProjectStatus.Active));
        assertEq(escrow.totalLockedAmount(), 4_500 * ONE_USDC);

        vm.prank(freelancer);
        escrow.submitMilestone(pid, 0, keccak256("pr-1"));

        vm.prank(client);
        escrow.approveMilestone(pid, 0);
        assertEq(usdc.balanceOf(freelancer), 1_500 * ONE_USDC);

        vm.prank(freelancer);
        escrow.submitMilestone(pid, 1, keccak256("pr-2"));

        vm.prank(client);
        escrow.approveMilestone(pid, 1);

        assertEq(usdc.balanceOf(freelancer), 4_500 * ONE_USDC);
        p = escrow.getProject(pid);
        assertEq(uint8(p.status), uint8(MilestoneEscrow.ProjectStatus.Completed));
        assertEq(escrow.totalLockedAmount(), 0);
        assertEq(escrow.totalReleasedAmount(), 4_500 * ONE_USDC);
    }

    function test_TimeoutSafetyHatch() public {
        uint256 pid = _createDefaultProject();

        vm.startPrank(client);
        usdc.approve(address(escrow), 4_500 * ONE_USDC);
        escrow.fundProject(pid);
        vm.stopPrank();

        vm.prank(freelancer);
        escrow.submitMilestone(pid, 0, keccak256("deliverable"));

        vm.expectRevert(MilestoneEscrow.TimeoutNotReached.selector);
        vm.prank(freelancer);
        escrow.claimTimeoutRelease(pid, 0);

        vm.warp(block.timestamp + 7 days);

        vm.prank(freelancer);
        escrow.claimTimeoutRelease(pid, 0);

        assertEq(usdc.balanceOf(freelancer), 1_500 * ONE_USDC);
    }

    function test_DisputeAndProportionalResolution() public {
        uint256 pid = _createDefaultProject();

        vm.startPrank(client);
        usdc.approve(address(escrow), 4_500 * ONE_USDC);
        escrow.fundProject(pid);
        escrow.raiseDispute(pid, 0, keccak256("incomplete"));
        vm.stopPrank();

        vm.expectRevert(MilestoneEscrow.Unauthorized.selector);
        vm.prank(outsider);
        escrow.resolveDispute(pid, 0, 5_000, keccak256("unauthorized"));

        // 1,500 USDC milestone, 2% arbiter fee = 30 USDC, distributable = 1,470 USDC
        // 50% client = 735 USDC, 50% freelancer = 735 USDC
        vm.prank(arbiter);
        escrow.resolveDispute(pid, 0, 5_000, keccak256("split-50-50"));

        assertEq(usdc.balanceOf(arbiter), 30 * ONE_USDC);
        assertEq(usdc.balanceOf(client), (5_000 - 4_500 + 735) * ONE_USDC);
        assertEq(usdc.balanceOf(freelancer), 735 * ONE_USDC);
    }

    function test_CancelUnfundedProject() public {
        uint256 pid = _createDefaultProject();

        vm.prank(client);
        escrow.cancelUnfundedProject(pid);

        MilestoneEscrow.Project memory p = escrow.getProject(pid);
        assertEq(uint8(p.status), uint8(MilestoneEscrow.ProjectStatus.Cancelled));
    }
}
