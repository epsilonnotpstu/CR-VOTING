import {
  computeStatus,
  getElectionSettings,
  toDhakaInputValue,
} from "@/lib/election";
import { StatusBadge } from "@/components/admin/status-badge";
import { TimingForm } from "@/components/admin/timing-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Election Timing" };

export default async function TimingPage() {
  const settings = await getElectionSettings();
  const status = computeStatus(settings);

  return (
    <div className="animate-rise">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold">Election Timing</h1>
          <p className="text-sm text-ink-muted">
            All times are in Asia/Dhaka (UTC+6).
          </p>
        </div>
        <StatusBadge status={status} />
      </div>

      <TimingForm
        initialStart={settings ? toDhakaInputValue(settings.startTime) : ""}
        initialEnd={settings ? toDhakaInputValue(settings.endTime) : ""}
      />
    </div>
  );
}
