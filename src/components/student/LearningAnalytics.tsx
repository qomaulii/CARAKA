const ACTIVITY_META = [
  { key: "knowledge", label: "Knowledge", color: "#2A7387" },
  { key: "creativity", label: "Creativity", color: "#E7A943" },
  { key: "self-expression", label: "Self-Expression", color: "#57956B" },
] as const;

type AnalyticsSession = {
  id?: string;
  activity_type: string;
  completed_at: string;
  accuracy: number | string | null;
};

export default function LearningAnalytics({ sessions, compact = false }: { sessions: AnalyticsSession[]; compact?: boolean }) {
  const stats = ACTIVITY_META.map((activity) => {
    const items = sessions.filter((item) => item.activity_type === activity.key);
    const scores = items.map((item) => item.accuracy === null ? null : Number(item.accuracy)).filter((value): value is number => value !== null && Number.isFinite(value));
    return {
      ...activity,
      count: items.length,
      average: scores.length ? Math.round(scores.reduce((sum, value) => sum + value, 0) / scores.length) : null,
    };
  });
  const total = stats.reduce((sum, item) => sum + item.count, 0);
  let offset = 0;
  const segments = stats.map((item) => {
    const start = offset;
    offset += total ? (item.count / total) * 100 : 0;
    return `${item.color} ${start}% ${offset}%`;
  });
  const latest = sessions.filter((item) => item.accuracy !== null).slice(0, compact ? 5 : 12);

  return (
    <section className="rounded-[24px] border border-white/90 bg-white/75 p-5 shadow-[0_14px_36px_rgba(12,56,70,0.055)] backdrop-blur-xl sm:p-6">
      <div><p className="text-[10px] font-bold tracking-[0.16em] text-[#2A7387]">GAMBARAN PERKEMBANGAN</p><h2 className="mt-1 text-lg font-bold text-[#0C3846]">Perjalanan belajarmu</h2><p className="mt-1 text-xs leading-5 text-[#82969D]">Diagram merangkum jumlah sesi dan skor dari aktivitas yang sudah memiliki hasil penilaian.</p></div>
      <div className="mt-5 grid gap-6 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <div className="flex flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-[#F1F8F8] to-[#FFF9ED] p-5">
          <div className="relative flex h-40 w-40 items-center justify-center rounded-full" style={{ background: total ? `conic-gradient(${segments.join(", ")})` : "#EAF1F3" }}>
            <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full border border-white/90 bg-white/90 shadow-inner"><span className="text-3xl font-bold tabular-nums text-[#0C3846]">{total}</span><span className="text-[10px] font-semibold text-[#82969D]">total sesi</span></div>
          </div>
          <div className="mt-4 grid w-full grid-cols-1 gap-2">
            {stats.map((item) => <div key={item.key} className="flex items-center justify-between gap-3 text-xs"><span className="flex items-center gap-2 text-[#496C77]"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }}/>{item.label}</span><strong className="tabular-nums text-[#0C3846]">{total ? Math.round((item.count / total) * 100) : 0}%</strong></div>)}
          </div>
        </div>
        <div className="space-y-4">
          {stats.map((item) => <div key={item.key} className="rounded-xl border border-[#E7EFF1] bg-white/75 p-4"><div className="flex items-center justify-between gap-3"><div><p className="text-sm font-bold text-[#0C3846]">{item.label}</p><p className="mt-0.5 text-xs text-[#82969D]">{item.count} sesi tersimpan</p></div><p className="text-lg font-bold tabular-nums text-[#0C3846]">{item.average === null ? "—" : `${item.average}%`}</p></div><div className="mt-3 h-2 overflow-hidden rounded-full bg-[#EDF3F4]"><div className="h-full rounded-full transition-all" style={{ width: `${item.average ?? 0}%`, backgroundColor: item.color }}/></div><p className="mt-1.5 text-[10px] text-[#82969D]">{item.average === null ? "Belum ada skor untuk diringkas" : "Rata-rata skor dari sesi yang telah dinilai"}</p></div>)}
        </div>
      </div>
      {latest.length > 0 && <div className="mt-6 border-t border-[#E8F0F2] pt-5"><div className="mb-3 flex items-center justify-between gap-3"><h3 className="text-sm font-bold text-[#0C3846]">Skor per sesi</h3><span className="text-[10px] text-[#82969D]">Sesi terbaru</span></div><div className="space-y-3">{latest.map((item, index) => { const meta = ACTIVITY_META.find((activity) => activity.key === item.activity_type) ?? ACTIVITY_META[0]; const score = Math.max(0, Math.min(100, Number(item.accuracy))); return <div key={item.id ?? `${item.completed_at}-${index}`} className="grid grid-cols-[minmax(90px,0.7fr)_minmax(0,1.8fr)_42px] items-center gap-3"><div className="min-w-0"><p className="truncate text-[11px] font-semibold text-[#496C77]">{meta.label}</p><p className="text-[10px] text-[#9AAAB0]">{new Date(item.completed_at).toLocaleDateString("id-ID", { day: "numeric", month: "short" })}</p></div><div className="h-2 overflow-hidden rounded-full bg-[#EDF3F4]"><div className="h-full rounded-full" style={{ width: `${score}%`, backgroundColor: meta.color }}/></div><strong className="text-right text-xs tabular-nums text-[#0C3846]">{Math.round(score)}%</strong></div>})}</div></div>}
      {!total && <p className="mt-5 rounded-xl bg-[#F7FBFC] p-4 text-center text-xs leading-5 text-[#718991]">Diagram akan mulai terisi setelah kamu menyelesaikan aktivitas dan hasilnya tersimpan.</p>}
    </section>
  );
}
