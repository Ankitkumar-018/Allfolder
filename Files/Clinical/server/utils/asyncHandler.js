/**
 * Wraps an async route/controller so rejected promises reach the
 * centralized errorHandler instead of crashing the process.
 */
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
