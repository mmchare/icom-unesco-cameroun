import {
  createFileRoute,
  Link,
  Outlet,
  redirect,
  useNavigate,
  useRouter,
} from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { adminCheck, adminLogout } from "@/lib/admin.functions";

export const Route = createFileRoute("/admin")({
  beforeLoad: async () => {
    const res = await adminCheck();
    if (!res.authenticated) {
      throw redirect({ to: "/admin-connexion" });
    }
  },
  head: () => ({
    meta: [
      { title: "Administration — ICOM UNESCO Cameroun" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: Layout,
});

function Layout() {
  const logout = useServerFn(adminLogout);
  const navigate = useNavigate();
  const router = useRouter();

  const onLogout = async () => {
    await logout();
    await router.invalidate();
    navigate({ to: "/admin-connexion" });
  };

  return (
    <div className="border-t-4 border-accent">
      <div className="container-museum py-6 flex items-center justify-between border-b border-border">
        <div>
          <p className="eyebrow text-accent">Back-office</p>
          <h1 className="text-2xl mt-1">
            <Link to="/admin">Administration</Link>
          </h1>
        </div>
        <button
          onClick={onLogout}
          className="px-4 py-2 border border-foreground uppercase tracking-wider text-xs hover:bg-foreground hover:text-background transition-colors"
        >
          Déconnexion
        </button>
      </div>
      <Outlet />
    </div>
  );
}