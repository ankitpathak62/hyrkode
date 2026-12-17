import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';

@Catch()
export class GlobalHttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalHttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const requestId = (request.headers['x-request-id'] as string | undefined) ?? undefined;

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let code = 'INTERNAL_SERVER_ERROR';
    let message = 'An unexpected error occurred';
    let details: unknown;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const body = exception.getResponse();
      if (typeof body === 'string') {
        message = body;
      } else if (typeof body === 'object' && body !== null) {
        const record = body as Record<string, unknown>;
        message =
          typeof record.message === 'string'
            ? record.message
            : Array.isArray(record.message)
              ? 'Validation failed'
              : message;
        if (Array.isArray(record.message)) {
          details = record.message;
          code = 'VALIDATION_ERROR';
        } else if (typeof record.code === 'string') {
          code = record.code;
        } else {
          code = `HTTP_${status}`;
        }
      }
    } else if (exception instanceof Error) {
      this.logger.error(
        JSON.stringify({
          event: 'unhandled_exception',
          requestId,
          path: request.url,
          method: request.method,
          errorName: exception.name,
          errorMessage: exception.message,
        }),
      );
    }

    response.status(status).json({
      success: false,
      code,
      message,
      error: {
        code,
        message,
        requestId,
        ...(details !== undefined ? { details } : {}),
      },
    });
  }
}
