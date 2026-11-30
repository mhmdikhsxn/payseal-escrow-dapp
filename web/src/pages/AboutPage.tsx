export function AboutPage() {
  return (
    <article className="max-w-2xl mx-auto py-8 sm:py-14 space-y-10 text-zinc-300">
      <header className="space-y-4">
        <p className="text-xs font-mono uppercase tracking-widest text-cyan-400">
          About Payseal.Fi
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white leading-tight">
          Built to remove trust friction from remote &amp; Web3 work.
        </h1>
        <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
          Payseal.Fi started from a simple problem faced by freelancers, builders, and clients
          working across borders: either the client pays upfront and risks unfinished work, or the
          freelancer delivers first and risks not getting paid — while traditional platforms charge
          up to 15–20% just to sit in the middle.
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-white">Our Purpose</h2>
        <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
          Instead of relying on centralized custody or blind trust, Payseal.Fi lets both sides lock
          project funds directly inside non-custodial milestone smart contracts on Base. Every
          deliverable, approval, and invoice is backed by cryptographic EIP-191 signatures — giving
          freelancers certainty that funds are reserved, and giving clients full control before
          releasing each milestone.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-white">What We Stand For</h2>
        <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
          Work agreements should be transparent, fair, and borderless. Whether it is a smart
          contract audit, product design sprint, or full-stack build, settlement in USDC and USDT
          happens directly between wallets with clear rules, a 7-day safety hatch, and neutral
          arbitration only when truly needed.
        </p>
      </section>
    </article>
  );
}
