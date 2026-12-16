export interface SelectOption<T extends string = string> {
  value: T;
  label: string;
}

export interface AsyncState<T> {
  data: T;
  isLoading: boolean;
  error: string | null;
}

export interface ServiceResult<T> {
  data: T | null;
  error: string | null;
}
