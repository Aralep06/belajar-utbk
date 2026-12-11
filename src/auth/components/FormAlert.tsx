export function FormAlert({ message }: { message: string | null }) {
  return (
    <div role="alert" aria-live="assertive" className={message ? "rounded-lg bg-bad-soft p-3 font-semibold text-bad" : "sr-only"}>
      {message}
    </div>
  );
}
