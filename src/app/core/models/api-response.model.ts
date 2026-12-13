export type ApiResult = 'Failed' | 'Success' | 'Exist' | 'NoDataFound' | 'NotExsit' | 'Unauthorized';

/** Envelope returned by every backend endpoint (success and error). */
export interface ApiResponse<T> {
  result: ApiResult;
  code: number;
  data: T;
  dataCount?: number;
  totalCount?: number;
  messageEn?: string;
  messageAr?: string;
}

/** Unwrapped paged list result. */
export interface PagedResult<T> {
  items: T[];
  totalCount: number;
}
