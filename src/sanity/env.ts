export const apiVersion: string = assertValue(
  process.env.NEXT_PUBLIC_SANITY_API_VERSION ||
    process.env.SANITY_STUDIO_API_VERSION,
  "Missing environment variable: NEXT_PUBLIC_SANITY_API_VERSION",
);

export const dataset = assertValue(
  process.env.NEXT_PUBLIC_SANITY_DATASET || process.env.SANITY_STUDIO_DATASET,
  "Missing environment variable: NEXT_PUBLIC_SANITY_DATASET",
);

export const projectId = assertValue(
  process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ||
    process.env.SANITY_STUDIO_PROJECT_ID,
  "Missing environment variable: NEXT_PUBLIC_SANITY_PROJECT_ID",
);

export const token = assertValue(
  process.env.NEXT_PUBLIC_SANITY_API_TOKEN ||
    process.env.SANITY_STUDIO_API_TOKEN,
  "Missing environment variable: NEXT_PUBLIC_SANITY_API_TOKEN",
);

export const useCdn = false;

export const vimeoAccessToken = assertValue(
  process.env.NEXT_PUBLIC_VIMEO_ACCESS_TOKEN,
  "Missing environmental variable: NEXT_PUBLIC_VIMEO_ACCESS_TOKEN",
);

/**
 * @returns 0 if the environmental variable is undefined, and undefined if the value is not a number between 0 and 30
 */
function parseWebhookPropagationDelay(): number {
  const delayStr =
    process.env.NEXT_PUBLIC_GREENHOUSE_API_WEBHOOK_PROPAGATION_DELAY_SECONDS;

  // If undefined, return default value of 0
  if (delayStr === undefined) {
    return 0;
  }

  // Parse the string to a number
  const delay = Number(delayStr);

  // Check if it's a valid number and within range
  if (Number.isNaN(delay) || delay < 0 || delay > 30) {
    throw new Error(
      `NEXT_PUBLIC_GREENHOUSE_API_WEBHOOK_PROPAGATION_DELAY_SECONDS must be a number between 0 and 30, or be undefined`,
    );
  }

  return delay;
}

let propagationDelay: number | undefined;
try {
  propagationDelay = parseWebhookPropagationDelay();
} catch {
  propagationDelay = undefined;
}

/**
 * @returns 0 if the environmental variable is undefined, and undefined if the value is not a number between 0 and 30
 */
export const greenhouseApiWebhookPropagationDelay = assertValue(
  propagationDelay,
  "Missing environmental variable: NEXT_PUBLIC_GREENHOUSE_API_WEBHOOK_PROPAGATION_DELAY_SECONDS",
);

export const greenhouseApiWebhookSecretKey = assertValue(
  process.env.NEXT_PUBLIC_GREENHOUSE_API_WEBHOOK_SECRET_KEY,
  "Missing environmental variable: NEXT_PUBLIC_GREENHOUSE_API_WEBHOOK_SECRET_KEY",
);

export const aiMlBaseUrl = assertValue(
  process.env.NEXT_PUBLIC_AI_ML_BASE_URL,
  "Missing environmental variable: NEXT_PUBLIC_AI_ML_BASE_URL",
);

export const aiXApiKey = assertValue(
  process.env.NEXT_PUBLIC_X_API_KEY,
  "Missing environmental variable: NEXT_PUBLIC_X_API_KEY",
);

export const publicUrl = assertValue(
  process.env.NEXT_PUBLIC_URL,
  "Missing environmental variable: NEXT_PUBLIC_URL",
);

function assertValue<T>(v: T | undefined, errorMessage: string): T {
  if (v === undefined) {
    throw new Error(errorMessage);
  }

  return v;
}
