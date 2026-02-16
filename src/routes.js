const express = require('express');
const GitHubClient = require('./githubClient');

const router = express.Router();
const githubClient = new GitHubClient();

router.get('/', (req, res) => {
  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>GitHub Gists API</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
      max-width: 800px;
      margin: 50px auto;
      padding: 20px;
      line-height: 1.6;
      color: #333;
    }
    h1 { color: #0366d6; }
    h2 { color: #24292e; margin-top: 30px; }
    code {
      background: #f6f8fa;
      padding: 2px 6px;
      border-radius: 3px;
      font-family: 'Courier New', monospace;
    }
    pre {
      background: #f6f8fa;
      padding: 16px;
      border-radius: 6px;
      overflow-x: auto;
    }
    .endpoint {
      background: #e1f5fe;
      padding: 10px;
      border-left: 4px solid #0366d6;
      margin: 10px 0;
    }
    .example {
      margin: 15px 0;
    }
    a {
      color: #0366d6;
      text-decoration: none;
    }
    a:hover {
      text-decoration: underline;
    }
  </style>
</head>
<body>
  <h1>🐙 GitHub Gists API</h1>
  <p>A simple HTTP web server API that fetches and returns a GitHub user's public Gists.</p>

  <h2>📋 API Endpoints</h2>

  <div class="endpoint">
    <strong>GET /:username</strong>
    <p>Fetch all public gists for a GitHub user</p>
  </div>

  <div class="example">
    <strong>Example:</strong>
    <pre><code>GET /octocat</code></pre>
    <pre><code>GET /octocat?page=2</code></pre>
    <pre><code>GET /octocat?page=1&per_page=10</code></pre>
    <p>Try it: <a href="/octocat" target="_blank">/octocat</a> (opens beautiful HTML view)</p>
  </div>

  <div class="endpoint">
    <strong>GET /health</strong>
    <p>Health check endpoint</p>
  </div>

  <div class="example">
    <strong>Example:</strong>
    <pre><code>GET /health</code></pre>
    <p>Try it: <a href="/health" target="_blank">/health</a></p>
  </div>

  <h2>🚀 Usage Examples</h2>

  <p><strong>Using curl:</strong></p>
  <pre><code>curl http://localhost:8080/octocat</code></pre>
  <pre><code>curl http://localhost:8080/health</code></pre>

  <p><strong>Using a browser:</strong></p>
  <p>Simply navigate to <code>http://localhost:8080/:username</code> replacing <code>:username</code> with any GitHub username.</p>

  <h2>⚠️ Error Responses</h2>
  <ul>
    <li><code>404</code> - User not found on GitHub</li>
    <li><code>403</code> - GitHub API rate limit exceeded (60 requests/hour)</li>
    <li><code>500</code> - Server error</li>
  </ul>

  <h2>📚 Documentation</h2>
  <p>For more information, visit the <a href="https://docs.github.com/en/rest/gists/gists" target="_blank">GitHub Gists API Documentation</a>.</p>
</body>
</html>
  `;
  res.send(html);
});

router.get('/health', (req, res) => {
  res.json({ status: 'healthy' });
});

router.get('/:username', async (req, res, next) => {
  try {
    const { username } = req.params;
    const page = parseInt(req.query.page) || 1;
    const perPage = parseInt(req.query.per_page) || 4;

    if (!username || username.trim() === '') {
      const error = new Error('Username is required');
      error.statusCode = 400;
      error.name = 'ValidationError';
      throw error;
    }

    const gists = await githubClient.getUserGists(username, page, perPage);

    // Check if client wants HTML (browser) or JSON (API)
    // Browser sends Accept: text/html, so check for that preference
    const preferredType = req.accepts(['html', 'json']);

    if (preferredType === 'html') {
      // Return HTML view for browsers
      const html = generateGistsHtml(username, gists, page);
      res.send(html);
    } else {
      // Return JSON for API clients
      res.json(gists);
    }
  } catch (error) {
    next(error);
  }
});

function generateGistsHtml(username, data, currentPage) {
  const { gists, pagination } = data;

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${username}'s Gists - GitHub Gists API</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
      background: #f6f8fa;
      color: #24292e;
      padding: 20px;
    }
    .container {
      max-width: 1200px;
      margin: 0 auto;
    }
    .header {
      background: white;
      padding: 30px;
      border-radius: 8px;
      margin-bottom: 20px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.1);
    }
    .header h1 {
      color: #0366d6;
      margin-bottom: 10px;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .header .subtitle {
      color: #586069;
      font-size: 16px;
    }
    .back-link {
      display: inline-block;
      color: #0366d6;
      text-decoration: none;
      margin-bottom: 15px;
      font-size: 14px;
    }
    .back-link:hover {
      text-decoration: underline;
    }
    .gists-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(500px, 1fr));
      gap: 20px;
      margin-bottom: 30px;
    }
    .gist-card {
      background: white;
      border-radius: 8px;
      padding: 20px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.1);
      transition: transform 0.2s, box-shadow 0.2s;
    }
    .gist-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    }
    .gist-header {
      display: flex;
      justify-content: space-between;
      align-items: start;
      margin-bottom: 15px;
    }
    .gist-title {
      font-size: 16px;
      font-weight: 600;
      color: #24292e;
      margin-bottom: 5px;
    }
    .gist-description {
      color: #586069;
      font-size: 14px;
      margin-bottom: 15px;
      line-height: 1.5;
    }
    .gist-meta {
      display: flex;
      gap: 15px;
      font-size: 13px;
      color: #586069;
      margin-bottom: 15px;
    }
    .gist-meta span {
      display: flex;
      align-items: center;
      gap: 5px;
    }
    .files-list {
      background: #f6f8fa;
      border-radius: 6px;
      padding: 12px;
      margin-top: 15px;
    }
    .file-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 8px;
      margin-bottom: 6px;
      background: white;
      border-radius: 4px;
      font-size: 13px;
    }
    .file-item:last-child {
      margin-bottom: 0;
    }
    .file-name {
      color: #0366d6;
      font-family: 'Courier New', monospace;
      font-weight: 500;
    }
    .file-language {
      display: inline-block;
      padding: 2px 8px;
      background: #e1f5fe;
      color: #0277bd;
      border-radius: 12px;
      font-size: 11px;
      font-weight: 500;
    }
    .view-gist-btn {
      display: inline-block;
      padding: 8px 16px;
      background: #0366d6;
      color: white;
      text-decoration: none;
      border-radius: 6px;
      font-size: 14px;
      font-weight: 500;
      transition: background 0.2s;
    }
    .view-gist-btn:hover {
      background: #0256c7;
    }
    .pagination {
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 15px;
      background: white;
      padding: 20px;
      border-radius: 8px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.1);
    }
    .pagination button, .pagination a {
      padding: 10px 20px;
      background: #0366d6;
      color: white;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      text-decoration: none;
      font-size: 14px;
      font-weight: 500;
      transition: background 0.2s;
    }
    .pagination button:hover:not(:disabled), .pagination a:hover {
      background: #0256c7;
    }
    .pagination button:disabled {
      background: #d1d5da;
      cursor: not-allowed;
    }
    .pagination .page-info {
      color: #586069;
      font-size: 14px;
      font-weight: 500;
    }
    .no-gists {
      text-align: center;
      padding: 60px 20px;
      background: white;
      border-radius: 8px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.1);
    }
    .no-gists h2 {
      color: #586069;
      margin-bottom: 10px;
    }
    @media (max-width: 768px) {
      .gists-grid {
        grid-template-columns: 1fr;
      }
    }
  </style>
</head>
<body>
  <div class="container">
    <a href="/" class="back-link">← Back to Home</a>

    <div class="header">
      <h1>
        <span>🐙</span>
        ${username}'s Public Gists
      </h1>
      <p class="subtitle">${gists.length} gist${gists.length !== 1 ? 's' : ''} on this page</p>
    </div>

    ${gists.length === 0 ? `
      <div class="no-gists">
        <h2>No gists found</h2>
        <p>This user doesn't have any public gists${currentPage > 1 ? ' on this page' : ''}.</p>
      </div>
    ` : `
      <div class="gists-grid">
        ${gists.map(gist => `
          <div class="gist-card">
            <div class="gist-header">
              <div>
                <div class="gist-title">Gist #${gist.id.substring(0, 7)}</div>
                <div class="gist-description">${gist.description}</div>
              </div>
            </div>

            <div class="gist-meta">
              <span>📅 ${new Date(gist.created_at).toLocaleDateString()}</span>
              <span>${gist.public ? '🌍 Public' : '🔒 Private'}</span>
              <span>📄 ${Object.keys(gist.files).length} file${Object.keys(gist.files).length !== 1 ? 's' : ''}</span>
            </div>

            ${Object.keys(gist.files).length > 0 ? `
              <div class="files-list">
                ${Object.values(gist.files).map(file => `
                  <div class="file-item">
                    <span class="file-name">${file.filename}</span>
                    ${file.language ? `<span class="file-language">${file.language}</span>` : ''}
                  </div>
                `).join('')}
              </div>
            ` : ''}

            <div style="margin-top: 15px;">
              <a href="${gist.url}" target="_blank" class="view-gist-btn">View on GitHub →</a>
            </div>
          </div>
        `).join('')}
      </div>

      ${pagination ? `
        <div class="pagination">
          ${pagination.has_prev ? `
            <a href="/${username}?page=${pagination.prev_page}">← Previous</a>
          ` : `
            <button disabled>← Previous</button>
          `}

          <span class="page-info">Page ${pagination.current_page}</span>

          ${pagination.has_next ? `
            <a href="/${username}?page=${pagination.next_page}">Next →</a>
          ` : `
            <button disabled>Next →</button>
          `}
        </div>
      ` : ''}
    `}
  </div>
</body>
</html>
  `;
}

module.exports = router;
