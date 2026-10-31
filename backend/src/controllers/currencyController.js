import { convertCurrency } from '../services/currencyService.js';

// GET /api/currency/convert?from=USD&to=INR&amount=100
export async function convert(req, res) {
  res.json(await convertCurrency(req.valid.query));
}
