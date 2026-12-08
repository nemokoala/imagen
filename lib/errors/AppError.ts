// 마지막 인자 options는 표준 Error의 ErrorOptions다. 실제 오류를 잡아 다시 던질 때 { cause: error }로
// 원래 오류를 담으면 Sentry(linkedErrorsIntegration)가 원래 오류의 종류·메시지·스택까지 같이 보여 준다.
// cause는 super()가 채우므로 필드로 다시 선언하지 않는다. 선언하면 변환기에 따라 undefined로 덮인다.
export class AppError extends Error {
  constructor(
    public message: string,
    public statusCode: number = 400,
    public code?: string,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = "AppError";
  }
}

export class ApiError extends AppError {
  constructor(
    message: string,
    statusCode: number = 400,
    code?: string,
    options?: ErrorOptions,
  ) {
    super(message, statusCode, code, options);
    this.name = "ApiError";
  }
}

export class DatabaseError extends AppError {
  constructor(message: string, code?: string, options?: ErrorOptions) {
    super(message, 500, code, options);
    this.name = "DatabaseError";
  }
}

export class ValidationError extends AppError {
  constructor(message: string, options?: ErrorOptions) {
    super(message, 400, undefined, options);
    this.name = "ValidationError";
  }
}
