"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export function useCopyToClipboard(resetDelayMs = 1600) {
  const [hasCopied, setHasCopied] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) {
        clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const copy = useCallback(
    async (value: string) => {
      let copiedOk = false;
      try {
        await navigator.clipboard.writeText(value);
        copiedOk = true;
      } catch {
        try {
          const fallbackInput = document.createElement("textarea");
          fallbackInput.value = value;
          fallbackInput.setAttribute("readonly", "");
          fallbackInput.style.position = "absolute";
          fallbackInput.style.left = "-9999px";
          document.body.appendChild(fallbackInput);
          fallbackInput.select();
          copiedOk = document.execCommand("copy");
          document.body.removeChild(fallbackInput);
        } catch {
          copiedOk = false;
        }
      }

      if (!copiedOk) {
        setStatusMessage("Copy failed. Select the text and copy manually.");
        return false;
      }

      setHasCopied(true);
      setStatusMessage("Copied to clipboard.");

      if (resetTimerRef.current) {
        clearTimeout(resetTimerRef.current);
      }
      resetTimerRef.current = setTimeout(() => {
        setHasCopied(false);
        setStatusMessage("");
      }, resetDelayMs);
      return true;
    },
    [resetDelayMs]
  );

  return { hasCopied, statusMessage, copy };
}
