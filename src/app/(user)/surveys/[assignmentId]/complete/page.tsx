import Link from "next/link";
import { redirect } from "next/navigation";
import { CircleCheck, ArrowRight, History } from "lucide-react";
import { requireParticipant } from "@/lib/auth/guards";
import { assignedSurvey } from "@/lib/data/surveys";

export const metadata = { title: "Survey complete" };
export default async function CompletionPage({
  params,
}: {
  params: Promise<{ assignmentId: string }>;
}) {
  const { assignmentId } = await params;
  await requireParticipant(`/surveys/${assignmentId}/complete`);
  const survey = await assignedSurvey(assignmentId);
  if (!survey.receipt) redirect(`/surveys/${assignmentId}`);
  return (
    <section className="surface relative mx-auto max-w-xl overflow-hidden rounded-3xl border border-stone-200 bg-white px-7 py-12 text-center">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-2 bg-[linear-gradient(90deg,var(--color-lime),var(--color-coral),var(--color-lilac),var(--color-lime))]"
      />
      <span className="mx-auto mb-6 flex size-20 items-center justify-center rounded-full bg-lime/40 ring-8 ring-lime/15">
        <CircleCheck size={44} className="text-brand" aria-hidden="true" />
      </span>
      <p className="eyebrow mb-4 text-brand">
        Perspective shared. Points earned.
      </p>
      <h1 className="text-3xl font-bold">Thanks for making it count.</h1>
      <p className="mt-4 text-sm leading-7 text-muted">
        Your response to “{survey.receipt.title ?? survey.title}” has been
        saved.
      </p>
      <div className="hero-panel my-8 rounded-2xl bg-brand p-7 text-white">
        <p className="relative z-10 text-5xl font-extrabold text-lime">
          +{survey.receipt.points}
        </p>
        <p className="relative z-10 mt-2 text-sm font-semibold">
          points earned
        </p>
      </div>
      <p className="mb-7 text-xs leading-5 text-muted">
        Completed{" "}
        {new Intl.DateTimeFormat("en", {
          dateStyle: "medium",
          timeStyle: "short",
          timeZone: "UTC",
        }).format(new Date(survey.receipt.submitted_at))}{" "}
        UTC.
        <br />
        This survey can only be completed once.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/dashboard" className="primary-button">
          Back to surveys
          <ArrowRight size={17} aria-hidden="true" />
        </Link>
        <Link href="/history" className="secondary-button min-h-13">
          <History size={17} aria-hidden="true" />
          See your history
        </Link>
      </div>
    </section>
  );
}
