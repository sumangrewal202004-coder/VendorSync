// We import the mysql2 package
const mysql = require('mysql2');

// We load our .env variables
require('dotenv').config();

// Create a CONNECTION POOL
const pool = mysql.createPool({
  host: process.env.DB_HOST,      
  user: process.env.DB_USER,  
   port: process.env.DB_PORT,    
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,   
});

// Export it with .promise() so we can use async/await
module.exports = pool.promise();