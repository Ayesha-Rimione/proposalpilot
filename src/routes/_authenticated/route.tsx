import { createFileRoute, Outlet, redirect, Link, useRouter } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { FileText, LayoutDashboard, LogOut, Calendar, Settings } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { LangToggle } from "@/components/lang-toggle";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) throw redirect({ to: "/login" });
    return { user: data.user };
  },
  component: AuthedShell,
});

function AuthedShell() {
  const { user } = Route.useRouteContext();
  const router = useRouter();
  const { T } = useLang();

  const signOut = async () => {
    await supabase.auth.signOut();
    router.navigate({ to: "/login" });
  };

  return (
    <div className="flex min-h-screen" style={{ background: "#F8FAFF" }}>
      <aside
        className="w-[240px] shrink-0 flex flex-col"
        style={{ background: "#1B2B5E", color: "white" }}
      >
        <div className="px-5 py-5 flex items-center gap-2.5">
          <FileText className="h-5 w-5" strokeWidth={2.25} />
          <span style={{ fontWeight: 600, fontSize: 16 }}>{T.appName}</span>
        </div>
        <nav className="flex-1 px-3 space-y-1">
          <SideLink to="/dashboard" label={T.dashboard} icon={<LayoutDashboard className="h-[18px] w-[18px]" />} />
          <SideLink to="/dashboard" label={T.projects} icon={<FileText className="h-[18px] w-[18px]" />} />
          <SideLink to="/deadlines" label={T.deadlines} icon={<Calendar className="h-[18px] w-[18px]" />} />
          <SideLink to="/settings" label={T.settings} icon={<Settings className="h-[18px] w-[18px]" />} />
        </nav>
        <div className="px-3 py-4 border-t" style={{ borderColor: "rgba(255,255,255,0.1)" }}>
          <div className="truncate mb-2" style={{ fontSize: 12, color: "rgba(255,255,255,0.5)" }}>
            {user.email}
          </div>
          <button
            onClick={signOut}
            className="flex items-center gap-2 px-3 py-1.5 rounded-md text-sm w-full transition-colors"
            style={{ background: "rgba(255,255,255,0.1)", color: "white" }}
          >
            <LogOut className="h-4 w-4" /> {T.logout}
          </button>
        </div>
      </aside>
      <main className="flex-1 flex flex-col">
        <header className="h-14 px-8 flex items-center justify-end border-b bg-white" style={{ borderColor: "#E2E8F0" }}>
          <LangToggle />
        </header>
        <div className="flex-1 p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

function SideLink({ to, label, icon }: { to: string; label: string; icon: React.ReactNode }) {
  const base = "flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors";
  return (
    <Link
      to={to as any}
      className={base}
      style={{ color: "rgba(255,255,255,0.7)", fontWeight: 500 }}
      activeProps={{
        className: base,
        style: { color: "white", background: "rgba(255,255,255,0.1)", fontWeight: 500 },
      }}
    >
      {icon}
      <span>{label}</span>
    </Link>
  );
}
