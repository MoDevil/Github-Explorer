interface CompareFormProps {
  firstUsername: string;
  isLoading: boolean;
  onFirstUsernameChange: (value: string) => void;
  onSecondUsernameChange: (value: string) => void;
  onSubmit: () => void;
  secondUsername: string;
}

export function CompareForm({
  firstUsername,
  isLoading,
  onFirstUsernameChange,
  onSecondUsernameChange,
  onSubmit,
  secondUsername,
}: CompareFormProps) {
  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit();
  }

  return (
    <form className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]" onSubmit={handleSubmit}>
      <input
        aria-label="First username"
        className="rounded-lg border border-gray-800 bg-gray-900 px-4 py-3 text-white outline-none placeholder:text-gray-500 focus:border-gray-600"
        onChange={(event) => onFirstUsernameChange(event.target.value)}
        placeholder="first username"
        required
        value={firstUsername}
      />
      <input
        aria-label="Second username"
        className="rounded-lg border border-gray-800 bg-gray-900 px-4 py-3 text-white outline-none placeholder:text-gray-500 focus:border-gray-600"
        onChange={(event) => onSecondUsernameChange(event.target.value)}
        placeholder="second username"
        required
        value={secondUsername}
      />
      <button
        className="rounded-lg bg-white px-5 py-3 font-medium text-gray-950 transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-60"
        disabled={isLoading}
        type="submit"
      >
        {isLoading ? "comparing..." : "compare"}
      </button>
    </form>
  );
}
