const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

async function migrate() {
  try {
    console.log('Running database migrations...');
    
    const client = await pool.connect();
    
    
    await client.query(`
      CREATE TABLE IF NOT EXISTS pastes (
        id VARCHAR(21) PRIMARY KEY,
        content TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        expires_at TIMESTAMP,
        max_views INTEGER,
        view_count INTEGER DEFAULT 0,
        is_active BOOLEAN DEFAULT TRUE
      );
    `);
    
    // Indexes
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_pastes_active ON pastes(is_active, expires_at);
    `);
    
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_pastes_id_active ON pastes(id, is_active);
    `);
    
    console.log('✅ Database migrations completed successfully!');
    client.release();
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

migrate();