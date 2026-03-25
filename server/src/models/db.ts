import mysql from 'mysql2/promise';

/**
 * MySQL 数据库连接池
 * 用于管理数据库连接并执行查询
 */

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'apex_user',
  password: process.env.DB_PASSWORD || 'apex_password_change_me',
  database: process.env.DB_NAME || 'apex_exchange_dev',
  port: parseInt(process.env.DB_PORT || '3306', 10),
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

/**
 * 执行 SQL 查询
 * @param query SQL 查询语句
 * @param values 参数值
 * @returns 查询结果
 */
export async function executeQuery<T = any>(query: string, values: any[] = []): Promise<T[]> {
  try {
    const connection = await pool.getConnection();
    try {
      const [rows] = await connection.query(query, values);
      return rows as T[];
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Database query error:', error);
    throw error;
  }
}

/**
 * 执行插入操作
 * @param query SQL 插入语句
 * @param values 参数值
 * @returns 插入结果
 */
export async function executeInsert(query: string, values: any[] = []): Promise<any> {
  try {
    const connection = await pool.getConnection();
    try {
      const [result] = await connection.query(query, values);
      return result;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Database insert error:', error);
    throw error;
  }
}

/**
 * 根据用户名或邮箱查找用户
 */
export async function findUserByEmailOrUsername(identifier: string) {
  const query = `
    SELECT id, username, email, phone, password, status, kyc, 
           balance, created_at as createdAt, last_login as lastLogin 
    FROM users 
    WHERE email = ? OR username = ?
    LIMIT 1
  `;
  const results = await executeQuery<any>(query, [identifier, identifier]);
  return results[0] || null;
}

/**
 * 根据 ID 查找用户
 */
export async function findUserById(userId: string) {
  const query = `
    SELECT id, username, email, phone, status, kyc, 
           balance, created_at as createdAt, last_login as lastLogin 
    FROM users 
    WHERE id = ?
    LIMIT 1
  `;
  const results = await executeQuery<any>(query, [userId]);
  return results[0] || null;
}

/**
 * 创建新用户
 */
export async function createUser(userData: {
  id: string;
  username: string;
  email: string;
  phone: string;
  password: string;
}) {
  const query = `
    INSERT INTO users (id, username, email, phone, password, status, kyc, balance, created_at, last_login)
    VALUES (?, ?, ?, ?, ?, 'active', 'none', 0, NOW(), NOW())
  `;
  return executeInsert(query, [
    userData.id,
    userData.username,
    userData.email,
    userData.phone,
    userData.password,
  ]);
}

/**
 * 更新用户最后登录时间
 */
export async function updateLastLogin(userId: string) {
  const query = `
    UPDATE users 
    SET last_login = NOW() 
    WHERE id = ?
  `;
  return executeInsert(query, [userId]);
}

/**
 * 检查用户是否存在
 */
export async function userExists(email: string, username: string): Promise<boolean> {
  const query = `
    SELECT id FROM users 
    WHERE email = ? OR username = ?
    LIMIT 1
  `;
  const results = await executeQuery<{ id: string }>(query, [email, username]);
  return results.length > 0;
}

/**
 * 关闭连接池
 */
export async function closePool() {
  await pool.end();
}

export default pool;
