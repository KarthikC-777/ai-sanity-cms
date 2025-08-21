// src/utils/errorHandler.ts

import { NextResponse } from "next/server";

export const handleError = (error: unknown) => {
  const message =
    error instanceof Error ? error.message : "Internal Server Error";
  // const status =
  //   (error as unknown as { status: number }).status === 400 ? 400 : 500;
  const status =
    (error as unknown as { status: number }).status === 400
      ? 400
      : (error as unknown as { status: number }).status === 404
        ? 404
        : 500;

  return NextResponse.json({ statusCode: status, message }, { status });
};

export const throwValidationError = (message: string): never => {
  const error = new Error(message);
  (error as unknown as { status: number }).status = 400;
  throw error;
};

export const throwNotFoundError = (message: string): never => {
  const error = new Error(message);
  (error as unknown as { status: number }).status = 404;
  throw error;
};
