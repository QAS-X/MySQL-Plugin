import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
dotenv.config();

// 连接池配置（增加超时和重试机制）
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  connectTimeout: 10000, // 10秒超时
  queueLimit: 0
});

// 带重试机制的查询
export async function query(sql: string, params: any[], retries = 2) {
  for (let i = 0; i <= retries; i++) {
    try {
      const [rows] = await pool.query(sql, params);
      return { data: rows, rowCount: (rows as any).length };
    } catch (err) {
      if (i === retries) throw err;
      await new Promise(res => setTimeout(res, 1000)); // 1秒后重试
    }
  }
}

// 事务支持
export async function transaction(operations: (conn: mysql.PoolConnection) => Promise<any>) {
  const conn = await pool.getConnection();
  await conn.beginTransaction();
  try {
    const result = await operations(conn);
    await conn.commit();
    return result;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}