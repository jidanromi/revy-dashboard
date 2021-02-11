const {parsed} = require('dotenv').config();

var db_display = {
    host: parsed.DB_HOST,
    user: parsed.DB_USER,
    password: parsed.DB_PASS,
    database: parsed.DB_NAME
};

module.exports.db_display = db_display;