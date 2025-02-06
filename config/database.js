const { Sequelize } = require('sequelize');

// MySQL database connection
const sequelize = new Sequelize(process.env.DATABASE_NAME, process.env.MYSQL_USERNAME, process.env.MYSQL_PASSWORD, {
    host: 'localhost',
    dialect: 'mysql'
});

module.exports = sequelize;
