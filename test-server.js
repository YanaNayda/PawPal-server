import axios from 'axios';

const testServer = async () => {
  try {
    console.log('Testing server connection...');
    
    // Test localhost
    const localResponse = await axios.get('http://localhost:3000/api/v1/users');
    console.log('✅ Localhost connection successful');
    
    // Test network IP
    const networkResponse = await axios.get('http://192.168.1.165:3000/api/v1/users');
    console.log('✅ Network connection successful');
    
    console.log('Server is accessible from both localhost and network!');
  } catch (error) {
    console.error('❌ Server test failed:', error.message);
    if (error.code === 'ECONNREFUSED') {
      console.log('Make sure the server is running with: npm start');
    }
  }
};

testServer(); 