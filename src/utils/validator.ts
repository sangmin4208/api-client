import { z } from "zod";
import { ApiError } from "../types";

export class Validator {
  /**
   * Zod 스키마로 응답 데이터 검증
   */
  static validate<T>(data: unknown, schema: z.ZodSchema<T>): T {
    try {
      return schema.parse(data);
    } catch (error) {
      if (error instanceof z.ZodError) {
        const errorMessage = this.formatZodError(error);
        throw new ApiError(`Validation failed: ${errorMessage}`);
      }
      throw new ApiError("Unknown validation error");
    }
  }

  /**
   * 안전한 검증 (에러 대신 결과 객체 반환)
   */
  static safeParse<T>(data: unknown, schema: z.ZodSchema<T>) {
    const result = schema.safeParse(data);
    return {
      success: result.success,
      data: result.success ? result.data : null,
      error: result.success ? null : this.formatZodError(result.error),
    };
  }

  /**
   * Zod 에러를 읽기 쉬운 형태로 포맷팅
   */
  private static formatZodError(error: z.ZodError): string {
    return error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join(", ");
  }
}
