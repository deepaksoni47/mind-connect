/**
 * Standardised API response helpers.
 */
export function successResponse<T>(data: T, message = "OK") {
  return { success: true, message, data } as const;
}

export function errorResponse(message: string, details?: unknown) {
  return { success: false, message, details } as const;
}

export function paginatedResponse<T>(
  data: T[],
  page: number,
  limit: number,
  total: number,
) {
  return {
    success: true,
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  } as const;
}
