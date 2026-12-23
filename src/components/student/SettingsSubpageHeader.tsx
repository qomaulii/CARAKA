import Link from "next/link";

export default function SettingsSubpageHeader({
  eyebrow = "PENGATURAN",
  title,
  description,
}: {
  eyebrow?: string;
  title: string;
  description: string;
}) {
  return (
    <header className="space-y-3">
      <Link href="/dashboard/pengaturan" className="inline-flex items-center gap-2 text-[11px] font-semibold text-[#2A7387] transition hover:text-[#0C3846]">
        <i className="bi bi-arrow-left" aria-hidden="true" /> Kembali ke Pengaturan
      </Link>
      <div>
        <p className="text-[10px] font-bold tracking-[0.18em] text-[#2A7387]">{eyebrow}</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#0C3846] sm:text-3xl">{title}</h1>
        <p className="mt-2 max-w-2xl text-[13px] leading-6 text-[#718991]">{description}</p>
      </div>
    </header>
  );
}
