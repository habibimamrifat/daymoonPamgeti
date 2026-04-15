import { ApiResponse } from 'src/common/interfaces/response.interface';

export function sendResponse<T>(
  data: T,
  message = 'Success',
  statusCode = 200,
  success = true,
): ApiResponse<T> {
  return {
    success,
    statusCode,
    message,
    data,
  };
}
