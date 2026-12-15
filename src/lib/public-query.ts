const TRANSIENT_CONNECTION_CODES = new Set(["P1001", "P1008", "P1017"]);

function isTransientConnectionError(error: unknown) {
  if (!error || typeof error !== "object") {
    return false;
  }

  const candidate = error as {
    name?: string;
    code?: string;
    errorCode?: string;
    message?: string;
  };

  if (
    candidate.name === "PrismaClientInitializationError" ||
    (candidate.code && TRANSIENT_CONNECTION_CODES.has(candidate.code)) ||
    (candidate.errorCode && TRANSIENT_CONNECTION_CODES.has(candidate.errorCode))
  ) {
    return true;
  }

  const msg = candidate.message ?? "";
  return (
    msg.includes("Closed") ||
    msg.includes("Server has closed the connection") ||
    msg.includes("Can't reach database server")
  );
}

function isDatabaseUnavailable(error: unknown) {
  if (!error || typeof error !== "object") {
    return false;
  }

  const candidate = error as {
    code?: string;
    errorCode?: string;
  };

  return (
    isTransientConnectionError(error) ||
    candidate.code === "P2021" ||
    candidate.errorCode === "P2021"
  );
}

export async function readPublicQuery<T>(
  label: string,
  query: () => Promise<T>,
  fallback: T,
): Promise<T> {
  try {
    return await query();
  } catch (error) {
    if (isTransientConnectionError(error)) {
      await new Promise((resolve) => setTimeout(resolve, 200));
      try {
        return await query();
      } catch (retryError) {
        if (isDatabaseUnavailable(retryError)) {
          console.warn(`Public data unavailable after retry (${label})`);
          return fallback;
        }
        throw retryError;
      }
    }

    if (isDatabaseUnavailable(error)) {
      console.warn(`Public data unavailable (${label})`);
      return fallback;
    }

    throw error;
  }
}
