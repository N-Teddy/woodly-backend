const { DataSource } = require('typeorm');
const entities = require('../src/models');

// PostgreSQL database connection. The schema lives in woodly.sql, so synchronize stays off.
module.exports = new DataSource({
    type: 'postgres',
    host: 'localhost',
    database: process.env.DATABASE_NAME,
    username: process.env.POSTGRES_USERNAME,
    password: process.env.POSTGRES_PASSWORD,
    entities: Object.values(entities),
    synchronize: false
});
