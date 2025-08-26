import { Client } from 'pg'
import { DB_USER, DB_PASSWORD, DB_HOST, DB_PORT, DB_DATABASE } from './configStore.ts';
const database = DB_DATABASE;
const user = DB_USER;
const password = DB_PASSWORD;
const host = DB_HOST;
const port = DB_PORT;

const client = new Client({
  database,
  user,
  password,
  host,
  port,
  ssl: true
});
await client.connect();
console.log("DATABASE CONNECTED");

export default client;
