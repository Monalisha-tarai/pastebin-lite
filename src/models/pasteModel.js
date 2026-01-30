const { nanoid } = require('nanoid');
const { query } = require('./db');

class PasteModel {
    static async create(content, ttlSeconds = null, maxViews = null) {
        const id = nanoid();
        const now = new Date();
        
        // Calculate expiry time if TTL is provided
        let expiresAt = null;
        if (ttlSeconds) {
            expiresAt = new Date(now.getTime() + (ttlSeconds * 1000));
        }
        
        const sql = `
            INSERT INTO pastes (id, content, expires_at, max_views, view_count, is_active)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING id, expires_at
        `;
        
        const values = [id, content, expiresAt, maxViews, 0, true];
        
        const result = await query(sql, values);
        return {
            id: result.rows[0].id,
            expires_at: result.rows[0].expires_at
        };
    }


    
static async getById(id, testNow = null) {
    const now = testNow ? new Date(parseInt(testNow)) : new Date();
    
    const client = await require('./db').pool.connect();
    
    try {
        await client.query('BEGIN');
        
        const getResult = await client.query(
            `SELECT * FROM pastes 
             WHERE id = $1 
             FOR UPDATE`,
            [id]
        );
        
        if (getResult.rows.length === 0) {
            await client.query('ROLLBACK');
            return null;
        }
        
        const paste = getResult.rows[0];
        
        // Check if already inactive
        if (!paste.is_active) {
            await client.query('ROLLBACK');
            return null;
        }
        
        // Check constraints BEFORE incrementing
        const isExpired = paste.expires_at && new Date(paste.expires_at) <= now;
        const isViewLimitReached = paste.max_views && paste.view_count >= paste.max_views;
        
        if (isExpired || isViewLimitReached) {
            // Deactivate before returning
            await client.query(
                'UPDATE pastes SET is_active = FALSE WHERE id = $1',
                [id]
            );
            await client.query('COMMIT');
            return null;
        }
        
        // Calculate remaining views BEFORE increment
        const remainingViews = paste.max_views ? 
            paste.max_views - paste.view_count : null;
        
        // Increment view count
        const updateResult = await client.query(
            `UPDATE pastes 
             SET view_count = view_count + 1 
             WHERE id = $1 
             RETURNING view_count`,
            [id]
        );
        
        const newViewCount = updateResult.rows[0].view_count;
        
        // Check if we JUST hit the limit after increment
        if (paste.max_views && newViewCount >= paste.max_views) {
            await client.query(
                'UPDATE pastes SET is_active = FALSE WHERE id = $1',
                [id]
            );
        }
        
        await client.query('COMMIT');
        
        return {
            content: paste.content,
            remaining_views: paste.max_views ? 
                Math.max(0, paste.max_views - newViewCount) : null,
            expires_at: paste.expires_at,
            view_count: newViewCount,
            max_views: paste.max_views
        };
        
    } catch (error) {
        await client.query('ROLLBACK');
        console.error(`Error getting paste ${id}:`, error);
        throw error;
    } finally {
        client.release();
    }
}


    
    // Clean up expired pastes
    static async cleanupExpired() {
        const now = new Date();
        const sql = `
            UPDATE pastes 
            SET is_active = FALSE 
            WHERE is_active = TRUE 
            AND (
                (expires_at IS NOT NULL AND expires_at <= $1) 
                OR (max_views IS NOT NULL AND view_count >= max_views)
            )
        `;
        await query(sql, [now]);
    }
}

module.exports = PasteModel;