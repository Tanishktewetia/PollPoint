import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  ClipboardList,
  Coins,
  FileUp,
  History,
  LockKeyhole,
  Send,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { Brand } from "@/components/layout/brand";

const steps = [
  {
    icon: FileUp,
    title: "Build or import",
    body: "Write questions in the builder, or upload a .txt, .docx or .pdf brief and let Gemini draft a survey for review.",
  },
  {
    icon: BadgeCheck,
    title: "Approve and push",
    body: "An admin approves the exact version, then sends it to every participant or a hand-picked group.",
  },
  {
    icon: Coins,
    title: "Complete and earn",
    body: "Participants answer one question at a time, review, submit once and get a fixed award with a receipt.",
  },
];

const participantFeatures = [
  "One question at a time, with required answers checked before you move on",
  "Review every answer before you submit",
  "A receipt for each completion and a running points balance",
];

const adminFeatures = [
  "One builder for drafts, approvals and publishing",
  "Gemini drafts from requirement documents, always reviewed by a person",
  "Push to everyone or selected accounts, without double-assigning",
  "Attention checks flag responses without docking rewards",
];

const guarantees = [
  {
    icon: LockKeyhole,
    title: "Row-level security",
    body: "PostgreSQL policies and guarded RPCs check ownership and admin rights on every request.",
  },
  {
    icon: History,
    title: "Append-only ledger",
    body: "Points live in an immutable ledger. Nobody can pick their own award or edit history.",
  },
  {
    icon: ShieldCheck,
    title: "Atomic submission",
    body: "Validation and the award commit together. A retried submit returns the original receipt.",
  },
];

