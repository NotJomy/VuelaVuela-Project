const http = require('http');

const options = {
  hostname: 'localhost',
  port: 4000,
  path: '/api/admin/chat/conversations',
  method: 'GET',
  headers: {
    'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwibm9tYnJlIjoiU2FtdWVsIiwiYXBlbGxpZG8iOiJIZXJyZXJhIiwiY29ycmVvIjoic2FtdWVsaGVycmVyYW9zb3Jpb0BnbWFpbC5jb20iLCJ0aXBvIjoiYWRtaW4iLCJpYXQiOjE3NjE0MzYzNTMsImV4cCI6MTc2MTQzOTk1M30.8cfmBDcnUOPGbF0dGXKRIzVoHhVtRF-nYMn80zBm2lU'
  }
};

const req = http.request(options, (res) => {
  console.log(`Status Code: ${res.statusCode}`);
  console.log(`Headers:`, res.headers);
  
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  res.on('end', () => {
    console.log('Response Body:');
    console.log(data);
    try {
      const jsonData = JSON.parse(data);
      console.log('\nParsed JSON:');
      console.log(JSON.stringify(jsonData, null, 2));
    } catch (error) {
      console.log('\nCould not parse as JSON');
    }
  });
});

req.on('error', (e) => {
  console.error('Request error:', e.message);
});

req.end();