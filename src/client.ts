import axios, { AxiosHeaders, type AxiosInstance } from "axios";
import {
  type ApiClientConfig,
  type RequestOptions,
  type ValidatedResponse,
  ApiError,
} from "./types";
import { Validator } from "./utils/validator";

export class ApiClient {
  private axiosInstance: AxiosInstance;
  private retries: number;
  constructor(private readonly config: ApiClientConfig) {
    this.retries = config.retries ?? 3;

    this.axiosInstance = axios.create({
      ...config,
      headers: {
        "Content-Type": "application/json",
        ...config.headers,
      },
    });

    this.setupInterceptors();
  }
  private logger = (message: string) => {
    if (this.config.autoLogging) {
      console.log(message);
    }
  };
  /**
   * 공통 요청 처리
   */
  public async request<TRequest, TResponse>({
    requestConfig,
    responseConfig,
  }: RequestOptions<TRequest, TResponse>): Promise<
    ValidatedResponse<TResponse>
  > {
    const { bodySchema, body, params, searchParams } = requestConfig;

    try {
      let validatedRequest: TRequest;
      if (bodySchema) {
        validatedRequest = body;
      } else if (bodySchema) {
        validatedRequest = Validator.validate(body, bodySchema);
      } else {
        validatedRequest = body;
      }

      let headers = {};

      if (requestConfig.endpoint.auth && this.config.getAccessToken) {
        const accessToken = this.config.getAccessToken?.();
        if (accessToken) {
          headers = {
            ...this.axiosInstance.defaults.headers,
            Authorization: `Bearer ${accessToken}`,
          };
        }
      }

      const response = await this.axiosInstance.request({
        method: requestConfig.endpoint.method,
        url: this.generatePath(requestConfig.endpoint.url, params),
        data: body,
        params: searchParams,
        paramsSerializer: (params) => new URLSearchParams(params).toString(),
      });

      let validatedResponse: TResponse;

      if (responseConfig.schema) {
        validatedResponse = response.data;
      } else if (responseConfig.schema) {
        validatedResponse = Validator.validate(
          response.data,
          responseConfig.schema,
        );
      } else {
        validatedResponse = response.data;
      }

      return {
        data: validatedResponse,
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
      };
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * 인터셉터 설정
   */
  private setupInterceptors() {
    // 요청 인터셉터
    this.axiosInstance.interceptors.request.use(
      (config) => {
        this.config.hooks?.onRequest?.(config);
        this.logger(`🚀 ${config.method?.toUpperCase()} ${config.url}`);
        return config;
      },
      (error) => Promise.reject(error),
    );

    // 응답 인터셉터 (재시도 로직 포함)
    this.axiosInstance.interceptors.response.use(
      (response) => {
        this.config.hooks?.onResponse?.(response);
        return response;
      },
      async (error) => {
        this.config.hooks?.onError?.(error);
        const config = error.config;

        if (!config._retryCount) {
          config._retryCount = 0;
        }

        if (config._retryCount < this.retries && this.shouldRetry(error)) {
          config._retryCount++;
          this.logger(
            `🔄 Retry ${config._retryCount}/${this.retries} for ${config.url}`,
          );
          return this.axiosInstance(config);
        }

        return Promise.reject(error);
      },
    );
  }

  /**
   * 재시도 여부 판단
   */
  private shouldRetry(error: any): boolean {
    return !error.response || error.response.status >= 500;
  }

  /**
   * 에러 처리
   */
  private handleError(error: any): ApiError {
    if (error instanceof ApiError) {
      return error;
    }

    if (error.response) {
      return new ApiError(
        `API Error: ${error.response.status} ${error.response.statusText}`,
        error.response.status,
        error.response,
      );
    }

    return new ApiError(error.message || "Unknown API error");
  }

  private generatePath = (
    pattern: string,
    params?: Record<string, string | number>,
  ): string => {
    if (!params || Object.keys(params).length === 0) return pattern;
    return pattern.replace(/:([a-zA-Z0-9_]+)/g, (_, key) => {
      const value = params[key];
      if (value === null || value === undefined)
        throw new Error(`Missing param: ${key}`);
      return encodeURIComponent(String(value));
    });
  };
}
