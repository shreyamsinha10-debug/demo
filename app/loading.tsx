import { AppBrand } from "@/components/AppBrand";

export default function GlobalLoading() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F7FA]">
      <div className="flex flex-col items-center gap-4">
        <AppBrand size="loading" />
        <p className="animate-pulse text-sm font-medium tracking-wide text-slate-600">
          Loading workspace...
        </p>
      </div>
    </main>
  );
}
