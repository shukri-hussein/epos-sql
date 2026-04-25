import mysql from 'mysql2/promise';
import env from './env.js';

const pool = mysql.createPool({
  host: env.db.host,
  port: env.db.port,
  user: env.db.user,
  password: env.db.password,
  database: env.db.name,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
});

export const testDatabaseConnection = async () => {
  let connection;

  try {
    connection = await pool.getConnection();
    await connection.query('SELECT 1');

    return {
      success: true,
      message: 'Database connection established successfully.',
    };
  } catch (error) {
    return {
      success: false,
      message: 'Unable to connect to the database.',
      error,
    };
  } finally {
    connection?.release();
  }
};

export const closeDatabasePool = async () => {
  try {
    await pool.end();
  } catch (error) {
    console.error('Error while closing the database pool:', error.message);
  }
};

export default pool;
