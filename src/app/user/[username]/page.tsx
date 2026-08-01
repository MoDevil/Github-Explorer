import Link from "next/link";
import { AISummary } from "@/components/profile/AISummary";
import { NoteEditor } from "@/components/notes/NoteEditor";
import { UserProfile } from "@/components/profile/UserProfile";
import { RepoList } from "@/components/repos/RepoList";
import { getUser, getUserRepos } from "@/lib/github/client";

interface UserProfilePageProps {
  params: {
    username: string;
  };
}

function ProfileError({ message }: { message: string }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-950 px-6 text-white">
      <section className="w-full max-w-md rounded-lg border border-gray-800 bg-gray-900 p-6 text-center">
        <h1 className="text-xl font-semibold">Unable to load this profile</h1>
        <p className="mt-3 text-gray-400">{message}</p>
        <Link
          className="mt-6 inline-block rounded-lg bg-white px-4 py-2 font-medium text-gray-950 transition hover:bg-gray-200"
          href="/"
        >
          back to search
        </Link>
      </section>
    </main>
  );
}

export default async function UserProfilePage({ params }: UserProfilePageProps) {
  try {
    const [user, repos] = await Promise.all([
      getUser(params.username),
      getUserRepos(params.username),
    ]);

    return (
      <main className="min-h-screen bg-gray-950 px-6 py-10 text-white sm:px-10">
        <div className="mx-auto max-w-4xl">
          <Link className="text-sm text-gray-400 transition hover:text-white" href="/">
            ← search another user
          </Link>
          <div className="mt-8">
            <UserProfile user={user} />
          </div>
          <AISummary repos={repos} user={user} />
          <div className="mt-8">
            <h2 className="mb-4 text-xl font-semibold">repositories</h2>
            <RepoList owner={user.login} repos={repos} />
          </div>
          <div className="mt-8">
            <h2 className="mb-4 text-xl font-semibold">profile notes</h2>
            <NoteEditor
              noteKey={`user_${user.login}`}
              label={`notes for ${user.login}`}
            />
          </div>
        </div>
      </main>
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Please try again.";

    if (message === "user not found") {
      return <ProfileError message="We couldn't find that GitHub user. Check the username and try again." />;
    }

    if (message === "github rate limit hit, try again in a minute") {
      return <ProfileError message="GitHub rate limit hit. Try again in a minute." />;
    }

    return <ProfileError message="Something went wrong while loading this profile. Please try again." />;
  }
}
