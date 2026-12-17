import { TopNav } from "@/components/TopNav";
import { PresentModeProvider } from "@/components/PresentModeProvider";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <PresentModeProvider>
      <div className="flex min-h-screen flex-col">
        <TopNav />
        <main className="flex-1 space-y-6 p-6">{children}</main>
      </div>
    </PresentModeProvider>
  );
}
