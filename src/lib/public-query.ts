function isDatabaseUnavailable(error: unknown) {
  if (!error || typeof error !== "object") {
    return false;
  }

  const candidate = error as {
    name?: string;
    code?: string;
    errorCode?: string;
  };

  return (
    candidate.name === "PrismaClientInitializationError" ||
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
    if (isDatabaseUnavailable(error)) {
      console.error(`Public data unavailable (${label})`, error);
      return fallback;
    }

    throw error;
  }
}
