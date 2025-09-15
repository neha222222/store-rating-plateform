require('dotenv').config();

module.exports = {
  db: {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'store_rating_db',
    port: process.env.DB_PORT || 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
  },
  server: {
    port: process.env.PORT || 5000
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'your_super_secret_key_change_this_in_production_2024',
    expire: process.env.JWT_EXPIRE || '7d'
  },
  cors: {
    clientUrl: process.env.CLIENT_URL || 'http://localhost:3000'
  }
};
