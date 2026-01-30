const PasteModel = require('../models/pasteModel');

async function createPaste(req, res) {
    try {
        const { content, ttl_seconds, max_views } = req.body;
        
        const result = await PasteModel.create(
            content,
            ttl_seconds || null,
            max_views || null
        );
        
        const baseUrl = process.env.BASE_URL || `${req.protocol}://${req.get('host')}`;
        const url = `${baseUrl}/p/${result.id}`;
        
        res.status(201).json({
            id: result.id,
            url: url
        });
    } catch (error) {
        console.error('Create paste error:', error);
        res.status(500).json({ error: 'Failed to create paste' });
    }
}


async function getPaste(req, res) {
    try {
        const { id } = req.params;
        
        console.log(`📥 [API] GET /api/pastes/${id} from ${req.ip}`);
        
        let testNow = null;
        if (process.env.TEST_MODE === '1' && req.headers['x-test-now-ms']) {
            testNow = req.headers['x-test-now-ms'];
        }
        
        const paste = await PasteModel.getById(id, testNow);
        
        if (!paste) {
            console.log(`❌ [API] Paste ${id} not found`);
            return res.status(404).json({ error: 'Paste not found or unavailable' });
        }
        
        console.log(`✅ [API] Returning paste: remaining_views=${paste.remaining_views}, view_count=${paste.view_count}`);
        
        res.status(200).json({
            content: paste.content,
            remaining_views: paste.remaining_views,
            expires_at: paste.expires_at ? paste.expires_at.toISOString() : null
        });
    } catch (error) {
        console.error('[API] Get paste error:', error);
        res.status(500).json({ error: 'Failed to retrieve paste' });
    }
}



