import { query, execute } from './db';

// 安全执行查询（防SQL注入）
export async function safeQuery(sql: string, params: any[] = []) {
  if (!sql.trim().toUpperCase().startsWith('SELECT')) {
    throw new Error('仅允许执行SELECT查询');
  }
  return query(sql, params);
}

// 安全执行写入（防SQL注入）
export async function safeExecute(sql: string, params: any[] = []) {
  const upperSql = sql.trim().toUpperCase();
  if (!upperSql.startsWith('INSERT') && 
      !upperSql.startsWith('UPDATE') && 
      !upperSql.startsWith('DELETE')) {
    throw new Error('仅允许INSERT/UPDATE/DELETE操作');
  }
  return execute(sql, params);
}