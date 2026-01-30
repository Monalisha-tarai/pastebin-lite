function validateCreatePaste(req, res, next) {
    const { content, ttl_seconds, max_views } = req.body;
    
    // Check content
    if (!content || typeof content !== 'string' || content.trim() === '') {
        return res.status(400).json({
            error: 'Content is required and must be a non-empty string'
        });
    }
    
    // Check ttl_seconds
    if (ttl_seconds !== undefined && ttl_seconds !== null) {
        if (!Number.isInteger(ttl_seconds) || ttl_seconds < 1) {
            return res.status(400).json({
                error: 'ttl_seconds must be an integer >= 1 if provided'
            });
        }
    }
    
    // Check max_views
    if (max_views !== undefined && max_views !== null) {
        if (!Number.isInteger(max_views) || max_views < 1) {
            return res.status(400).json({
                error: 'max_views must be an integer >= 1 if provided'
            });
        }
    }
    
    next();
}

function validatePasteId(req, res, next) {
    const { id } = req.params;
    
    if (!id || id.trim() === '') {
        return res.status(400).json({
            error: 'Paste ID is required'
        });
    }
    
    next();
}

module.exports = {
    validateCreatePaste,
    validatePasteId
};