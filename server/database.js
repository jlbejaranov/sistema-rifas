const mysql = require('mysql2/promise'); // Usamos la versión promise-based

const dbConfig = {
  host: 'localhost',
  user: 'root',     // Reemplaza con tus credenciales
  password: '', // Reemplaza con tus credenciales
  database: 'bd_rifas', // Reemplaza con el nombre de tu base de datos
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

// Crear un pool de conexiones
const pool = mysql.createPool(dbConfig);

// Función para verificar la conexión y la estructura de la tabla
async function verifyDatabase() {
  let connection;
  try {
    connection = await pool.getConnection();
    
    // Verificar si la tabla 'numbers' existe y tiene las columnas necesarias
    const [rows] = await connection.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_schema = ? AND table_name = 'raffle_numbers'
    `, [dbConfig.database]);
    
    const columns = rows.map(row => row.column_name);
    const requiredColumns = ['numero', 'estado', 'nombre_participante'];
    
    // Verificar que todas las columnas requeridas existan
    const missingColumns = requiredColumns.filter(col => !columns.includes(col));
    if (missingColumns.length > 0) {
      throw new Error(`Faltan columnas en la tabla: ${missingColumns.join(', ')}`);
    }
    
    console.log('Conexión a la base de datos verificada correctamente');
  } catch (error) {
    console.error('Error al verificar la base de datos:', error.message);
    throw error;
  } finally {
    if (connection) connection.release();
  }
}

// Exportar las funciones necesarias
module.exports = {
  connect: async () => {
    try {
      await verifyDatabase();
      console.log('Conectado a MySQL correctamente');
    } catch (error) {
      console.error('Error al conectar con la base de datos:', error);
      process.exit(1);
    }
  },
  
  // Para usar en operaciones con promesas
  query: async (sql, params) => {
    let connection;
    try {
      connection = await pool.getConnection();
      const [rows] = await connection.query(sql, params);
      return rows;
    } catch (error) {
      console.error('Error en la consulta:', error);
      throw error;
    } finally {
      if (connection) connection.release();
    }
  },
  
  // Para compatibilidad con el código existente que usa callbacks
  queryWithCallback: (sql, params, callback) => {
    pool.query(sql, params)
      .then(([rows]) => callback(null, rows))
      .catch(error => callback(error, null));
  },
  
  // Para usar con await directamente
  pool: pool
};