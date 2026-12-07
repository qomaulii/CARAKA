import Link from "next/link";
import type { Activity } from "@/data/activities";

export default function ActivityCard({
  activity,
}: {
  activity: Activity;
}) {
  return (
    <Link
      href={`/aktivitas/${activity.id}`}
      className="group flex h-full flex-col rounded-xl border border-[#D5E4E9] bg-white p-6 transition duration-200 hover:-translate-y-0.5 hover:border-[#2A7387]"
    >
      <div className="flex items-center justify-between border-b border-[#EBF4F7] pb-4">
        <div
          className={`flex h-11 w-11 items-center justify-center rounded-lg ${activity.color}`}
        >
          <i
            className={`bi ${activity.icon} text-xl ${activity.iconColor}`}
            aria-hidden="true"
          />
        </div>

        <span className="text-xs font-bold tracking-wider text-[#4E6B75] tabular-nums">
          {activity.number}
        </span>
      </div>

      <h3 className="mt-5 text-xl font-bold tracking-tight text-[#0C3846]">
        {activity.title}
      </h3>

      <p className="mt-1.5 text-sm font-semibold text-[#2A7387]">
        {activity.subtitle}
      </p>

      <p className="mt-3 flex-1 text-sm leading-6 text-[#4E6B75]">
        {activity.description}
      </p>

      <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#0C3846] group-hover:text-[#2A7387]">
        Mulai {activity.title}
        <i
          className="bi bi-arrow-right transition-transform group-hover:translate-x-1"
          aria-hidden="true"
        />
      </span>
    </Link>
  );
}
