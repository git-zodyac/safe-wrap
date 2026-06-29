export interface iWrappedResult<T> {
  error: null;
  result: T;
}

export interface iWrappedError<Err extends Error = Error> {
  error: Err;
  result: null;
}

export type iWrapped<T, Err extends Error = Error> =
  | iWrappedResult<T>
  | iWrappedError<Err>;

export interface iWrappedSuccess {
  result: "success";
  error: null;
}

export interface iWrappedErrorStatus<Err extends Error = Error> {
  result: "error";
  error: Err;
}
export type iWrappedStatus<Err extends Error = Error> =
  | iWrappedSuccess
  | iWrappedErrorStatus<Err>;
