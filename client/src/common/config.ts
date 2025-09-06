/* eslint-disable @typescript-eslint/no-explicit-any */
import { ZodDefault, ZodObject, ZodRawShape, ZodTypeAny, z } from 'zod';

// Function to convert camelCase to UPPER_CASE_WITH_UNDERSCORES
const toUpperCaseWithUnderscores = (str: string) => str.replace(/([A-Z])/g, '_$1').toUpperCase();

const getEnvVariable = (key: string, defaultValue?: string): string => {
  const value = import.meta.env['VITE_' + key];
  if (!value && defaultValue === undefined) {
    throw new Error(`Missing environment variable: VITE_${key}`);
  }
  return value ?? defaultValue!;
};

const envSchema = z.object({
  serverUrl: z.string(),
  auth: z.object({
    clientId: z.string(),
    tenantId: z.string(),
    redirectUri: z.string(),
    scopes: z.array(z.string()).default([]),
  }),
});

type EnvConfig = z.infer<typeof envSchema>;

const loadConfig = (schema: ZodObject<ZodRawShape>, prefix = ''): any => {
  const rawConfig: any = {};
  for (const key in schema.shape) {
    const formattedKey = toUpperCaseWithUnderscores(key);
    const fullKey = prefix ? `${prefix}_${formattedKey}` : formattedKey;
    let shape: ZodTypeAny = schema.shape[key];
    let defaultValue: any;

    if (shape instanceof ZodDefault) {
      defaultValue = shape._def.defaultValue();
      shape = shape._def.innerType;
    }

    if (shape instanceof ZodObject) {
      rawConfig[key] = loadConfig(shape, fullKey);
    } else {
      const variable = getEnvVariable(fullKey, defaultValue?.toString());

      if (shape instanceof z.ZodBoolean) {
        rawConfig[key] = variable === 'true';
      } else if (shape instanceof z.ZodNumber) {
        rawConfig[key] = parseInt(variable);
      } else if (shape instanceof z.ZodArray && shape._def.type instanceof z.ZodString) {
        rawConfig[key] = variable.split(',').map((item) => item.trim());
      } else {
        rawConfig[key] = variable;
      }
    }
  }
  return rawConfig;
};

export const config: EnvConfig = envSchema.parse(loadConfig(envSchema));
