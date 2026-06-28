"use client";

import { JOB_STATUS_LABELS, type JobStatus } from "@/lib/jobs/types";

interface ResultModalProps {
  open: boolean;
  status: JobStatus;
  outputUrl?: string | null;
  error?: string | null;
  onClose: () => void;
  onRetry?: () => void;
}

export function ResultModal({
  open,
  status,
  outputUrl,
  error,
  onClose,
  onRetry,
}: ResultModalProps) {
  if (!open) return null;

  const isDone = status === "done";
  const isFailed = status === "failed";
  const isProcessing = !isDone && !isFailed;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg rounded-[var(--radius-lg)] bg-surface p-6 shadow-modal">
        {isProcessing && (
          <div className="text-center">
            <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-2 border-border border-t-primary" />
            <p className="font-medium">{JOB_STATUS_LABELS[status]}</p>
            <p className="mt-1 text-sm text-muted">This usually takes a few minutes.</p>
          </div>
        )}

        {isDone && outputUrl && (
          <div>
            <p className="mb-4 text-lg font-semibold">Your video is ready</p>
            <video
              src={outputUrl}
              controls
              className="w-full rounded-[var(--radius-md)]"
              playsInline
            />
            <div className="mt-4 flex gap-3">
              <a
                href={outputUrl}
                download
                className="flex-1 rounded-full bg-primary py-3 text-center text-sm font-medium text-white"
              >
                Download
              </a>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-full border border-border py-3 text-sm font-medium"
              >
                Make another
              </button>
            </div>
          </div>
        )}

        {isFailed && (
          <div className="text-center">
            <p className="text-lg font-semibold text-red-600">Something went wrong</p>
            <p className="mt-2 text-sm text-muted">{error ?? "Please try again."}</p>
            <div className="mt-4 flex gap-3">
              {onRetry && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="flex-1 rounded-full bg-primary py-3 text-sm font-medium text-white"
                >
                  Retry
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-full border border-border py-3 text-sm font-medium"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
