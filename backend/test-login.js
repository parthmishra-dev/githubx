async function testLogin() {
  try {
    const res = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'testuser',
        password: 'password123'
      })
    });
    const data = await res.json();
    if (res.status === 404) {
      const res2 = await fetch('http://localhost:3000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: 'testuser',
          email: 'test@example.com',
          password: 'password123'
        })
      });
      const data2 = await res2.json();
      console.log('Registered:', data2);
    } else {
      console.log('Login:', data);
    }
  } catch (err) {
    console.error(err);
  }
}

testLogin();
