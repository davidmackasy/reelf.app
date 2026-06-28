"use client";

interface GenerateButtonProps {
  ready: boolean;
  loading?: boolean;
  onClick: () => void;
}

export function GenerateButton({ ready, loading, onClick }: GenerateButtonProps) {
  const disabled = !ready || loading;

  return (
    <div className="mt-6">
      <button
        type="button"
        disabled={disabled}
        onClick={onClick}
        className={`w-full rounded-full py-4 text-base font-medium transition-all ${
          disabled
            ? "cursor-not-allowed bg-disabled-bg text-disabled"
            : "bg-primary text-white shadow-card hover:shadow-hover"
        }`}
      >
        {loading ? "Starting…" : ready ? "Generate" : "Upload a photo & video"}
      </button>
    </div>
  );
}
