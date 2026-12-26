export type AsyncState<TData, TError = unknown> =
  | { status: "loading" }
  | { status: "empty" }
  | { status: "error"; error: TError }
  | { status: "success"; data: TData };
