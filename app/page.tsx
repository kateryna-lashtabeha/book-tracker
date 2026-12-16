import Link from "next/link";
import { Suspense } from "react";
import { auth, signIn, signOut } from "@/auth";
import { connection } from "next/server";

async function HomeContent() {
  await connection();
  const session = await auth();

  return (
    <main
      style={{
        fontFamily: "system-ui, sans-serif",
        maxWidth: 640,
        margin: "2rem auto",
        padding: "0 1rem",
      }}
    >
      <h1>My Book Tracker</h1>
      <p>A small reading tracker: my library, my reading statuses, my stats.</p>

      {session?.user ? (
        <>
          <p>Signed in as {session.user.name ?? session.user.email}</p>

          <form
            action={async () => {
              "use server";
              await signOut();
            }}
          >
            <button type="submit">Sign out</button>
          </form>

          <p>
            <Link href="/library">Go to My Library</Link>
          </p>
        </>
      ) : (
        <form
          action={async () => {
            "use server";
            await signIn("github");
          }}
        >
          <button type="submit">Sign in with GitHub</button>
        </form>
      )}
    </main>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <HomeContent />
    </Suspense>
  );
}
