const axios = require('axios');

async function test() {
  try {
    const res = await axios.post('http://localhost:5000/api/auth/register/lecturer', {
      lecturer_id: 'L1234',
      name: 'John Doe',
      email: 'john@dummy.com',
      password: 'password123'
    });
    console.log("SUCCESS:", res.data);
  } catch (err) {
    if (err.response) {
      console.log("ERROR STATUS:", err.response.status);
      console.log("ERROR DATA:", err.response.data);
    } else {
      console.log("REQUEST ERROR:", err.message);
    }
  }
}

test();
