import HomeHeader from "@/app/components/home/home-header";
import HomeHero from "@/app/components/home/home-hero";
import PreparationGuide from "@/app/components/home/preparation-guide";

export default function Home() {
  return (
    <main className="flex-1 bg-stone-50 text-slate-950 dark:bg-slate-950 dark:text-slate-50">
      <div className="mx-auto max-w-7xl px-6 sm:px-8">
        <HomeHeader />
        <HomeHero />
        <PreparationGuide />

        <footer className="border-t border-slate-200 py-6 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          꾸준한 러닝을 응원합니다. 오늘도 안전하게 달려요.
        </footer>
      </div>
    </main>
  );
}
