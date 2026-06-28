import Link from "next/link";

export default function AuthPage() {
  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-6">
      <h1 className="text-2xl font-bold">Sign in</h1>
      <p className="mt-2 text-center text-muted">
        Auth comes in phase 5. The tool works without an account for now.
      </p>
      <Link
        href="/"
        className="mt-6 rounded-full bg-primary px-6 py-3 text-sm font-medium text-white"
      >
        Back to Reelf
      </Link>
    </div>
  );
}
