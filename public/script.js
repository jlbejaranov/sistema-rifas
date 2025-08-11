document.addEventListener('DOMContentLoaded', () => {
  // 1. Primero inicializamos Socket.io
  const socket = io(); // Esta línea debe ir al principio
  
  // 2. Elementos del DOM
  const numbersGrid = document.getElementById('numbers-grid');
  const modal = document.getElementById('number-modal');
  const closeBtn = document.querySelector('.close');
  const form = document.getElementById('number-form');
  const selectedNumberDisplay = document.getElementById('selected-number-display');
  
  let selectedNumber = null;
  
  // 3. Crear la cuadrícula de números
  function createNumberGrid() {
    numbersGrid.innerHTML = ''; // Limpiar primero
    
    for (let i = 0; i < 100; i++) {
      const number = i.toString().padStart(2, '0');
      const numberElement = document.createElement('div');
      numberElement.className = 'number available';
      numberElement.textContent = number;
      numberElement.dataset.number = number;
      
      numberElement.addEventListener('click', () => {
        if (!numberElement.classList.contains('taken')) {
          selectedNumber = number;
          selectedNumberDisplay.textContent = number;
          modal.style.display = 'block';
        }
      });
      
      numbersGrid.appendChild(numberElement);
    }
  }
  
  // 4. Inicializar la cuadrícula
  createNumberGrid();
  
  // 5. Eventos del modal
  closeBtn.addEventListener('click', () => {
    modal.style.display = 'none';
  });
  
  window.addEventListener('click', (event) => {
    if (event.target === modal) {
      modal.style.display = 'none';
    }
  });
  
  // 6. Manejar envío del formulario
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('name').value.trim();
    
    if (name && selectedNumber) {
      socket.emit('selectNumber', {
        number: selectedNumber,
        name: name
      });
      
      document.getElementById('name').value = '';
      modal.style.display = 'none';
    }
  });
  
  // 7. Manejadores de eventos de Socket.io
  socket.on('initialData', (data) => {
  // Validar que los datos existan
  if (!data) {
    console.error('No se recibieron datos iniciales');
    return;
  }
  
  // Asegurarse que allNumbers es un array
  const allNumbers = Array.isArray(data.allNumbers) ? data.allNumbers : [];

  // Procesar todos los números
  allNumbers.forEach(item => {
    try {
      const numberElement = document.querySelector(`.number[data-number="${item.numero}"]`);
      if (numberElement) {
        if (item.estado === 0) {
          numberElement.classList.remove('available');
          numberElement.classList.add('taken');
          numberElement.textContent = `${item.numero}\n${item.nombre_participante || ''}`;
        }
      }
    } catch (error) {
      console.error('Error procesando número:', item, error);
    }
  });

  // Procesar números seleccionados (cache)
  if (data.selectedNumbers && typeof data.selectedNumbers === 'object') {
    Object.entries(data.selectedNumbers).forEach(([number, name]) => {
      try {
        const numberElement = document.querySelector(`.number[data-number="${number}"]`);
        if (numberElement) {
          numberElement.classList.remove('available');
          numberElement.classList.add('taken');
          numberElement.textContent = `${number}\n${name || ''}`;
        }
      } catch (error) {
        console.error('Error procesando número seleccionado:', number, error);
      }
    });
  }
});
    
 
  
socket.on('numberSelected', (data) => {
  if (!data || !data.number) return;
  
  try {
    const numberElement = document.querySelector(`.number[data-number="${data.number}"]`);
    if (numberElement) {
      numberElement.classList.remove('available');
      numberElement.classList.add('taken');
      numberElement.textContent = `${data.number}\n${data.name || ''}`;
    }
  } catch (error) {
    console.error('Error actualizando número seleccionado:', error);
  }
});
  
  socket.on('error', (message) => {
    alert(message);
  });
});