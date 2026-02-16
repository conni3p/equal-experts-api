const axios = require('axios');
const config = require('./config');

class GitHubClient {
  constructor() {
    this.client = axios.create({
      baseURL: config.GITHUB_API_BASE_URL,
      timeout: config.REQUEST_TIMEOUT,
      headers: {
        'User-Agent': config.USER_AGENT,
        'Accept': 'application/vnd.github+json'
      }
    });
  }

  async getUserGists(username, page = 1, perPage = 4) {
    try {
      const response = await this.client.get(`/users/${username}/gists`, {
        params: {
          page: page,
          per_page: perPage
        }
      });

      // Parse pagination info from headers
      const linkHeader = response.headers.link;
      const pagination = this.parseLinkHeader(linkHeader, page);

      return this.formatGistsResponse(username, response.data, pagination);
    } catch (error) {
      this.handleError(error, username);
    }
  }

  parseLinkHeader(linkHeader, currentPage) {
    const pagination = {
      current_page: parseInt(currentPage),
      has_next: false,
      has_prev: currentPage > 1,
      next_page: null,
      prev_page: currentPage > 1 ? currentPage - 1 : null
    };

    if (linkHeader) {
      const links = linkHeader.split(',');
      links.forEach(link => {
        if (link.includes('rel="next"')) {
          pagination.has_next = true;
          pagination.next_page = currentPage + 1;
        }
      });
    }

    return pagination;
  }

  formatGistsResponse(username, gists, pagination = null) {
    const response = {
      username,
      gists_count: gists.length,
      gists: gists.map(gist => ({
        id: gist.id,
        description: gist.description || 'No description',
        url: gist.html_url,
        created_at: gist.created_at,
        updated_at: gist.updated_at,
        public: gist.public,
        files: Object.keys(gist.files).reduce((acc, filename) => {
          acc[filename] = {
            filename: gist.files[filename].filename,
            type: gist.files[filename].type,
            language: gist.files[filename].language,
            size: gist.files[filename].size
          };
          return acc;
        }, {})
      }))
    };

    if (pagination) {
      response.pagination = pagination;
    }

    return response;
  }

  handleError(error, username) {
    if (error.response) {
      switch (error.response.status) {
        case 404:
          const notFoundError = new Error(`User '${username}' not found on GitHub`);
          notFoundError.statusCode = 404;
          notFoundError.name = 'UserNotFoundError';
          throw notFoundError;

        case 403:
          const rateLimitError = new Error('GitHub API rate limit exceeded. Please try again later.');
          rateLimitError.statusCode = 403;
          rateLimitError.name = 'RateLimitError';
          throw rateLimitError;

        default:
          const githubError = new Error('GitHub API error occurred');
          githubError.statusCode = error.response.status;
          githubError.name = 'GitHubAPIError';
          throw githubError;
      }
    } else if (error.code === 'ECONNABORTED') {
      const timeoutError = new Error('Request to GitHub API timed out');
      timeoutError.statusCode = 504;
      timeoutError.name = 'TimeoutError';
      throw timeoutError;
    } else {
      const networkError = new Error('Failed to connect to GitHub API');
      networkError.statusCode = 503;
      networkError.name = 'NetworkError';
      throw networkError;
    }
  }
}

module.exports = GitHubClient;
