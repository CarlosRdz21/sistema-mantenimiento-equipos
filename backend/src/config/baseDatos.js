import 'dotenv/config';
import mysql from 'mysql2/promise';

// Pool reutilizable para toda la API.
export const pool = mysql.createPool({
  host: process.env.BD_HOST || 'localhost',
  port: Number(process.env.BD_PUERTO || 3306),
  user: process.env.BD_USUARIO || 'root',
  password: process.env.BD_CONTRASENA || '',
  database: process.env.BD_NOMBRE || 'sistema_mantenimiento',
  waitForConnections: true,
  connectionLimit: 10,
  namedPlaceholders: true
});
