import type { z } from "zod";
import type {
  AxiosRequestConfig,
  AxiosResponse,
  CreateAxiosDefaults,
} from "axios";

// HTTP 메서드 타입
export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type ApiEndpoint = {
  url: string;
  method: HttpMethod;
  auth?: boolean;
};

// API 클라이언트 설정
export interface ApiClientConfig extends CreateAxiosDefaults {
  retries?: number;
  hooks?: {
    onRequest?: (config: AxiosRequestConfig) => void;
    onResponse?: (response: AxiosResponse) => void;
    onError?: (error: Error) => void;
  };
  getAccessToken?: () => string;
  autoLogging?: boolean;
}

// 요청 옵션
export interface RequestOptions<TBody = any, TResponse = any>
  extends Omit<AxiosRequestConfig, "url" | "method" | "data"> {
  requestConfig: {
    endpoint: ApiEndpoint;
    bodySchema?: z.ZodSchema<TBody>;
    body?: any;
    params?: Record<string, any>;
    searchParams?: Record<string, any>;
  };
  responseConfig: {
    schema?: z.ZodSchema<TResponse>;
    skipValidation?: boolean;
  };
}

// 응답 타입 (Zod 스키마 기반)
export type ValidatedResponse<T> = {
  data: T;
  status: number;
  statusText: string;
  headers: any;
};

// 에러 타입
export class ApiError extends Error {
  constructor(
    message: string,
    public status?: number,
    public response?: AxiosResponse,
  ) {
    super(message);
    this.name = "ApiError";
  }
}
