import { prisma } from "@/lib/prisma";

export const DHAKA_TZ = "Asia/Dhaka";
// Bangladesh has no DST — fixed UTC+6 offset.
export const DHAKA_OFFSET = "+06:00";

export type ElectionStatus = "NOT_CONFIGURED" | "NOT_STARTED" | "LIVE" | "ENDED";

export async function getElectionSettings() {
  return prisma.electionSettings.findUnique({ where: { id: 1 } });
}

export function computeStatus(
  settings: { startTime: Date; endTime: Date } | null,
  now: Date = new Date()
): ElectionStatus {
  if (!settings) return "NOT_CONFIGURED";
  if (now < settings.startTime) return "NOT_STARTED";
  if (now >= settings.endTime) return "ENDED";
  return "LIVE";
}

/** Format a UTC Date for display in Asia/Dhaka time. */
export function formatDhaka(date: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: DHAKA_TZ,
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

/** Format a UTC Date as a `datetime-local` input value in Dhaka time. */
export function toDhakaInputValue(date: Date): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: DHAKA_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`;
}

/** Parse a `datetime-local` value entered in Dhaka time into a UTC Date. */
export function fromDhakaInputValue(value: string): Date {
  return new Date(`${value}:00${DHAKA_OFFSET}`);
}