function ProductPreview() {
  return (
    <div aria-hidden="true" className="relative mx-auto w-full max-w-md">
      <div className="float-slow absolute -left-8 -top-14 z-20 hidden rounded-2xl border border-white/30 bg-white px-4 py-3 shadow-xl sm:block">
        <p className="text-[11px] font-bold uppercase tracking-wider text-muted">
          Balance
        </p>
        <p className="text-2xl font-extrabold text-brand">1,240</p>
      </div>
      <div className="float-slower absolute -bottom-6 left-1/2 z-20 -translate-x-1/2 hidden items-center gap-2 rounded-full bg-lime px-4 py-2.5 text-sm font-extrabold text-brand shadow-xl sm:flex">
        <CheckCircle2 size={18} /> +100 points
      </div>
      <div className="relative rotate-1 rounded-[2rem] border border-white/15 bg-white p-6 text-ink shadow-2xl sm:p-7">
        <div className="flex items-center justify-between text-xs font-bold text-muted">
          <span>Everyday life, your way</span>
          <span>Question 6 of 12</span>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-stone-100">
          <div className="progress-fill h-full w-1/2 rounded-full bg-brand" />
        </div>
        <p className="mt-6 text-lg font-extrabold leading-snug">
          How often do you shop online?
        </p>
        <div className="mt-5 space-y-2.5">
          {["Daily", "Weekly", "Monthly", "Rarely"].map((option) => (
            <div
              key={option}
              className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-semibold ${option === "Weekly" ? "border-brand bg-brand/5 text-brand" : "border-stone-200"}`}
            >
              <span
                className={`size-4 rounded-full border-2 ${option === "Weekly" ? "border-brand bg-brand shadow-[inset_0_0_0_2px_white]" : "border-stone-300"}`}
              />
              {option}
            </div>
          ))}
        </div>
        <div className="mt-6 flex justify-between gap-3">
          <span className="rounded-xl border border-stone-300 px-4 py-2.5 text-sm font-semibold text-brand">
            Back
          </span>
          <span className="flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-extrabold text-white">
            Next <ArrowRight size={16} />
          </span>
        </div>
      </div>
    </div>
  );
}

export function LandingPage() {
  return (
    <div className="min-h-dvh">
      <a
        href="#main-content"
        className="sr-only fixed left-4 top-4 z-50 rounded-xl bg-white p-4 focus:not-sr-only"
      >
        Skip to content
      </a>
      <header className="hero-panel bg-brand text-white">
        <div className="relative z-10 mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-5 sm:px-8">
          <Brand light />
          <nav aria-label="Account" className="flex items-center gap-2">
            <Link
              href="/login"
              className="flex min-h-11 items-center rounded-xl px-4 text-sm font-bold text-white hover:bg-white/10"
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className="hidden min-h-11 items-center gap-2 rounded-xl bg-lime px-4 text-sm font-extrabold text-brand hover:bg-white sm:flex"
            >
              Get started <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </nav>
        </div>
        <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-14 px-4 pb-20 pt-8 sm:px-8 lg:grid-cols-[1.1fr_1fr] lg:pb-28 lg:pt-14">
          <div className="reveal">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/20 px-3.5 py-2 text-xs font-semibold text-lime">
              <Sparkles size={14} aria-hidden="true" /> Surveys, rewards and AI
              drafting in one place
            </p>
            <h1 className="mt-6 text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              Ask better questions.
              <br />
              <span className="text-lime">Reward every answer.</span>
            </h1>
            <p className="mt-6 max-w-lg text-base leading-7 text-white/85 sm:text-lg sm:leading-8">
              PollPoint lets teams build, approve and send surveys, and gives
              participants a clear, fair points reward each time they finish
              one.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                href="/signup"
                className="inline-flex min-h-13 items-center gap-2 rounded-xl bg-lime px-6 text-base font-extrabold text-brand shadow-lg transition hover:-translate-y-0.5 hover:bg-white"
              >
                Create a free account{" "}
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link
                href="/login"
                className="inline-flex min-h-13 items-center rounded-xl border border-white/30 px-6 text-base font-bold text-white transition hover:bg-white/10"
              >
                I already have one
              </Link>
            </div>
            <dl className="mt-12 grid max-w-lg grid-cols-3 gap-4 border-t border-white/15 pt-6">
              {[
                ["1×", "award per completion"],
                ["3", "document formats"],
                ["AA", "WCAG 2.2 checked"],
              ].map(([value, label]) => (
                <div key={label}>
                  <dt className="sr-only">{label}</dt>
                  <dd className="text-2xl font-extrabold text-lime">{value}</dd>
                  <dd className="mt-1 text-xs leading-5 text-white/80">
                    {label}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="reveal reveal-delay">
            <ProductPreview />
          </div>
        </div>
      </header>

      <main id="main-content" tabIndex={-1}>
        <section
          aria-labelledby="how-heading"
          className="mx-auto max-w-6xl px-4 py-20 sm:px-8"
        >
          <p className="eyebrow text-brand">How it works</p>
          <h2
            id="how-heading"
            className="mt-3 max-w-xl text-3xl font-extrabold tracking-tight sm:text-4xl"
          >
            From a brief to rewarded answers in three steps.
          </h2>
          <ol className="mt-12 grid gap-5 md:grid-cols-3">
            {steps.map(({ icon: Icon, title, body }, index) => (
              <li
                key={title}
                className="survey-card relative rounded-3xl border border-stone-200 bg-white p-7"
              >
                <span className="absolute right-6 top-5 text-5xl font-extrabold text-stone-100">
                  {index + 1}
                </span>
                <span className="relative flex size-12 items-center justify-center rounded-2xl bg-brand text-lime">
                  <Icon size={24} aria-hidden="true" />
                </span>
                <h3 className="relative mt-6 text-xl font-bold">{title}</h3>
                <p className="relative mt-3 text-sm leading-6 text-muted">
                  {body}
                </p>
              </li>
            ))}
          </ol>
        </section>

        <section
          aria-labelledby="roles-heading"
          className="border-y border-stone-200 bg-white"
        >
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-8">
            <h2
              id="roles-heading"
              className="max-w-xl text-3xl font-extrabold tracking-tight sm:text-4xl"
            >
              Built for both sides of the survey.
            </h2>
            <div className="mt-12 grid gap-6 lg:grid-cols-2">
              <article className="rounded-3xl bg-paper p-8">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-lime text-brand">
                  <ClipboardList size={24} aria-hidden="true" />
                </span>
                <h3 className="mt-6 text-2xl font-bold">For participants</h3>
                <p className="mt-2 text-sm leading-6 text-muted">
                  Simple, focused surveys that respect your time.
                </p>
                <ul className="mt-6 space-y-3">
                  {participantFeatures.map((item) => (
                    <li key={item} className="flex gap-3 text-sm leading-6">
                      <CheckCircle2
                        size={20}
                        className="mt-0.5 shrink-0 text-brand"
                        aria-hidden="true"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </article>
              <article className="rounded-3xl bg-brand p-8 text-white">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-white/10 text-lime">
                  <Users size={24} aria-hidden="true" />
                </span>
                <h3 className="mt-6 text-2xl font-bold">For admins</h3>
                <p className="mt-2 text-sm leading-6 text-white/80">
                  One workflow from first draft to the people who answer it.
                </p>
                <ul className="mt-6 space-y-3">
                  {adminFeatures.map((item) => (
                    <li key={item} className="flex gap-3 text-sm leading-6">
                      <Send
                        size={18}
                        className="mt-1 shrink-0 text-lime"
                        aria-hidden="true"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </article>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="trust-heading"
          className="mx-auto max-w-6xl px-4 py-20 sm:px-8"
        >
          <p className="eyebrow text-brand">Fair by design</p>
          <h2
            id="trust-heading"
            className="mt-3 max-w-xl text-3xl font-extrabold tracking-tight sm:text-4xl"
          >
            Rewards the database can vouch for.
          </h2>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {guarantees.map(({ icon: Icon, title, body }) => (
              <article
                key={title}
                className="rounded-3xl border border-stone-200 bg-white p-7"
              >
                <Icon size={26} className="text-brand" aria-hidden="true" />
                <h3 className="mt-5 text-lg font-bold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-8">
          <div className="hero-panel rounded-[2rem] bg-brand px-7 py-14 text-center text-white sm:px-14">
            <h2 className="relative z-10 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Your perspective is worth something.
            </h2>
            <p className="relative z-10 mx-auto mt-4 max-w-md text-white/85">
              Join PollPoint, answer what matters to you and watch your points
              add up.
            </p>
            <Link
              href="/signup"
              className="relative z-10 mt-8 inline-flex min-h-13 items-center gap-2 rounded-xl bg-lime px-6 text-base font-extrabold text-brand transition hover:-translate-y-0.5 hover:bg-white"
            >
              Get started <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-stone-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-8 text-sm text-muted sm:px-8">
          <Brand />
          <p>Built with Next.js, Supabase and PostgreSQL.</p>
          <a
            href="https://github.com/Tanishktewetia/PollPoint"
            className="font-semibold text-brand underline underline-offset-4"
          >
            Source on GitHub
          </a>
        </div>
      </footer>
    </div>
  );
}
