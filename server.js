const express = require('express');
const app = express();
app.use(express.json());
app.use((req,res,next)=>{res.header("Access-Control-Allow-Origin","*");res.header("Access-Control-Allow-Headers","Content-Type");res.header("Access-Control-Allow-Methods","GET,POST");if(req.method==="OPTIONS")return res.sendStatus(200);next();});
const PORT = process.env.PORT || 10000;
let balances = { NGN: 500000, USD: 1200, EUR: 950, GBP: 800 };
let transfers = [];
const currencies = [
  { code: "NGN", name: "Nigerian Naira", symbol: "₦" },
  { code: "USD", name: "US Dollar", symbol: "$" },
  { code: "EUR", name: "Euro", symbol: "€" },
  { code: "GBP", name: "British Pound", symbol: "£" }
];
app.get('/', (req, res) => { res.send('Elvaris Backend is running!'); });
app.get('/api/resolve-account', async (req, res) => {
  const { account_number, bank_code } = req.query;
  if (!account_number || account_number.length !== 10) return res.json({ success: false, message: "Account number must be 10 digits" });
  try {
    const response = await fetch(`https://api.paystack.co/bank/resolve?account_number=${account_number}&bank_code=${bank_code}`, { headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}` } });
    const data = await response.json();
    if (data.status) return res.json({ success: true, account_name: data.data.account_name, message: "Account Verified" });
    return res.json({ success: false, message: "Account not found" });
  } catch (e) { return res.json({ success: false, message: "Error resolving account" }); }
});
app.get('/api/currencies', (req, res) => { res.json({ success: true, currencies }); });
app.get('/api/balance', (req, res) => {
  const currency = req.query.currency || "NGN";
  res.json({ success: true, currency, balance: balances[currency] || 0, balances });
});
app.post('/api/transfer', (req, res) => {
  const { amount, currency = "NGN", to_account, bank_code, narration } = req.body;
  if (!amount || !to_account) return res.json({ success: false, message: "amount and to_account required" });
  if ((balances[currency] || 0) < amount) return res.json({ success: false, message: "Insufficient balance (sandbox)" });
  balances[currency] -= amount;
  const ref = "ELV-" + Date.now();
  const tx = { reference: ref, amount, currency, to_account, bank_code, narration, status: "success", created_at: new Date().toISOString() };
  transfers.push(tx);
  res.json({ success: true, message: "Transfer successful (sandbox - no real money)", transfer: tx, new_balance: balances[currency] });
});
app.get('/api/transfers', (req, res) => { res.json({ success: true, transfers }); });
app.listen(PORT, () => console.log("Elvaris Backend running"));
