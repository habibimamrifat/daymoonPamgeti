import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    // let errorData: any = null;

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const message =
      exception instanceof HttpException
        ? exception.getResponse()
        : 'Internal server error';

    // if (exception instanceof HttpException) {
    //   status = exception.getStatus();
    //   const res = exception.getResponse();

    //   if (typeof res === 'string') {
    //     message = res;
    //   } else if (typeof res === 'object' && res !== null) {
    //     errorData = res;
    //     message = (res as any).message || message;
    //   }
    // }

    response.status(status).json({
      success: false,
      statusCode: status,
      error: message,
      path: request.url,
      // timestamp: new Date().toISOString(),
      // errorDetails: { path: request.url, errorData },
    });
  }
}
