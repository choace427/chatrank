"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.secretsSchema = void 0;
const zod_1 = __importDefault(require("zod"));
const secretsSchemaKey = zod_1.default.object({
    prod: zod_1.default.string().optional(),
    dev: zod_1.default.string(),
});
exports.secretsSchema = zod_1.default.object({
    OPENAI_API_KEY: secretsSchemaKey,
    GOOGLE_GEMINI_API_KEY: secretsSchemaKey,
    GOOGLE_OAUTH_CLIENT_SECRET: secretsSchemaKey,
    GOOGLE_OAUTH_CLIENT_ID: secretsSchemaKey,
    COOKIE_SIGNING_SECRET: secretsSchemaKey,
    PG_CONNECTION_STRING: secretsSchemaKey,
    PG_READ_CONNECTION_STRING: secretsSchemaKey,
    AGENT_OS_URL: secretsSchemaKey,
    SERPWOW_API_KEY: secretsSchemaKey,
    MOZ_API_KEY: secretsSchemaKey,
    TAVILY_API_KEY: secretsSchemaKey,
});
