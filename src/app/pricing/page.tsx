export default function PricingPage() {
  const plans = [
    {
      name: "Free",
      price: "$0",
      features: ["Watermarked output", "2–3 swaps per day", "720p"],
    },
    {
      name: "Monthly",
      price: "$14.99/mo",
      features: ["No watermark", "Fair-use cap", "3-day trial", "AI avatar included"],
      highlighted: true,
    },
    {
      name: "Yearly",
      price: "$89.99/yr",
      features: ["No watermark", "Fair-use cap", "~50% vs monthly"],
    },
  ];

  return (
    <div className="mx-auto max-w-4xl px-6 py-16">
      <h1 className="text-center text-3xl font-bold">Pricing</h1>
      <p className="mt-2 text-center text-muted">Start free. Upgrade when you&apos;re hooked.</p>
      <div className="mt-12 grid gap-6 sm:grid-cols-3">
        {plans.map((plan) => (
          <div
            key={plan.name}
            className={`rounded-[var(--radius-lg)] border p-6 shadow-card ${
              plan.highlighted ? "border-primary" : "border-border"
            }`}
          >
            <h2 className="text-lg font-semibold">{plan.name}</h2>
            <p className="mt-2 text-2xl font-bold">{plan.price}</p>
            <ul className="mt-4 space-y-2 text-sm text-muted">
              {plan.features.map((f) => (
                <li key={f}>· {f}</li>
              ))}
            </ul>
            <button
              type="button"
              className={`mt-6 w-full rounded-full py-3 text-sm font-medium ${
                plan.highlighted
                  ? "bg-primary text-white"
                  : "border border-border"
              }`}
            >
              {plan.name === "Free" ? "Current plan" : "Start trial"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
