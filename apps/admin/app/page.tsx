"use client";

import { motion } from "framer-motion";

const pillars = [
  {
    title: "Treasury and vaulting",
    detail: "Track hot, warm, and treasury liquidity with rebalance thresholds tied to user demand."
  },
  {
    title: "Ledger integrity",
    detail: "Every value movement resolves into journal batches and immutable debit-credit lines."
  },
  {
    title: "Fraud oversight",
    detail: "Monitor high-value flows, unusual conversion patterns, and unresolved case queues."
  }
];

const serviceCards = [
  "Authentication",
  "Wallets",
  "Ledger",
  "Transaction Engine",
  "Payment Gateway",
  "Crypto Custody",
  "Virtual Accounts",
  "Username & QR Pay",
  "Escrow",
  "Notifications",
  "Fraud Monitoring",
  "Liquidity Vault"
];

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-6 py-10 md:px-10">
      <motion.section
        className="glass-panel relative overflow-hidden rounded-[32px] p-8 shadow-glow md:p-12"
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-mint via-gold to-ink" />
        <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <p className="mb-4 inline-flex rounded-full border border-slate/10 bg-white/60 px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-slate">
              Nerra Control Center
            </p>
            <h1 className="max-w-3xl font-[var(--font-sora)] text-4xl font-semibold leading-tight text-ink md:text-6xl">
              A Nigerian neo-bank and crypto operating system built for controlled liquidity.
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-slate md:text-lg">
              The admin surface gives operations, compliance, and treasury teams one view of balances, ledger health,
              high-risk transfers, and conversion activity.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <span className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white">XAMPP MySQL local dev</span>
              <span className="rounded-full bg-mint/10 px-4 py-2 text-sm font-semibold text-mint">Double-entry core</span>
              <span className="rounded-full bg-gold/15 px-4 py-2 text-sm font-semibold text-ink">Cloud deployment ready</span>
            </div>
          </div>

          <div className="grid gap-4 rounded-[28px] bg-ink p-6 text-white">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.24em] text-white/70">Live liquidity</p>
                <p className="mt-2 text-4xl font-semibold">NGN 182.4M</p>
              </div>
              <div className="rounded-full bg-mint/20 px-3 py-1 text-sm font-semibold text-mint">Healthy</div>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-2xl bg-white/10 p-4">
                <p className="text-white/70">Pending reviews</p>
                <p className="mt-2 text-2xl font-semibold">07</p>
              </div>
              <div className="rounded-2xl bg-white/10 p-4">
                <p className="text-white/70">Escrows in flight</p>
                <p className="mt-2 text-2xl font-semibold">31</p>
              </div>
              <div className="rounded-2xl bg-white/10 p-4">
                <p className="text-white/70">BTC hot vault</p>
                <p className="mt-2 text-2xl font-semibold">0.82</p>
              </div>
              <div className="rounded-2xl bg-white/10 p-4">
                <p className="text-white/70">Webhook lag</p>
                <p className="mt-2 text-2xl font-semibold">1.2s</p>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      <section className="mt-8 grid gap-4 md:grid-cols-3">
        {pillars.map((pillar, index) => (
          <motion.article
            key={pillar.title}
            className="glass-panel rounded-[24px] p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + index * 0.08, duration: 0.45 }}
          >
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate">Pillar 0{index + 1}</p>
            <h2 className="mt-3 font-[var(--font-sora)] text-2xl font-semibold text-ink">{pillar.title}</h2>
            <p className="mt-3 text-sm leading-7 text-slate">{pillar.detail}</p>
          </motion.article>
        ))}
      </section>

      <section className="mt-8 glass-panel rounded-[28px] p-6 md:p-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate">Service mesh</p>
            <h2 className="mt-2 font-[var(--font-sora)] text-3xl font-semibold text-ink">Core system services</h2>
          </div>
          <p className="max-w-2xl text-sm leading-7 text-slate">
            Designed as a modular monolith first, with boundaries that can be split into microservices when volume and
            compliance complexity make the trade-off worthwhile.
          </p>
        </div>

        <div className="mt-6 grid gap-3 md:grid-cols-3 xl:grid-cols-4">
          {serviceCards.map((service, index) => (
            <motion.div
              key={service}
              className="rounded-2xl border border-slate/10 bg-white/65 px-4 py-5 text-sm font-semibold text-ink"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.16 + index * 0.03, duration: 0.24 }}
            >
              {service}
            </motion.div>
          ))}
        </div>
      </section>
    </main>
  );
}

