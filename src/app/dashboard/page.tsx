import { requireUser } from "@/lib/auth";
import { LogoutButton } from "@/components/logout-button";

export default async function DashboardPage() {
  const user = await requireUser();
  return (
    <main className="dashboard-shell">
      <header className="topbar">
        <div><strong>AJL</strong><span> African Jollof Logistics</span></div>
        <LogoutButton />
      </header>
      <section className="welcome">
        <p className="eyebrow">STAFF WORKSPACE</p>
        <h1>Good day, {user.name}</h1>
        <p className="muted">You are signed in as {user.role.replaceAll("_", " ")}.</p>
      </section>
      <section className="module-grid">
        <article><span>01</span><h2>Fleet management</h2><p>Vehicle records and availability will appear here.</p></article>
        <article><span>02</span><h2>Drivers & staff</h2><p>Manage driver profiles and staff assignments.</p></article>
        <article><span>03</span><h2>Trips & deliveries</h2><p>Plan, assign and monitor logistics operations.</p></article>
        <article><span>04</span><h2>Maintenance</h2><p>Track servicing, repairs and vehicle inspections.</p></article>
        <article><span>05</span><h2>Finance</h2><p>Manage fuel, expenses and operational reports.</p></article>
        <article><span>06</span><h2>Administration</h2><p>User access and audit history, restricted by role.</p></article>
      </section>
    </main>
  );
}
