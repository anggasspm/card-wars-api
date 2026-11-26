// BENTUK RESPONSE YANG SERAGAM SUPAYA SEMUA ENDPOINT TERLIHAT RAPI DI POSTMAN.
// SUKSES  : { SUCCESS: TRUE, MESSAGE, DATA, META? }
// GAGAL   : { SUCCESS: FALSE, MESSAGE, ERRORS? }

export const kirimSukses = (res, status, message, data = null, meta = undefined) =>
  res.status(status).json({ success: true, message, data, ...(meta && { meta }) });

// MEMBUAT OBJECT ERROR YANG MEMBAWA STATUS CODE HTTP-NYA. DITANGKAP OLEH MIDDLEWARE ERRORHANDLER.
export const buatError = (status, message) => Object.assign(new Error(message), { status });
