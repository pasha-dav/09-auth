import { isAxiosError } from 'axios';

interface ErrorResponse {
  error?: string;
  response?: { message?: string; error?: string };
}

export function getErrorMessage(error: unknown): string {
  if (isAxiosError<ErrorResponse>(error)) {
    const data = error.response?.data;
    return (
      data?.response?.message ??
      data?.response?.error ??
      data?.error ??
      error.message
    );
  }
  return 'Something went wrong. Try again.';
}
