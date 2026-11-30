import { verifyMessage } from 'viem';

const MAX_SIGNATURE_AGE_MS = 15 * 60 * 1000; // 15 minutes

export interface AuthVerificationResult {
  ok: boolean;
  status?: 401 | 403;
  error?: string;
}

/**
 * Verifies EIP-191 personal_sign signature and ensures the recovered signer
 * matches one of the authorized project party addresses.
 */
export async function verifyPartyEip191(params: {
  signer: string;
  signature: string;
  issuedAt: number;
  message: string;
  allowedAddresses: string[];
  nowMs?: number;
}): Promise<AuthVerificationResult> {
  const now = params.nowMs ?? Date.now();
  if (Math.abs(now - params.issuedAt) > MAX_SIGNATURE_AGE_MS) {
    return {
      ok: false,
      status: 401,
      error: 'EIP-191 signature has expired. Please sign again.',
    };
  }

  const normalizedSigner = params.signer.toLowerCase();
  const isAllowedParty = params.allowedAddresses.some(
    (addr) => addr.toLowerCase() === normalizedSigner
  );
  if (!isAllowedParty) {
    return {
      ok: false,
      status: 403,
      error: 'Signer wallet is not an authorized party on this escrow project.',
    };
  }

  try {
    const valid = await verifyMessage({
      address: params.signer as `0x${string}`,
      message: params.message,
      signature: params.signature as `0x${string}`,
    });

    if (!valid) {
      return {
        ok: false,
        status: 401,
        error: 'Invalid EIP-191 signature for the claimed wallet address.',
      };
    }

    return { ok: true };
  } catch {
    return {
      ok: false,
      status: 401,
      error: 'Failed to verify EIP-191 signature.',
    };
  }
}
