const { checkDatabaseConnection } = require('../models/db');

async function healthCheck(req, res) {
    try {
        // Check database connection
        await checkDatabaseConnection();
        
        res.status(200).json({
            ok: true,
            timestamp: new Date().toISOString(),
            service: 'pastebin-lite',
            database: 'connected'
        });
    } catch (error) {
        res.status(503).json({
            ok: false,
            timestamp: new Date().toISOString(),
            service: 'pastebin-lite',
            database: 'disconnected',
            error: error.message
        });
    }
}

module.exports = {
    healthCheck
};