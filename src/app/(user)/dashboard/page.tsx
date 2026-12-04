import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Coins,
  MessageCircle,
} from "lucide-react";
import { requireParticipant } from "@/lib/auth/guards";
import { availableSurveys } from "@/lib/data/surveys";
import { participantHistory } from "@/lib/data/history";
import { formatPoints } from "@/lib/survey/history";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; page?: string }>;
}) {
  await requireParticipant();
  const params = await searchParams;
  const page = Math.min(
    10000,
    Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1),
  );
  const [{ cards, hasMore }, history] = await Promise.all([
    availableSurveys(page),
    participantHistory(1),
  ]);
  const latest = history.entries[0];
  return (
    <>
      {params.notice === "admin-only" && (
        <p
          role="status"
          className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"
        >
          This account does not have admin access.
        </p>
      )}
      <div className="page-header">
        <div>
          <p className="eyebrow mb-2 text-brand">Share your perspective</p>
          <h1 className="text-3xl font-extrabold tracking-tight">
            Your surveys
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted">
            Choose a survey below. Complete it once to earn the points shown.
          </p>
        </div>
      </div>
      <section
        aria-label="Your snapshot"
        className="mb-8 grid grid-cols-2 gap-3 sm:mb-10 sm:grid-cols-3 sm:gap-4"
      >
        <Link
          href="/history"
          className="hero-panel stat-tile rounded-2xl bg-brand p-4 text-white sm:p-5 transition hover:-translate-y-0.5"
        >
          <span className="flex items-center gap-2 text-xs font-bold text-lime">
            <Coins size={16} aria-hidden="true" /> Points balance
          </span>
          <span className="mt-2 block text-2xl font-extrabold sm:mt-3 sm:text-3xl">
            {formatPoints(history.totalPoints)}
          </span>
        </Link>
        <div className="stat-tile rounded-2xl border border-stone-200 bg-white p-4 sm:p-5">
          <span className="flex items-center gap-2 text-xs font-bold text-muted">
            <ClipboardList size={16} aria-hidden="true" /> Waiting for you
          </span>
          <span className="mt-2 block text-2xl font-extrabold sm:mt-3 sm:text-3xl">
            {cards.length}
            {hasMore ? "+" : ""}
            <span className="ml-1.5 text-sm font-semibold text-muted">
              {cards.length === 1 ? "survey" : "surveys"}
            </span>
          </span>
        </div>
        <div className="stat-tile hidden rounded-2xl border border-stone-200 bg-white p-5 sm:block">
          <span className="flex items-center gap-2 text-xs font-bold text-muted">
            <CheckCircle2 size={16} aria-hidden="true" /> Last completed
          </span>
          <span className="mt-3 block truncate text-base font-bold">
            {latest ? latest.title : "Nothing yet"}
          </span>
          <span className="mt-1 block text-xs text-muted">
            {latest
              ? `+${latest.points} points`
              : "Your first one starts below"}
          </span>
        </div>
      </section>
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-xl font-bold">Surveys for you</h2>
        <span className="text-xs text-muted">Page {page}</span>
      </div>
      {cards.length ? (
        <div className="grid gap-5 md:grid-cols-2">
          {cards.map((card, index) => (
            <article
              key={card.id}
              className="survey-card flex flex-col rounded-2xl border border-stone-200 bg-white p-6"
            >
              <div className="mb-5 flex items-center justify-between">
                <span className="flex size-11 items-center justify-center rounded-xl bg-brand/5 text-brand">
                  <ClipboardList size={23} aria-hidden="true" />
                </span>
                <span className="rounded-full bg-lime/50 px-3 py-1.5 text-sm font-bold text-brand">
                  {card.reward_points} points
                </span>
              </div>
              <h3 className="text-xl font-bold">{card.title}</h3>
              <p className="mt-3 line-clamp-3 text-sm leading-6 text-muted">
                {card.description}
              </p>
              <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-6">
                <span className="text-xs text-muted">
                  {card.question_count} questions
                </span>
                <Link
                  className={`${index === 0 ? "primary-button" : "secondary-button"} w-full sm:w-auto`}
                  href={`/surveys/${card.id}`}
                >
                  Take survey
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <section className="flex min-h-64 flex-col items-center justify-center rounded-3xl border border-stone-200 bg-white px-6 py-10 text-center">
          <MessageCircle
            size={30}
            className="mb-5 text-brand"
            aria-hidden="true"
          />
          <h3 className="text-xl font-bold">You’re all caught up.</h3>
          <p className="mt-3 max-w-md text-sm leading-6 text-muted">
            There are no surveys waiting here right now. Check back when a new
            survey is shared with you.
          </p>
        </section>
      )}
      {(page > 1 || hasMore) && (
        <nav
          aria-label="Survey pages"
          className="mt-6 flex justify-between text-sm font-semibold text-brand"
        >
          {page > 1 ? (
            <Link href={`/dashboard?page=${page - 1}`}>Previous page</Link>
          ) : (
            <span />
          )}
          {hasMore && (
            <Link href={`/dashboard?page=${page + 1}`}>Next page</Link>
          )}
        </nav>
      )}
    </>
  );
}
