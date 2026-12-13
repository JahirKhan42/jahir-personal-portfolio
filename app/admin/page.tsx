import { draft } from "@/lib/content";
import { credentials } from "@/lib/supabase";
import { Studio } from "@/components/Studio";
import { Login } from "@/components/Login";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Portfolio Studio | Jahir Ali Khan",
  robots: { index: false, follow: false },
};
export default async function Admin() {
  if (!credentials()) return <Login ready={false} />;
  try {
    const data = await draft();
    return (
      <Studio
        initial={data.content}
        initialRevision={data.revision}
        email={data.email || ""}
      />
    );
  } catch (e) {
    if (e instanceof Error && ["UNAUTHORIZED", "FORBIDDEN"].includes(e.message))
      return <Login ready />;
    return (
      <main className="error-page">
        <h1>The studio needs attention.</h1>
        <p>
          The database connection or schema is not ready. Your live portfolio
          remains separate.
        </p>
        <a className="button quiet" href="/">
          Back to the portfolio
        </a>
      </main>
    );
  }
}
