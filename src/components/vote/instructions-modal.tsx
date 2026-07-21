"use client";

const RULES: { title: string; body: React.ReactNode }[] = [
  {
    title: "১. আপনি মোট ৪টি ভোট দিতে পারবেন",
    body: (
      <>
        একটি করে — <b>CR (পুরুষ)</b>, <b>CR (মহিলা)</b>, <b>Co-CR (পুরুষ)</b>{" "}
        এবং <b>Co-CR (মহিলা)</b> ক্যাটাগরিতে।
      </>
    ),
  },
  {
    title: "২. একই প্রার্থীকে একাধিক ক্যাটাগরিতে ভোট দেওয়া যাবে না",
    body: (
      <>
        ৪টি ভোট ৪ জন <b>আলাদা</b> প্রার্থীকে দিতে হবে। একজনকে এক ক্যাটাগরিতে
        নির্বাচন করলে অন্য ক্যাটাগরিতে তার কার্ড নিষ্ক্রিয় হয়ে যাবে।
      </>
    ),
  },
  {
    title: "৩. ভোট দেওয়ার ধাপ",
    body: (
      <>
        প্রতিটি ক্যাটাগরি থেকে আপনার পছন্দের প্রার্থীর কার্ডে ক্লিক করুন → ৪টি
        ক্যাটাগরিতে নির্বাচন শেষ হলে <b>&ldquo;ভোট জমা দিন&rdquo;</b> বাটনে
        ক্লিক করুন → নিশ্চিতকরণ পপআপে আপনার পছন্দ দেখে{" "}
        <b>&ldquo;নিশ্চিত করুন&rdquo;</b> চাপুন।
      </>
    ),
  },
  {
    title: "৪. ভোট পরিবর্তন",
    body: (
      <>
        ভোটের সময়সীমা শেষ হওয়ার আগ পর্যন্ত আপনি যতবার খুশি আপনার ভোট পরিবর্তন
        করতে পারবেন। <b>সর্বশেষ ভোটটিই গণনা হবে।</b>
      </>
    ),
  },
  {
    title: "৫. সময়সীমা",
    body: (
      <>
        নির্ধারিত সময় শেষ হয়ে গেলে আর ভোট দেওয়া বা পরিবর্তন করা যাবে না।
        কাউন্টডাউন টাইমারে সময় দেখতে পাবেন।
      </>
    ),
  },
  {
    title: "৬. গোপনীয়তা",
    body: (
      <>
        আপনার ভোট গোপন থাকবে। কে কাকে ভোট দিয়েছে তা অন্য কোনো শিক্ষার্থী দেখতে
        পারবে না।
      </>
    ),
  },
  {
    title: "৭. ফলাফল",
    body: (
      <>
        ভোটের সময় শেষ হলে ফলাফল স্বয়ংক্রিয়ভাবে সবার স্ক্রিনে প্রকাশিত হবে।
        প্রতিটি ক্যাটাগরিতে যিনি সর্বোচ্চ ভোট পাবেন তিনিই সেই পদে নির্বাচিত
        হবেন।
      </>
    ),
  },
  {
    title: "৮. অ্যাকাউন্ট",
    body: (
      <>
        প্রত্যেক শিক্ষার্থী শুধুমাত্র নিজের বিশ্ববিদ্যালয়ের ইমেইল (ug
        <b>XXXXXXX</b>@cse.pstu.ac.bd) দিয়ে লগইন করে ভোট দিতে পারবেন। একজনের
        পক্ষে একাধিক অ্যাকাউন্ট তৈরি করা সম্ভব নয়।
      </>
    ),
  },
];

export function InstructionsModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="ভোট দেওয়ার নিয়মাবলী"
    >
      <div className="glass animate-rise flex max-h-[85dvh] w-full max-w-lg flex-col rounded-2xl">
        <div className="border-b border-line/60 px-6 py-4">
          <h2 className="font-bengali text-lg font-bold">
            🗳️ NOBARUN CR নির্বাচন — ভোট দেওয়ার নিয়মাবলী
          </h2>
          <p className="font-bengali mt-1 text-xs text-ink-muted">
            স্বাগতম! ভোট দেওয়ার আগে নিচের নিয়মগুলো মনোযোগ দিয়ে পড়ুন:
          </p>
        </div>

        <div className="font-bengali flex-1 space-y-4 overflow-y-auto px-6 py-4">
          {RULES.map((rule) => (
            <div key={rule.title}>
              <p className="text-sm font-semibold text-sky-300">{rule.title}</p>
              <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                {rule.body}
              </p>
            </div>
          ))}
          <p className="text-center text-sm font-semibold">শুভকামনা! 🎉</p>
        </div>

        <div className="border-t border-line/60 p-4">
          <button
            type="button"
            onClick={onClose}
            className="font-bengali w-full rounded-xl bg-gradient-to-r from-electric-deep to-emerald-glow/80 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-electric-deep/25 transition hover:-translate-y-0.5"
          >
            বুঝেছি, শুরু করি
          </button>
        </div>
      </div>
    </div>
  );
}
