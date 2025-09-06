import * as z from 'zod';

const createEnv = () => {
  const isServer = typeof window === 'undefined';
  
  // Base schema for client-side variables (always available)
  const baseSchema = {
    TOKEN_SERVER_URL: z.string().default('http://localhost:3000'),
    LIVEKIT_URL: z.string(),
  };
  
  // Server-only schema (only when running on server)
  const serverSchema = isServer ? {
    LIVEKIT_API_KEY: z.string(),
    LIVEKIT_API_SECRET: z.string(),
  } : {};
  
  // Combine schemas based on environment
  const EnvSchema = z.object({
    ...baseSchema,
    ...serverSchema,
  });

  // Base environment variables (always available)
  const baseEnvVars = {
    TOKEN_SERVER_URL: process.env.NEXT_PUBLIC_TOKEN_SERVER_URL,
    LIVEKIT_URL: process.env.NEXT_PUBLIC_LIVEKIT_URL,
  };
  
  // Server-only environment variables
  const serverEnvVars = isServer ? {
    LIVEKIT_API_KEY: process.env.LIVEKIT_API_KEY,
    LIVEKIT_API_SECRET: process.env.LIVEKIT_API_SECRET,
  } : {};
  
  // Combine environment variables based on environment
  const envVars = {
    ...baseEnvVars,
    ...serverEnvVars,
  };

  const parsedEnv = EnvSchema.safeParse(envVars);

  if (!parsedEnv.success) {
    throw new Error(`Invalid env provided.
  The following variables are missing or invalid:
  ${Object.entries(parsedEnv.error.flatten().fieldErrors)
    .map(([k, v]) => `- ${k}: ${v}`)
    .join('\n')}`);
  }

  return parsedEnv.data ?? {};
};

export const envVars = createEnv();
