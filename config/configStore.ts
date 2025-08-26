export const JWT_SECRET = process.env.JWT_SECRET || "SECRET";
export const DB_USER = process.env.DB_USER || "postgres";
export const DB_PASSWORD = process.env.DB_PASSWORD || "root";
export const DB_HOST = process.env.DB_HOST || "127.0.0.1";
export const DB_DATABASE = process.env.DB_DATABASE || "postgres";
export const DB_PORT = (process.env.DB_PORT as number | undefined) || 5432;
export const REDIS_URL = process.env.REDIS_URL || "redis://127.0.0.1:6379";
export const PORT = process.env.PORT || 3000;
export const MORGAN_FORMAT = process.env.MORGAN_FORMAT || "dev";
export const ORIGIN = process.env.ORIGIN || "http://localhost:5173";

