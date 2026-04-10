async function test() {
  const loginRes = await fetch('http://localhost:5000/api/auth/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@expense.com', password: 'admin123' })
  });
  const loginData = await loginRes.json();
  const token = loginData.token;

  try {
    const txRes = await fetch('http://localhost:5000/api/admin/transactions?limit=500', {
      headers: { Authorization: `Bearer ${token}` }
    });
    const txData = await txRes.json();
    console.log('Tx:', txData.success, txData.message || (txData.transactions ? txData.transactions.length : 'no tx array'));
  } catch (err) {
    console.error(err);
  }
}

test();
