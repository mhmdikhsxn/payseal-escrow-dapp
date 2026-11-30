export function AboutPage() {
  return (
    <article className="max-w-3xl mx-auto py-8  space-y-10 text-zinc-300">
      <header className="space-y-4">
        <p className="text-xs font-mono uppercase tracking-widest text-white">
          # About Payseal.Fi
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white leading-tight">
          Built to remove trust friction from remote <br className="hidden md:block"/> &amp; Web3 work.
        </h1>
        <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
          Payseal.Fi began with a frustration familiar to almost every independent builder,
          designer, auditor, and client working across borders: traditional work agreements still
          rely on blind trust or expensive middlemen. Either a client sends funds upfront and
          hopes the work is delivered on time, or a contractor delivers weeks of effort and hopes
          the invoice gets paid without delays.
        </p>
        <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
          Centralized freelance marketplaces tried to solve this by holding funds themselves, but
          in return they charge 10% to 20% in platform fees, enforce slow withdrawal rails, and
          can freeze accounts with little transparency. We knew there had to be a cleaner, fairer
          foundation built natively on open Web3 rails.
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-white">Our Purpose</h2>
        <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
          Our mission is to make milestone-based collaboration effortless, verifiable, and
          non-custodial. Instead of trusting a company to hold project funds, Payseal.Fi lets both
          parties lock stablecoins directly inside deterministic smart contract vaults on Base.
          Neither Payseal.Fi nor any third party can touch or redirect your balance.
        </p>
        <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
          By pairing on-chain escrow locks with human-readable invoices and EIP-191 wallet
          signatures, every stage of a project, from kickoff and deliverable submission to final
          payout, becomes a clear, auditable record that both sides can verify independently.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-white">Designed for Both Sides of the Table</h2>
        <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
          For <span className="text-white font-medium">clients and teams</span>, Payseal.Fi breaks
          large engagements into structured milestones with clear deadlines and deliverables. Funds
          are only released once you review and approve the submitted work, eliminating the risk
          of paying in full before seeing results.
        </p>
        <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
          For <span className="text-white font-medium">freelancers and contributors</span>, you
          never start work wondering if the budget actually exists. You can verify that the
          milestone is funded on-chain before writing a single line of code, and rely on our
          built-in 7-day safety hatch so silent or unresponsive clients cannot leave completed
          deliverables stuck forever.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-white">Why On-Chain &amp; EIP-191</h2>
        <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
          Speed and low cost matter just as much as security. Settling in USDC and USDT on Base
          keeps transaction fees to fractions of a cent while preserving full Ethereum-grade
          verifiability. Every approval, deliverable hash, and dispute resolution is backed by
          EIP-191 signatures directly from the participating wallets, with no passwords, no custodial
          accounts, and no hidden gatekeepers.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-white">Looking Ahead</h2>
        <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
          We believe the future of internet work is borderless, permissionless, and settled in
          programmable stablecoins. Payseal.Fi is being built step by step as the everyday
          agreement, invoicing, and escrow layer for solo builders, product studios, and
          decentralized teams around the world.
        </p>
      </section>
    </article>
  );
}
