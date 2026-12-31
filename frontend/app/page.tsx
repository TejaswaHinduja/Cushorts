import VideoProductForm from "./components/video-product-form";

function PlayMark({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M8 5.14v13.72a1 1 0 0 0 1.52.86l11-6.86a1 1 0 0 0 0-1.72l-11-6.86A1 1 0 0 0 8 5.14Z" />
    </svg>
  );
}

function SparkleMark({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9.94 15.5A2 2 0 0 0 8.5 14.06l-6.14-1.58a.5.5 0 0 1 0-.96L8.5 9.94A2 2 0 0 0 9.94 8.5l1.58-6.14a.5.5 0 0 1 .96 0L14.06 8.5A2 2 0 0 0 15.5 9.94l6.14 1.58a.5.5 0 0 1 0 .96L15.5 14.06a2 2 0 0 0-1.44 1.44l-1.58 6.14a.5.5 0 0 1-.96 0Z" />
    </svg>
  );
}

function ShieldCheckMark({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

export default function Home() {
  return (
    <div className="relative min-h-screen overflow-x-clip bg-zinc-50 text-zinc-950 dark:bg-zinc-950 dark:text-zinc-50">
      {/* Background decoration */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="bg-grid absolute inset-0" />
        <div className="absolute -top-40 left-1/2 h-[30rem] w-[46rem] max-w-none -translate-x-1/2 rounded-full bg-indigo-300/30 blur-3xl dark:bg-indigo-600/[0.16]" />
        <div className="absolute -left-44 top-1/3 h-96 w-96 rounded-full bg-sky-200/40 blur-3xl dark:bg-sky-500/[0.08]" />
        <div className="absolute -right-44 bottom-0 h-96 w-96 rounded-full bg-violet-200/40 blur-3xl dark:bg-violet-600/[0.1]" />
      </div>

      <div className="relative mx-auto flex min-h-screen w-full max-w-2xl flex-col px-4 sm:px-6">
        {/* Top bar */}
        <header className="flex items-center justify-between py-5 sm:py-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-md shadow-indigo-600/25">
              <PlayMark className="h-4 w-4" />
            </span>
            <span className="text-lg font-bold tracking-tight">Multia</span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white/70 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-zinc-500 backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-400">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-amber-500" />
            </span>
            Frontend prototype
          </span>
        </header>

        <main className="flex-1 pb-14">
          {/* Hero */}
          <section className="mb-8 mt-6 text-center sm:mb-10 sm:mt-10">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200/80 bg-indigo-50/80 px-3 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-500/25 dark:bg-indigo-500/10 dark:text-indigo-300">
              <SparkleMark className="h-3.5 w-3.5" />
              Video product intake
            </span>
            <h1 className="mt-5 text-balance text-3xl font-bold leading-[1.12] tracking-tight sm:text-[2.6rem]">
              Upload your product video,{" "}
              <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-sky-500 bg-clip-text text-transparent dark:from-indigo-400 dark:via-violet-400 dark:to-sky-400">
                add the details shown in it.
              </span>
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-pretty text-base leading-7 text-zinc-600 dark:text-zinc-400">
              Drop in a clip of your product and describe what appears on screen — name,
              features, specs, or pricing. This screen captures everything; connect it to the
              backend when you’re ready to process it.
            </p>
          </section>

          <VideoProductForm />

          <p className="mt-6 flex items-center justify-center gap-2 text-center text-xs leading-5 text-zinc-500 dark:text-zinc-500">
            <ShieldCheckMark className="h-4 w-4 shrink-0 text-emerald-500" />
            Videos are previewed locally in your browser — nothing is uploaded yet.
          </p>
        </main>
      </div>
    </div>
  );
}
