import 'dotenv/config';
import { z } from 'zod';

const EnvBooleanSchema = z.preprocess((value) => {
  if (value === undefined || value === null || value === '') {
    return false;
  }
  if (typeof value === 'boolean') {
    return value;
  }
  if (typeof value === 'string') {
    return ['1', 'true', 'yes', 'on'].includes(value.trim().toLowerCase());
  }
  return false;
}, z.boolean());

const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(8787),
  MCP_TRANSPORT_HISTORY_QUEUE_CAPACITY: z.coerce.number().int().min(1).max(4096).default(256),
  MCP_HTTP_TRANSPORT_CAPACITY: z.coerce.number().int().min(1).max(100_000).default(10_000),
  MCP_AUTH_TOKEN: z.string().min(24, 'MCP_AUTH_TOKEN doit être long et aléatoire en production'),
  LOG_LEVEL: z.string().default('info'),
  S1_HOST: z.string().min(1),
  S1_PORT: z.coerce.number().int().positive().default(22),
  S1_USER: z.string().min(1).default('root'),
  S1_KEY_PATH: z.string().min(1),
  S2_HOST: z.string().min(1),
  S2_PORT: z.coerce.number().int().positive().default(22),
  S2_USER: z.string().min(1).default('root'),
  S2_KEY_PATH: z.string().min(1),
  // Optional independently approved host fingerprint for IAM-09 only.
  S2_HOST_KEY_SHA256: z.string().default(''),
  PROTECTED_MODE: z.string().default('read_only_first'),
  ENABLE_WRITE_TOOLS: EnvBooleanSchema.default(false),
  MCP_PLESK_PROVISIONING_ENABLED: EnvBooleanSchema.default(false),
  MCP_PLESK_ALLOWED_PARENTS: z.string().default(''),
  MCP_CUG_ADMISSION_ENABLED: EnvBooleanSchema.default(false),
  MCP_CUG_GRT_SUBMISSION_ENABLED: EnvBooleanSchema.default(false),
  MCP_CUG_WEBHOOK_ENABLED: EnvBooleanSchema.default(false),
  MCP_CUG_RECEIPT_CONSUMER_ENABLED: EnvBooleanSchema.default(false),
  MCP_CUG_WEBHOOK_PILOT_INSTALLATION_ID: z.string().default(''),
  MCP_GOUVERN_PILOT_ENABLED: EnvBooleanSchema.default(false),
  MCP_GRT_GITHUB_APP_ID: z.string().default(''),
  MCP_GRT_GITHUB_INSTALLATION_ID: z.string().default(''),
  MCP_GRT_GITHUB_APP_KEY_FILE: z.string().default(''),
  OPCVM_DB_NAME: z.string().min(1).default('fund_opcvm'),
  GITHUB_ORG: z.string().default(''),
  GITHUB_TOKEN_FILE: z.string().default(''),
  GITHUB_API_BASE: z.string().url().default('https://api.github.com'),
  GITHUB_API_ALLOWED_HOSTS: z.string().default('api.github.com'),
  GITHUB_REQUEST_TIMEOUT_MS: z.coerce.number().int().min(100).max(120_000).default(15_000),
  MCP_GITHUB_BOOTSTRAPPED: EnvBooleanSchema.default(false),
  MCP_GOVERNED_SESSIONS_ENABLED: EnvBooleanSchema.default(true),
  MCP_OAUTH_REFRESH_IDLE_TTL_SECONDS: z.coerce.number().int().min(3_600).max(31_536_000).default(2_592_000),
  MCP_OAUTH_REFRESH_MAX_TTL_SECONDS: z.coerce.number().int().min(86_400).max(31_536_000).default(7_776_000),
  MCP_GOVERNED_SESSION_IDLE_TTL_SECONDS: z.coerce.number().int().min(300).max(604_800).default(86_400),
  MCP_GOVERNED_SESSION_RESUME_GRACE_SECONDS: z.coerce.number().int().min(3_600).max(2_592_000).default(604_800),
  MCP_GOVERNED_LOCK_DEFAULT_TTL_SECONDS: z.coerce.number().int().min(30).max(1_800).default(300),
  MCP_GOVERNED_LOCK_MAX_TTL_SECONDS: z.coerce.number().int().min(60).max(3_600).default(1_800),
  MCP_WRITE_GATE_MODE: z.enum(['off', 'shadow']).default('shadow'),
  MCP_OPERATIONAL_EVENT_MAX_BYTES: z.coerce.number().int().min(65_536).max(52_428_800).default(10_485_760),
  MCP_OPERATIONAL_EVENT_ARCHIVES: z.coerce.number().int().min(1).max(10).default(5)
}).superRefine((value, context) => {
  if (value.MCP_OAUTH_REFRESH_IDLE_TTL_SECONDS > value.MCP_OAUTH_REFRESH_MAX_TTL_SECONDS) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['MCP_OAUTH_REFRESH_IDLE_TTL_SECONDS'],
      message: 'Le TTL idle OAuth refresh ne peut pas dépasser le TTL maximal'
    });
  }
  if (value.MCP_GOVERNED_LOCK_DEFAULT_TTL_SECONDS > value.MCP_GOVERNED_LOCK_MAX_TTL_SECONDS) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['MCP_GOVERNED_LOCK_DEFAULT_TTL_SECONDS'],
      message: 'Le TTL lock par défaut ne peut pas dépasser le TTL lock maximal'
    });
  }
});

export const env = EnvSchema.parse(process.env);
