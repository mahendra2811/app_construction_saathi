import { useRef, useState } from "react";

export function useAction() {
  const lock = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  function run(operation: () => Promise<string | void>) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    setMessage("");
    void Promise.resolve()
      .then(operation)
      .then((result) => {
        if (result) setMessage(result);
      })
      .catch((reason: unknown) =>
        setError(
          reason instanceof Error &&
            !/network request failed|failed to fetch|fetch failed/i.test(reason.message)
            ? reason.message
            : "Could not complete this action. Check your connection and try again.",
        ),
      )
      .finally(() => {
        lock.current = false;
        setBusy(false);
      });
  }

  return {
    busy,
    error,
    message,
    run,
    resetFeedback: () => {
      setError("");
      setMessage("");
    },
  };
}
