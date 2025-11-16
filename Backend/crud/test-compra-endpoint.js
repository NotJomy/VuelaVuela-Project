// Test simple para probar endpoint de compra
import fetch from 'node-fetch';

async function testCompraEndpoint() {
  try {
    const datosCompra = {
      idcliente: 1,
      idvuelo: 6, // Usar vuelo 6 que funcionó antes
      totalpagado: 100000,
      metodopago: "2", // Cambiar a string como espera el código
      viajeros: [{
        documento: "12345678",
        nombres: "Juan",
        apellidos: "Perez",
        fechaNacimiento: "1990-01-01",
        genero: "masculino",
        telefono: "123456789",
        correo: "juan@test.com",
        nombreContacto: "Maria",
        telefonoContacto: "987654321"
      }],
      clase: "economica"
    };

    console.log('🧪 Enviando request de compra...');
    
    const response = await fetch('http://localhost:4000/api/compras', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(datosCompra)
    });

    const result = await response.json();
    
    console.log('📡 Status:', response.status);
    console.log('📄 Response:', JSON.stringify(result, null, 2));

    if (response.ok) {
      console.log('🎉 ¡COMPRA EXITOSA! El error del estado se ha corregido');
    } else {
      console.log('❌ Error en la compra:', result.error);
    }

  } catch (error) {
    console.error('❌ Error en el test:', error.message);
  }
}

testCompraEndpoint();