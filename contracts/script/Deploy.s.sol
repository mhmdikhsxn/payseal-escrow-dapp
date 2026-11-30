// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script, console} from "forge-std/Script.sol";
import {MockUSDC} from "../src/MockUSDC.sol";
import {MilestoneEscrow} from "../src/MilestoneEscrow.sol";

contract DeployScript is Script {
    function run() external returns (MockUSDC mockUsdc, MilestoneEscrow escrow) {
        uint256 deployerKey = vm.envUint("DEPLOYER_PRIVATE_KEY");
        vm.startBroadcast(deployerKey);

        mockUsdc = new MockUSDC();
        escrow = new MilestoneEscrow(address(mockUsdc));

        vm.stopBroadcast();

        console.log("MockUSDC deployed at:", address(mockUsdc));
        console.log("MilestoneEscrow deployed at:", address(escrow));
    }
}
