export default function GlobalLoading() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F7FA]">
      <div className="flex flex-col items-center gap-4">
        <p className="text-lg font-bold tracking-tight text-slate-800">BMSMan</p>
        <p className="animate-pulse text-sm font-medium tracking-wide text-slate-600">
          Loading workspace...
        </p>
      </div>
    </main>
  );
}
