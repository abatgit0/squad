import { notFound } from "next/navigation";
import { DROP } from "../../lib/config";
import styles from "./access.module.css";

export const metadata = { title: "SQUAD — Early access", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AccessPage({ searchParams }) {
  if (!process.env.DROP_PASSWORD) notFound();

  const params = await searchParams;
  const failed = params?.error === "1";

  return (
    <main className={styles.page}>
      <form className={styles.card} action="/api/access" method="post">
        <img src="/squad-mark.svg" alt="SQUAD" width="120" height="73" />
        <h1>Early access</h1>
        <p>Enter the code for Drop {DROP.id}.</p>
        <label htmlFor="password">Code</label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          autoFocus
          required
        />
        {failed && (
          <p className={styles.error} role="alert">
            That code did not work.
          </p>
        )}
        <button type="submit">Enter</button>
      </form>
    </main>
  );
}
