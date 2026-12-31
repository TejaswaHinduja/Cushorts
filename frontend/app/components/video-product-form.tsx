"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent as ReactDragEvent,
  type FormEvent,
} from "react";



const MAX_VIDEO_BYTES = 100 * 1024 * 1024; // 100 MB
const DETAILS_MAX_LENGTH = 2000;

const VIDEO_ACCEPT =
  "video/mp4,video/webm,video/quicktime,video/x-m4v,video/ogg,video/x-matroska";

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"] as const;
  const index = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1,
  );
  const value = bytes / 1024 ** index;
  const rounded = index === 0 || value >= 100 ? Math.round(value) : value.toFixed(1);
  return `${rounded} ${units[index]}`;
}

function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

/* ------------------------------------------------------------------ */
/* Icons (inline SVG, no extra dependencies)                           */
/* ------------------------------------------------------------------ */

type IconProps = { className?: string };

function UploadCloudIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 13v8" />
      <path d="m8 17 4-4 4 4" />
      <path d="M20.4 14.5A5 5 0 0 0 18 5.5a7.5 7.5 0 0 0-14.4 2A4.5 4.5 0 0 0 4.5 16H7" />
    </svg>
  );
}

function FilmIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="18" height="18" x="3" y="3" rx="2" />
      <path d="M7 3v18" />
      <path d="M17 3v18" />
      <path d="M3 7.5h4" />
      <path d="M3 12h18" />
      <path d="M3 16.5h4" />
      <path d="M17 7.5h4" />
      <path d="M17 16.5h4" />
    </svg>
  );
}

function XIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

function AlertIcon({ className }: IconProps) {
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
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
    </svg>
  );
}

function CheckIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

function CheckCircleIcon({ className }: IconProps) {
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
      <circle cx="12" cy="12" r="10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

function ArrowRightIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}

