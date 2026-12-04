require('dotenv').config();
const app = require('./app');
const port = Number(process.env.PORT || 3001);
app.listen(port, () => console.log(`Autenticación activa en ${port}`));
process.on('unhandledRejection', e => console.error('unhandledRejection', e));
process.on('uncaughtException', e => console.error('uncaughtException', e));
