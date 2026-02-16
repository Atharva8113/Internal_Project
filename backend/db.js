const oracledb = require('oracledb');
const mongoose = require('mongoose');
require('dotenv').config();

// --- MongoDB Connection ---
const connectMongo = async () => {
    try {
        if (process.env.USE_MOCK_DATA === 'true') {
            console.log('⚠️  Mock Data Mode: Skipping MongoDB Connection');
            return;
        }
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅  MongoDB Connected');
    } catch (err) {
        console.error('❌  MongoDB Connection Failed:', err.message);
    }
};

// --- Oracle Connection ---
let oracleConnection;

const connectOracle = async () => {
    try {
        if (process.env.USE_MOCK_DATA === 'true') {
            console.log('⚠️  Mock Data Mode: Skipping Oracle Connection');
            return;
        }
        
        // Oracle Instant Client location might need to be set if not in PATH
        // oracledb.initOracleClient({ libDir: 'C:\\oracle\\instantclient_21_13' });

        oracleConnection = await oracledb.getConnection({
            user: process.env.ORACLE_USER,
            password: process.env.ORACLE_PASSWORD,
            connectString: process.env.ORACLE_CONN_STR
        });
        console.log('✅  Oracle Database Connected');
    } catch (err) {
        console.error('❌  Oracle Connection Failed:', err.message);
    }
};

const getOracleConnection = () => oracleConnection;

module.exports = { connectMongo, connectOracle, getOracleConnection };