function ReplaceIcon({ className }: IconProps) {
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
      <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
      <path d="M21 3v5h-5" />
      <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
      <path d="M8 16H3v5" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Main form                                                           */
/* ------------------------------------------------------------------ */

export default function VideoProductForm() {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const dragDepth = useRef(0);
  const videoUrlRef = useRef<string | null>(null);

  const [file, setFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [details, setDetails] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  /* Revoke the local preview URL if the form unmounts. */
  useEffect(() => {
    return () => {
      if (videoUrlRef.current) URL.revokeObjectURL(videoUrlRef.current);
    };
  }, []);

  const setPreviewFor = (nextFile: File) => {
    if (videoUrlRef.current) URL.revokeObjectURL(videoUrlRef.current);
    const url = URL.createObjectURL(nextFile);
    videoUrlRef.current = url;
    setVideoUrl(url);
  };

  const clearPreview = () => {
    if (videoUrlRef.current) URL.revokeObjectURL(videoUrlRef.current);
    videoUrlRef.current = null;
    setVideoUrl(null);
  };

  const acceptFile = (candidate: File | null | undefined) => {
    if (!candidate) return;

    const looksLikeVideo =
      candidate.type.startsWith("video/") ||
      /\.(mp4|webm|mov|m4v|ogv|ogg|avi|mkv)$/i.test(candidate.name);

    if (!looksLikeVideo) {
      setError("That doesn’t look like a video. Please choose an MP4, WebM, or MOV file.");
      return;
    }

    if (candidate.size > MAX_VIDEO_BYTES) {
      setError(
        `“${candidate.name}” is ${formatBytes(candidate.size)} — the maximum size is 100 MB.`,
      );
      return;
    }

    setError(null);
    setSubmitted(false);
    setPreviewFor(candidate);
    setFile(candidate);
  };

  const openPicker = () => inputRef.current?.click();

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    acceptFile(event.target.files?.[0]);
    // Reset so selecting the same file again still fires `change`.
    event.target.value = "";
  };

  /* Drag & drop — a depth counter prevents flicker when crossing children. */
  const handleDragEnter = (event: ReactDragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    event.stopPropagation();
    dragDepth.current += 1;
    if (event.dataTransfer.types.includes("Files")) {
      setIsDragging(true);
    }
  };

  const handleDragOver = (event: ReactDragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    event.stopPropagation();
    event.dataTransfer.dropEffect = "copy";
  };

  const handleDragLeave = (event: ReactDragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    event.stopPropagation();
    dragDepth.current -= 1;
    if (dragDepth.current <= 0) {
      dragDepth.current = 0;
      setIsDragging(false);
    }
  };

  const handleDrop = (event: ReactDragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    event.stopPropagation();
    dragDepth.current = 0;
    setIsDragging(false);
    acceptFile(event.dataTransfer.files?.[0]);
  };

  const removeVideo = () => {
    clearPreview();
    setFile(null);
    setError(null);
    setSubmitted(false);
    if (inputRef.current) inputRef.current.value = "";
  };

  const canSubmit = file !== null && details.trim().length > 0;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!file) {
      setError("Please upload a product video first.");
      return;
    }
    if (!details.trim()) return;

    /*
     * Frontend-only for now. When the backend is ready, send this FormData
     * to an API route / endpoint, e.g.:
     *
     *   const response = await fetch("/api/videos", { method: "POST", body: data });
     */
    const data = new FormData();
    data.append("video", file, file.name);
    data.append("productDetails", details.trim());

    console.info("[video-product-form] Captured submission (frontend-only):", {
      video: { name: file.name, size: file.size, type: file.type },
      productDetails: details.trim(),
      formData: data,
    });

    setSubmitted(true);
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="animate-rise rounded-3xl border border-zinc-200/90 bg-white/90 p-5 shadow-xl shadow-zinc-900/[0.06] backdrop-blur-sm sm:p-8 dark:border-zinc-800 dark:bg-zinc-900/70 dark:shadow-black/30"
    >
      {/* ------------------------------ Video ------------------------------ */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-3">
          <label
            htmlFor="product-video-input"
            className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100"
          >
            <FilmIcon className="h-4 w-4 text-indigo-500 dark:text-indigo-400" />
            Product video
            <span className="text-indigo-500" aria-hidden="true">
              *
            </span>
          </label>
          {file && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:ring-emerald-500/20">
              <CheckIcon className="h-3 w-3" />
              Video attached
            </span>
          )}
        </div>

        {/* The single, always-mounted file input (opened by the dropzone or buttons). */}
        <input
          ref={inputRef}
          id="product-video-input"
          type="file"
          accept={VIDEO_ACCEPT}
          onChange={handleInputChange}
          className="peer sr-only"
          aria-describedby={error ? "video-error" : "video-help"}
        />

        {!file ? (
          <label
            htmlFor="product-video-input"
            onDragEnter={handleDragEnter}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={cn(
              "group flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-all duration-200 sm:py-12",
              "peer-focus-visible:border-indigo-500 peer-focus-visible:ring-4 peer-focus-visible:ring-indigo-500/25",
              isDragging
                ? "scale-[1.01] border-indigo-500 bg-indigo-50/80 shadow-inner dark:bg-indigo-500/10"
                : "border-zinc-300 bg-zinc-50/70 hover:border-indigo-400 hover:bg-indigo-50/50 dark:border-zinc-700 dark:bg-zinc-950/40 dark:hover:border-indigo-500/60 dark:hover:bg-indigo-500/[0.07]",
            )}
          >
            <span
              className={cn(
                "flex h-14 w-14 items-center justify-center rounded-2xl shadow-sm transition-all duration-200 group-hover:scale-105",
                isDragging
                  ? "bg-indigo-600 text-white shadow-indigo-600/30"
                  : "bg-white text-indigo-600 ring-1 ring-zinc-200 group-hover:text-indigo-500 dark:bg-zinc-800 dark:text-indigo-300 dark:ring-zinc-700",
              )}
            >
              <UploadCloudIcon className="h-7 w-7" />
            </span>

            <span className="space-y-1">
              <span className="block text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {isDragging ? "Drop to attach your video" : "Drag & drop your video here"}
              </span>
              <span className="block text-sm text-zinc-500 dark:text-zinc-400">
                or{" "}
                <span className="font-semibold text-indigo-600 underline-offset-2 group-hover:underline dark:text-indigo-400">
                  browse files
                </span>{" "}
                from your computer
              </span>
            </span>

            <span className="mt-1 flex flex-wrap items-center justify-center gap-1.5">
              {["MP4", "WebM", "MOV"].map((format) => (
                <span
                  key={format}
                  className="rounded-md border border-zinc-200 bg-white px-2 py-0.5 text-[11px] font-semibold tracking-wide text-zinc-500 dark:border-zinc-700 dark:bg-zinc-800/80 dark:text-zinc-400"
                >
                  {format}
                </span>
              ))}
              <span className="px-1 text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
                up to 100 MB
              </span>
            </span>
          </label>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-950 shadow-sm dark:border-zinc-800">
            {videoUrl && (
              <video
                src={videoUrl}
                controls
                playsInline
                className="aspect-video w-full bg-black object-contain"
              />
            )}
            <div className="flex items-center gap-3 border-t border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
                <FilmIcon className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  {file.name}
                </p>
                <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                  {formatBytes(file.size)}
                  {file.type ? ` · ${file.type}` : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={openPicker}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-semibold text-zinc-700 transition-colors hover:border-zinc-300 hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/25 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
              >
                <ReplaceIcon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Replace</span>
              </button>
              <button
                type="button"
                onClick={removeVideo}
                aria-label="Remove video"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-500 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-red-500/20 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:border-red-500/30 dark:hover:bg-red-500/10 dark:hover:text-red-400"
              >
                <XIcon className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {error ? (
          <p
            id="video-error"
            role="alert"
            className="flex items-start gap-1.5 text-sm font-medium text-red-600 dark:text-red-400"
          >
            <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
            {error}
          </p>
        ) : (
          <p id="video-help" className="text-xs leading-5 text-zinc-500 dark:text-zinc-500">
            Upload a clear clip of the product. It stays in your browser and is not uploaded
            until a backend is connected.
          </p>
        )}
      </div>

      {/* ----------------------------- Details ----------------------------- */}
      <div className="mt-7 space-y-2.5">
        <div className="flex items-center justify-between gap-3">
          <label
            htmlFor="product-details"
            className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100"
          >
            <svg
              className="h-4 w-4 text-indigo-500 dark:text-indigo-400"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.9}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
            </svg>
            Product details
            <span className="text-indigo-500" aria-hidden="true">
              *
            </span>
          </label>
          <span
            className={cn(
              "text-[11px] font-medium tabular-nums",
              details.length >= DETAILS_MAX_LENGTH
                ? "text-amber-600 dark:text-amber-400"
                : "text-zinc-400 dark:text-zinc-500",
            )}
          >
            {details.length}/{DETAILS_MAX_LENGTH}
          </span>
        </div>

        <textarea
          id="product-details"
          value={details}
          onChange={(event) => {
            setDetails(event.target.value);
            setSubmitted(false);
          }}
          maxLength={DETAILS_MAX_LENGTH}
          rows={7}
          required
          placeholder={
            "Describe what’s shown in the video, for example:\n\nProduct name: Aurora Wireless Headphones\nKey features: 40h battery, active noise cancelling\nSpecs: Bluetooth 5.4, USB-C fast charge\nPrice & colors: $129 — black, sand, blue"
          }
          aria-describedby="details-help"
          className="block w-full resize-y rounded-2xl border border-zinc-300 bg-white px-4 py-3.5 text-sm leading-6 text-zinc-900 shadow-sm transition-colors placeholder:text-zinc-400 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-950/50 dark:text-zinc-100 dark:placeholder:text-zinc-600 dark:focus:border-indigo-500"
        />
        <p id="details-help" className="text-xs leading-5 text-zinc-500 dark:text-zinc-500">
          Include anything visible in the clip — product name, features, specifications,
          pricing, or variants. This text is sent alongside the video.
        </p>
      </div>

      {/* ------------------------- Status & actions ------------------------ */}
      <div className="mt-7 space-y-4 border-t border-zinc-100 pt-6 dark:border-zinc-800/80">
        {submitted && file && (
          <div
            role="status"
            className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-500/25 dark:bg-emerald-500/10"
          >
            <CheckCircleIcon className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <div className="min-w-0 text-sm">
              <p className="font-semibold text-emerald-900 dark:text-emerald-200">
                Captured in the browser — nothing was uploaded yet
              </p>
              <p className="mt-1 leading-6 text-emerald-800/80 dark:text-emerald-300/80">
                <span className="font-medium">{file.name}</span> (
                {formatBytes(file.size)}) and {details.trim().length} characters of product
                details are ready. Connect this form to an API route or the backend to process
                the video.
              </p>
            </div>
          </div>
        )}

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex min-h-5 items-center text-xs font-medium">
            {canSubmit ? (
              <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                <CheckIcon className="h-3.5 w-3.5" />
                Ready to submit
              </span>
            ) : (
              <span className="text-zinc-400 dark:text-zinc-500">
                Add a video and product details to continue.
              </span>
            )}
          </p>

          <button
            type="submit"
            disabled={!canSubmit}
            className="group inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition-all duration-200 hover:bg-indigo-500 hover:shadow-indigo-500/30 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/35 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-zinc-200 disabled:text-zinc-400 disabled:shadow-none disabled:active:scale-100 dark:disabled:bg-zinc-800 dark:disabled:text-zinc-500 sm:w-auto"
          >
            Submit brief
            <ArrowRightIcon className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </form>
  );
}
