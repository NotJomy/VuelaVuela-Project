const http = require('http');

const options = {
  hostname: 'localhost',
  port: 4000,
  path: '/api/admin/chat/conversations',
  method: 'GET',
  headers: {
    'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwibm9tYnJlIjoiU2FtdWVsIiwiYXBlbGxpZG8iOiJIZXJyZXJhIiwiY29ycmVvIjoic2FtdWVsaGVycmVyYW9zb3Jpb0BnbWFpbC5jb20iLCJ0aXBvIjoiYWRtaW4iLCJpYXQiOjE3MzcxMjE2OTYsImV4cCI6MTczNzEyNTI5Nn0.HdkrIDe5j_jyTn6NVJb7UqmOuwq2zTQ7nXKhOQfWfE0'
  }
};

const req = http.request(options, (res) => {
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  res.on('end', () => {
    try {
      const jsonData = JSON.parse(data);
      console.log('API Response:');
      console.log(JSON.stringify(jsonData, null, 2));
      
      if (jsonData.conversations && jsonData.conversations.length > 0) {
        console.log('\nFirst conversation structure:');
        console.log('Keys:', Object.keys(jsonData.conversations[0]));
        console.log('Has conversation_id:', 'conversation_id' in jsonData.conversations[0]);
        console.log('conversation_id value:', jsonData.conversations[0].conversation_id);
      }
    } catch (error) {
      console.error('Error parsing JSON:', error);
      console.log('Raw data:', data);
    }
  });
});

req.on('error', (e) => {
  console.error('Request error:', e.message);
});

req.end();