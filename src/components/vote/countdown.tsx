"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

function remaining(target: number) {
  const diff = Math.max(0, target - Date.now());
  return {
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor(diff / 3_600_000) % 24,
    minutes: Math.floor(diff / 60_000) % 60,
    seconds: Math.floor(diff / 1000) % 60,
    done: diff <= 0,
  };
}

export function Countdown({
  targetIso,
  labelBn,
}: {
  targetIso: string;
  labelBn: string;
}) {
  const router = useRouter();
  const target = new Date(targetIso).getTime();
  const [time, setTime] = useState(() => remaining(target));
  const refreshed = useRef(false);

  useEffect(() => {
    const timer = setInterval(() => {
      const t = remaining(target);
      setTime(t);
      if (t.done && !refreshed.current) {
        refreshed.current = true;
        // Election state changed — let the server re-render the page.
        router.refresh();
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [target, router]);

  const units = [
    { value: time.days, label: "দিন" },
    { value: time.hours, label: "ঘণ্টা" },
    { value: time.minutes, label: "মিনিট" },
    { value: time.seconds, label: "সেকেন্ড" },
  ];

  return (
    <div className="text-center">
      <p className="font-bengali text-sm text-ink-muted">{labelBn}</p>
      <div className="mt-3 flex items-center justify-center gap-2 sm:gap-3">
        {units.map((u) => (
          <div
            key={u.label}
            className="glass w-16 rounded-xl px-2 py-3 sm:w-20"
          >
            <p className="text-xl font-bold tabular-nums sm:text-2xl">
              {String(u.value).padStart(2, "0")}
            </p>
            <p className="font-bengali mt-0.5 text-[10px] text-ink-muted sm:text-xs">
              {u.label}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
