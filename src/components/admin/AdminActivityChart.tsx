"use client";

export interface ActivityBarDatum {
  label: string;
  count: number;
  colorClass: string;
  accentBgClass: string;
  icon: string;
}

export function AdminActivityBarChart({
  items,
}: {
  items: ActivityBarDatum[];
}) {
  const maxCount = Math.max(1, ...items.map((item) => item.count));
  const total = items.reduce((sum, item) => sum + item.count, 0);

  return (
    <div className="space-y-4">
      {items.map((item) => {
        const widthPercent = Math.round((item.count / maxCount) * 100);
        const sharePercent =
          total > 0 ? Math.round((item.count / total) * 100) : 0;

        return (
          <div key={item.label} className="space-y-2">
            <div className="flex items-center justify-between gap-3 text-sm">
              <div className="flex items-center gap-2.5">
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-xl ${item.accentBgClass}`}
                >
                  <i className={`bi ${item.icon} text-[#0C3846]`} aria-hidden="true" />
                </span>
                <span className="font-semibold text-[#0C3846]">{item.label}</span>
              </div>
              <span className="text-xs font-semibold text-[#65828B]">
                <strong className="text-sm text-[#0C3846]">{item.count}</strong>{" "}
                sesi ({sharePercent}%)
              </span>
            </div>

            <div
              className="h-3.5 w-full overflow-hidden rounded-full bg-[#EEF5F7]"
              role="progressbar"
              aria-label={`Jumlah sesi ${item.label}`}
              aria-valuenow={item.count}
              aria-valuemin={0}
              aria-valuemax={maxCount}
            >
              <div
                className={`h-full rounded-full transition-all duration-300 ${item.colorClass}`}
                style={{ width: `${item.count > 0 ? Math.max(4, widthPercent) : 0}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function AdminDailyTrendChart({
  series,
}: {
  series: Array<{
    dateKey: string;
    label: string;
    knowledge: number;
    creativity: number;
    selfExpression: number;
    total: number;
  }>;
}) {
  const maxTotal = Math.max(1, ...series.map((item) => item.total));

  return (
    <div>
      <div className="flex items-end gap-2 overflow-x-auto pb-2 pt-4">
        {series.map((day) => {
          const totalHeight = Math.round((day.total / maxTotal) * 120);
          const kHeight =
            day.total > 0 ? Math.round((day.knowledge / day.total) * totalHeight) : 0;
          const cHeight =
            day.total > 0 ? Math.round((day.creativity / day.total) * totalHeight) : 0;
          const sHeight = Math.max(0, totalHeight - kHeight - cHeight);

          return (
            <div
              key={day.dateKey}
              className="flex min-w-[38px] flex-1 flex-col items-center gap-1.5"
            >
              <span className="text-[11px] font-semibold text-[#65828B]">
                {day.total > 0 ? day.total : ""}
              </span>
              <div
                className="flex h-[124px] w-full max-w-[28px] flex-col justify-end overflow-hidden rounded-lg bg-[#F1F7F9]"
                title={`${day.label}: ${day.total} sesi (Knowledge ${day.knowledge}, Creativity ${day.creativity}, Self-Expression ${day.selfExpression})`}
              >
                {sHeight > 0 && (
                  <div
                    className="w-full bg-[#5AA6B8]"
                    style={{ height: `${sHeight}px` }}
                  />
                )}
                {cHeight > 0 && (
                  <div
                    className="w-full bg-[#D49A3B]"
                    style={{ height: `${cHeight}px` }}
                  />
                )}
                {kHeight > 0 && (
                  <div
                    className="w-full bg-[#0C3846]"
                    style={{ height: `${kHeight}px` }}
                  />
                )}
              </div>
              <span className="text-[10px] font-medium text-[#65828B]">
                {day.label}
              </span>
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap gap-4 border-t border-[#DCEBF0] pt-3 text-xs text-[#65828B]">
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#0C3846]" />
          Knowledge
        </span>
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#D49A3B]" />
          Creativity
        </span>
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#5AA6B8]" />
          Self-Expression
        </span>
      </div>
    </div>
  );
}
