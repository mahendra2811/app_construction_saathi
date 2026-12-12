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
    void operation()
      .then((result) => { if (result) setMessage(result); })
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Something went wrong. Try again."))
      .finally(() => { lock.current = false; setBusy(false); });
  }

  return { busy, error, message, run, resetFeedback: () => { setError(""); setMessage(""); } };
}
