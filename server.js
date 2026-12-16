require('dotenv').config();
const express = require('express');
const axios = require('axios');
const app = express();
app.use(express.json());

app.get('/', (req, res) => {
  res.send('Elvaris Backend is running!');
});

app.get('/api/resolve-account', async (req, res) => {
  const { account_number, bank_code } = req.query;
  if (!account_number || account_number.length !== 10) {
    return res.json({ success: false, message: "Account number must be 10 digits" });
  }
  try {
    const response = await axios.get(
      `https://api.paystack.co/bank/resolve?account_number=${account_number}&bank_code=${bank_code}`,
      { headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}` } }
    );
    return res.json({
      success: true,
      account_number: account_number,
      account_name: response.data.data.account_name,
      message: "Account Verified"
    });
  } catch (error) {
    return res.json({ success: false, message: "Account not found" });
  }
});

app.listen(3000, () => console.log("Elvaris Backend running"));
