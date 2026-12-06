import React from "react";

export function PageHeading({ eyebrow, title, description, aside }: { eyebrow: string; title: string; description?: string; aside?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-col justify-between gap-5 border-b border-ink/10 pb-7 sm:mb-10 sm:flex-row sm:items-end">
      <div className="max-w-3xl">
        <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-track"><span className="h-px w-7 bg-track" />{eyebrow}</p>
        <h1 className="text-balance text-3xl font-extrabold leading-[1.08] tracking-[-0.04em] text-ink sm:text-5xl">{title}</h1>
        {description && <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink/70 sm:text-base">{description}</p>}
      </div>
      {aside && <div className="shrink-0 text-sm font-semibold text-ink/60">{aside}</div>}
    </div>
  );
}
