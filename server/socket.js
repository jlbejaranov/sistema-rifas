module.exports = function(io, db) {
  // Mantener un cache de los números seleccionados en memoria
  let selectedNumbersCache = {};

  // Función para actualizar la cache
  const updateCache = async () => {
    try {
      const results = await db.query('SELECT numero, nombre_participante FROM raffle_numbers WHERE estado = 0');
      selectedNumbersCache = {};
      results.forEach(item => {
        selectedNumbersCache[item.numero] = item.nombre_participante;
      });
    } catch (err) {
      console.error('Error al actualizar cache:', err);
    }
  };

  // Actualizar cache al iniciar
  updateCache();

  io.on('connection', async (socket) => {
    console.log('Nuevo cliente conectado');
    
    // Dentro de io.on('connection', ...)
try {
  const allNumbers = await db.query('SELECT * FROM raffle_numbers');
  const selectedNumbers = await db.query('SELECT numero, nombre_participante FROM raffle_numbers WHERE estado = 0');
  
  // Convertir a formato clave-valor para la cache
  const selectedNumbersObj = {};
  selectedNumbers.forEach(item => {
    selectedNumbersObj[item.numero] = item.nombre_participante;
  });
  
  // Enviar datos iniciales con estructura clara
  socket.emit('initialData', {
    allNumbers: allNumbers || [],
    selectedNumbers: selectedNumbersObj
  });
} catch (err) {
  console.error('Error al obtener datos iniciales:', err);
  socket.emit('error', 'Error al cargar los números');
}
    
    // Manejar la selección de un número
    socket.on('selectNumber', async (data) => {
      try {
        // Verificar si el número está disponible
        const rows = await db.query('SELECT * FROM raffle_numbers WHERE numero = ?', [data.number]);
        
        if (rows.length === 0 || rows[0].estado === 0) {
          socket.emit('error', 'El número ya está ocupado');
          return;
        }
        
        // Actualizar el número en la base de datos
        await db.query(
          'UPDATE raffle_numbers SET estado = 0, nombre_participante = ? WHERE numero = ?',
          [data.name, data.number]
        );
        
        // Actualizar la cache
        selectedNumbersCache[data.number] = data.name;
        
        // Notificar a TODOS los clientes sobre el cambio
        io.emit('numberSelected', {
          number: data.number,
          name: data.name,
          updateType: 'newSelection'
        });
        
      } catch (error) {
        console.error('Error en selectNumber:', error);
        socket.emit('error', 'Error al seleccionar el número');
      }
    });
    
    socket.on('disconnect', () => {
      console.log('Cliente desconectado');
    });
  });
};