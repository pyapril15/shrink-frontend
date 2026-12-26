import type { ReactNode } from "react";
import type { AsyncState } from "@/schemas/state";
import { ErrorBanner } from "@/components/error-banner";

interface StateViewProps<TData> {
  state: AsyncState<TData>;
  loading: ReactNode;
  empty: ReactNode;
  onRetry?: () => void;
  children: (data: TData) => ReactNode;
}

export function StateView<TData>({
  state,
  loading,
  empty,
  onRetry,
  children,
}: StateViewProps<TData>) {
  if (state.status === "loading") {
    return <>{loading}</>;
  }
  if (state.status === "error") {
    return <ErrorBanner error={state.error} onRetry={onRetry} />;
  }
  if (state.status === "empty") {
    return <>{empty}</>;
  }
  return <>{children(state.data)}</>;
}
