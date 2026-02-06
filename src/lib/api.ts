import { NextRequest, NextResponse } from "next/server";

export type ValidResponse = Record<string, unknown> | Array<unknown> | null;

export interface RouteConfig<T extends ValidResponse, U = unknown> {
  returnType: T;
  context?: U;
}

export type ApiResponse<T> = { data: T } | { error: string };

export type RouteCallback<C extends RouteConfig<ValidResponse, unknown>> = (
  req: NextRequest,
  context: C extends RouteConfig<ValidResponse, infer U> ? U : never,
) => Promise<RouteResponse<C>>;

export type RouteResponse<C extends RouteConfig<ValidResponse, unknown>> = {
  data: C extends RouteConfig<infer T, unknown> ? T : never;
  statusCode?: number;
};

export function typedJsonResponse<T extends ValidResponse>(
  data: T,
  statusCode?: number,
): { data: T; statusCode?: number } {
  return { data, statusCode };
}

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