async function viewPasteWeb(req, res) {
    try {
        const { id } = req.params;
        
        console.log(`🌐 [WEB] GET /p/${id} from ${req.ip}`);
        
        let testNow = null;
        if (process.env.TEST_MODE === '1' && req.headers['x-test-now-ms']) {
            testNow = req.headers['x-test-now-ms'];
        }
        
        const paste = await PasteModel.getById(id, testNow);
        
        if (!paste) {
            console.log(`❌ [WEB] Paste ${id} not found`);
            return res.status(404).send(`
                <!DOCTYPE html>
                <html>
                <head>
                    <title>Paste Not Found</title>
                    <style>
                        body { font-family: Arial, sans-serif; padding: 20px; }
                        .error { color: #d32f2f; background: #ffebee; padding: 20px; border-radius: 5px; }
                    </style>
                </head>
                <body>
                    <div class="error">
                        <h1>Paste Not Found</h1>
                        <p>The paste you're looking for either doesn't exist or has expired.</p>
                        <a href="/">Create a new paste</a>
                    </div>
                </body>
                </html>
            `);
        }
        
        console.log(`✅ [WEB] Serving paste: remaining_views=${paste.remaining_views}, view_count=${paste.view_count}`);
        
        // Escape HTML to prevent XSS
        const escapedContent = paste.content
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
        
       // HTML 
res.status(200).send(`
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Pastebin Lite - ${id.substring(0, 10)}...</title>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <style>
        /* Modern responsive design */
        :root {
            --primary: #667eea;
            --secondary: #764ba2;
            --success: #48bb78;
            --danger: #f56565;
            --dark: #2d3748;
            --light: #f7fafc;
        }
        
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
            background: linear-gradient(135deg, var(--light) 0%, #e6fffa 100%);
            min-height: 100vh;
            padding: 20px;
            color: var(--dark);
        }
        
        .container {
            max-width: 900px;
            margin: 0 auto;
            animation: fadeIn 0.5s ease;
        }
        
        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
        }
        
        .header {
            background: white;
            border-radius: 15px;
            padding: 30px;
            margin-bottom: 25px;
            box-shadow: 0 10px 40px rgba(0,0,0,0.08);
            border-left: 5px solid var(--primary);
        }
        
        .header h1 {
            color: var(--primary);
            margin-bottom: 10px;
            display: flex;
            align-items: center;
            gap: 10px;
        }
        
        .header h1 i {
            color: var(--secondary);
        }
        
        .metadata {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
            margin: 25px 0;
            background: var(--light);
            padding: 20px;
            border-radius: 10px;
            border: 1px solid #e2e8f0;
        }
        
        .meta-item {
            display: flex;
            align-items: center;
            gap: 10px;
        }
        
        .meta-item i {
            color: var(--primary);
            font-size: 1.2em;
        }
        
        .badge {
            background: linear-gradient(135deg, var(--primary), var(--secondary));
            color: white;
            padding: 6px 15px;
            border-radius: 20px;
            font-size: 0.9em;
            font-weight: 600;
            display: inline-flex;
            align-items: center;
            gap: 5px;
        }
        
        .paste-content {
            background: white;
            border-radius: 15px;
            padding: 30px;
            margin-bottom: 25px;
            box-shadow: 0 10px 40px rgba(0,0,0,0.08);
            position: relative;
        }
        
        .content-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 20px;
            padding-bottom: 15px;
            border-bottom: 2px solid var(--light);
        }
        
        pre {
            background: #f8fafc;
            padding: 25px;
            border-radius: 10px;
            font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
            font-size: 14px;
            line-height: 1.6;
            white-space: pre-wrap;
            word-wrap: break-word;
            max-height: 500px;
            overflow-y: auto;
            border: 1px solid #e2e8f0;
        }
        
        .actions {
            display: flex;
            gap: 15px;
            flex-wrap: wrap;
            margin-top: 30px;
        }
        
        .btn {
            background: linear-gradient(135deg, var(--primary), var(--secondary));
            color: white;
            border: none;
            padding: 14px 28px;
            border-radius: 10px;
            font-weight: 600;
            cursor: pointer;
            display: inline-flex;
            align-items: center;
            gap: 10px;
            text-decoration: none;
            transition: all 0.3s ease;
            box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
        }
        
        .btn:hover {
            transform: translateY(-3px);
            box-shadow: 0 8px 25px rgba(102, 126, 234, 0.4);
        }
        
        .btn-secondary {
            background: white;
            color: var(--dark);
            border: 2px solid var(--primary);
        }
        
        .copy-btn {
            position: absolute;
            top: 20px;
            right: 20px;
            background: white;
            color: var(--primary);
            border: 2px solid var(--primary);
            padding: 8px 15px;
            border-radius: 8px;
            cursor: pointer;
            transition: all 0.3s;
        }
        
        .copy-btn:hover {
            background: var(--primary);
            color: white;
        }
        
        @media (max-width: 768px) {
            .container {
                padding: 10px;
            }
            
            .header, .paste-content {
                padding: 20px;
            }
            
            .metadata {
                grid-template-columns: 1fr;
            }
            
            .actions {
                flex-direction: column;
            }
            
            .btn {
                width: 100%;
                justify-content: center;
            }
            
            .content-header {
                flex-direction: column;
                gap: 10px;
                align-items: flex-start;
            }
        }
        
        /* Syntax highlighting for code */
        .language-markup, .language-javascript, .language-python {
            color: #2d3748;
        }
        
        .comment { color: #718096; }
        .keyword { color: #805ad5; font-weight: bold; }
        .string { color: #38a169; }
        .number { color: #dd6b20; }
        .function { color: #3182ce; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1><i class="fas fa-paste"></i> Pastebin Lite</h1>
            <p>Shared paste viewer</p>
        </div>
        
        <div class="metadata">
            <div class="meta-item">
                <i class="fas fa-hashtag"></i>
                <div>
                    <small>Paste ID</small>
                    <div><strong>${id}</strong></div>
                </div>
            </div>
            
            <div class="meta-item">
                <i class="fas fa-eye${paste.remaining_views === 0 ? '-slash' : ''}"></i>
                <div>
                    <small>Views</small>
                    <div>
                        <strong>${paste.view_count}</strong>
                        ${paste.max_views ? `/ ${paste.max_views}` : ''}
                        ${paste.remaining_views !== null ? 
                            `<span class="badge"><i class="fas fa-clock"></i> ${paste.remaining_views} remaining</span>` : 
                            '<span class="badge"><i class="fas fa-infinity"></i> Unlimited</span>'
                        }
                    </div>
                </div>
            </div>
            
            <div class="meta-item">
                <i class="fas fa-clock"></i>
                <div>
                    <small>Expiration</small>
                    <div>
                        <strong>
                            ${paste.expires_at ? 
                                new Date(paste.expires_at).toLocaleString() : 
                                'Never expires'
                            }
                        </strong>
                        ${paste.expires_at && new Date(paste.expires_at) < new Date() ?
                            '<span class="badge" style="background: var(--danger);"><i class="fas fa-exclamation-triangle"></i> Expired</span>' : ''
                        }
                    </div>
                </div>
            </div>
        </div>
        
        <div class="paste-content">
            <div class="content-header">
                <h2><i class="fas fa-file-alt"></i> Content</h2>
                <span class="badge">
                    <i class="fas fa-ruler"></i> ${paste.content.length} characters
                </span>
            </div>
            
            <button class="copy-btn" onclick="copyToClipboard()">
                <i class="fas fa-copy"></i> Copy
            </button>
            
            <pre id="content">${escapedContent}</pre>
        </div>
        
        <div class="actions">
            <a href="/" class="btn">
                <i class="fas fa-plus"></i> Create New Paste
            </a>
            <button onclick="sharePaste()" class="btn btn-secondary">
                <i class="fas fa-share-alt"></i> Share
            </button>
        </div>
    </div>
    
    <script>
        function copyToClipboard() {
            const content = document.getElementById('content').textContent;
            navigator.clipboard.writeText(content).then(() => {
                alert('Content copied to clipboard!');
            });
        }
        
        function sharePaste() {
            if (navigator.share) {
                navigator.share({
                    title: 'Pastebin Lite Paste',
                    text: 'Check out this paste:',
                    url: window.location.href
                });
            } else {
                copyToClipboard();
                alert('URL copied to clipboard!');
            }
        }
        
        // Add syntax highlighting if it's code
        function detectLanguage() {
            const content = document.getElementById('content');
            // Simple language detection logic
            // You can enhance this with highlight.js if needed
        }
        
        detectLanguage();
    </script>
</body>
</html>
`);
    } catch (error) {
        console.error('[WEB] View paste error:', error);
        res.status(500).send('Internal server error');
    }
}





module.exports = {
    createPaste,
    getPaste,
    viewPasteWeb
};