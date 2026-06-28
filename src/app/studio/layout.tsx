import { StudioSidebar } from "@/components/studio/StudioSidebar";
import "./studio.css";

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="studio-theme flex min-h-screen">
      <StudioSidebar />
      <main className="flex-1 overflow-y-auto p-8">{children}</main>
    </div>
  );
}
