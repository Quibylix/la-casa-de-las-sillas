import { NextRequest, NextResponse } from "next/server";

export type ValidResponse = Record<string, unknown> | Array<unknown> | null;

export interface RouteConfig<T extends ValidResponse, U = unknown> {
  returnType: T;
  context?: U;
}

export type ApiResponse<T extends ValidResponse> =
  | { data: T; error?: never }
  | { error: string; data?: never };

export type RouteCallback<C extends RouteConfig<ValidResponse, unknown>> = (
  req: NextRequest,
  context: C extends RouteConfig<ValidResponse, infer U> ? U : never,
) => Promise<RouteResponse<C>>;

export type RouteResponse<C extends RouteConfig<ValidResponse, unknown>> =
  ReturnType<
    typeof typedJsonResponse<
      C extends RouteConfig<infer T, unknown> ? T : never
    >
  >;

export function typedJsonResponse<T extends ValidResponse>(
  data: T | { error: string },
  statusCode?: number,
) {
  return { data, statusCode };
}

export function createTypedJsonRoute<
  C extends RouteConfig<ValidResponse, unknown>,
>(cb: RouteCallback<C>) {
  return async (
    req: NextRequest,
    context: C extends RouteConfig<ValidResponse, infer U> ? U : never,
  ) => {
    const result = await cb(req, context);

    if (
      result.data &&
      typeof result.data === "object" &&
      "error" in (result.data as object)
    ) {
      return NextResponse.json(
        { error: (result.data as { error: string }).error },
        { status: result.statusCode ?? 500 },
      );
    }

    return NextResponse.json(
      { data: result.data },
      { status: result.statusCode ?? 200 },
    );
  };
}

/**
 * NEW STANDARD: Creates a Next.js API Route Handler that does NOT wrap the response.
 * Use this with the new Client Bridge architecture where the service already returns { data } | { error }.
 */
export function createStandardRoute<
  C extends RouteConfig<ValidResponse, unknown>,
>(cb: RouteCallback<C>) {
  return async (
    req: NextRequest,
    context: C extends RouteConfig<ValidResponse, infer U> ? U : never,
  ) => {
    const result = await cb(req, context);
    return NextResponse.json(result.data, {
      status: result.statusCode ?? 200,
    });
  };
}
