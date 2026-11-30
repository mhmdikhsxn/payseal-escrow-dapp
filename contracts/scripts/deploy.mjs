import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createPublicClient, createWalletClient, formatEther, http } from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { baseSepolia } from 'viem/chains';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const contractsRoot = path.resolve(__dirname, '..');
const envPath = path.join(contractsRoot, '.env');
const artifactsDir = path.join(contractsRoot, 'artifacts');

function loadDotEnv(filePath) {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    } else {
      val = val.replace(/\s+#.*$/, '').trim();
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadDotEnv(envPath);

const rpcUrl = process.env.BASE_SEPOLIA_RPC_URL?.trim() || 'https://sepolia.base.org';
let privateKey = process.env.DEPLOYER_PRIVATE_KEY?.trim() || '';

if (!privateKey) {
  console.error('Error: DEPLOYER_PRIVATE_KEY is missing in contracts/.env');
  process.exit(1);
}
if (privateKey.includes('PRIVATE_KEY') || privateKey.includes('KAMU')) {
  console.error(
    'Error: DEPLOYER_PRIVATE_KEY in contracts/.env still contains the example placeholder. Replace it with a real testnet private key (64 hex chars).'
  );
  process.exit(1);
}
if (privateKey.split(/\s+/).length >= 12) {
  console.error(
    'Error: DEPLOYER_PRIVATE_KEY looks like a mnemonic seed phrase. Export the 64-hex-character account Private Key from MetaMask/Rabby instead.'
  );
  process.exit(1);
}
if (!privateKey.startsWith('0x')) {
  privateKey = `0x${privateKey}`;
}
if (/^0x[a-fA-F0-9]{40}$/.test(privateKey)) {
  console.error(
    'Error: You entered a 40-hex public Wallet Address. DEPLOYER_PRIVATE_KEY requires the 64-hex Private Key from your wallet.'
  );
  process.exit(1);
}
if (!/^0x[a-fA-F0-9]{64}$/.test(privateKey)) {
  console.error(
    `Error: DEPLOYER_PRIVATE_KEY must be 64 hex characters (got ${privateKey.length - 2} chars after 0x). Make sure contracts/.env is saved and has no invalid characters.`
  );
  process.exit(1);
}

const mockUsdcArtifact = JSON.parse(
  fs.readFileSync(path.join(artifactsDir, 'MockUSDC.json'), 'utf8')
);
const escrowArtifact = JSON.parse(
  fs.readFileSync(path.join(artifactsDir, 'MilestoneEscrow.json'), 'utf8')
);

const account = privateKeyToAccount(privateKey);
const publicClient = createPublicClient({
  chain: baseSepolia,
  transport: http(rpcUrl),
});
const walletClient = createWalletClient({
  account,
  chain: baseSepolia,
  transport: http(rpcUrl),
});

console.log(`Deploying from: ${account.address}`);
const balance = await publicClient.getBalance({ address: account.address });
console.log(`Base Sepolia ETH balance: ${formatEther(balance)} ETH`);

if (balance === 0n) {
  console.error(
    'Error: Deployer wallet has 0 Base Sepolia ETH for gas. Claim testnet ETH from a Base Sepolia faucet first.'
  );
  process.exit(1);
}

console.log('\n1/2 Deploying MockUSDC...');
const usdcHash = await walletClient.deployContract({
  abi: mockUsdcArtifact.abi,
  bytecode: mockUsdcArtifact.bytecode,
});
console.log(`Tx submitted: ${usdcHash}`);
const usdcReceipt = await publicClient.waitForTransactionReceipt({ hash: usdcHash });
const mockUsdcAddress = usdcReceipt.contractAddress;
if (!mockUsdcAddress) {
  throw new Error('Failed to retrieve deployed MockUSDC address');
}
console.log(`MockUSDC deployed at: ${mockUsdcAddress}`);

console.log('\n2/2 Deploying MilestoneEscrow...');
const escrowHash = await walletClient.deployContract({
  abi: escrowArtifact.abi,
  bytecode: escrowArtifact.bytecode,
  args: [mockUsdcAddress],
});
console.log(`Tx submitted: ${escrowHash}`);
const escrowReceipt = await publicClient.waitForTransactionReceipt({ hash: escrowHash });
const escrowAddress = escrowReceipt.contractAddress;
if (!escrowAddress) {
  throw new Error('Failed to retrieve deployed MilestoneEscrow address');
}
console.log(`MilestoneEscrow deployed at: ${escrowAddress}`);

console.log('\n--- Copy these lines into web/.env ---');
console.log(`VITE_MOCK_USDC_ADDRESS=${mockUsdcAddress}`);
console.log(`VITE_ESCROW_ADDRESS=${escrowAddress}`);
console.log(`https://sepolia.basescan.org/address/${escrowAddress}`);
