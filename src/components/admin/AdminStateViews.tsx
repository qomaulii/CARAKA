import type { ReactNode } from "react";

export function AdminErrorBanner({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-amber-200 bg-[#FFF8E8] p-4 text-sm leading-6 text-[#76551B]"
    >
      <div className="flex items-start gap-3">
        <i className="bi bi-exclamation-triangle text-lg text-[#94651B]" aria-hidden="true" />
        <div>
          <p className="font-bold">Data belum sepenuhnya termuat</p>
          <p className="mt-1">{message}</p>
        </div>
      </div>
    </div>
  );
}

export function AdminEmptyState({
  icon = "bi-inbox",
  title,
  description,
  action,
}: {
  icon?: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-dashed border-[#C8DDE4] bg-white p-8 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E4F4F8]">
        <i className={`bi ${icon} text-2xl text-[#2A7387]`} aria-hidden="true" />
      </div>
      <h3 className="mt-4 text-base font-bold text-[#0C3846]">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#65828B]">
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function AdminLoadingSkeleton() {
  return (
    <div className="space-y-6" role="status" aria-label="Memuat dashboard admin">
      <div className="h-9 w-64 animate-pulse rounded-xl bg-[#E4F4F8]" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="h-28 animate-pulse rounded-3xl border border-[#DCEBF0] bg-white"
          />
        ))}
      </div>
      <div className="h-72 animate-pulse rounded-3xl border border-[#DCEBF0] bg-white" />
    </div>
  );
}
