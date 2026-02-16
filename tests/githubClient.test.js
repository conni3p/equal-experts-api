const GitHubClient = require('../src/githubClient');

describe('GitHubClient', () => {
  let githubClient;

  beforeEach(() => {
    githubClient = new GitHubClient();
  });

  describe('Real GitHub API Tests with octocat', () => {
    it('should successfully retrieve gists for octocat user', async () => {
      const result = await githubClient.getUserGists('octocat');

      expect(result).toHaveProperty('username', 'octocat');
      expect(result).toHaveProperty('gists_count');
      expect(result).toHaveProperty('gists');
      expect(Array.isArray(result.gists)).toBe(true);
      expect(result.gists_count).toBe(result.gists.length);
      expect(result.gists_count).toBeGreaterThan(0);

      const firstGist = result.gists[0];
      expect(firstGist).toHaveProperty('id');
      expect(firstGist).toHaveProperty('description');
      expect(firstGist).toHaveProperty('url');
      expect(firstGist).toHaveProperty('created_at');
      expect(firstGist).toHaveProperty('updated_at');
      expect(firstGist).toHaveProperty('public');
      expect(firstGist).toHaveProperty('files');
      expect(typeof firstGist.files).toBe('object');
    }, 15000);

    it('should throw UserNotFoundError for non-existent user', async () => {
      await expect(
        githubClient.getUserGists('thisuserdoesnotexist123456789xyz')
      ).rejects.toThrow("not found on GitHub");
    }, 15000);
  });

  describe('Error Handling with Mocked Responses', () => {
    beforeEach(() => {
      githubClient = new GitHubClient();
    });

    it('should handle 403 rate limit error', async () => {
      const mockError = {
        response: { status: 403 }
      };
      githubClient.client.get = jest.fn().mockRejectedValue(mockError);

      await expect(githubClient.getUserGists('testuser')).rejects.toThrow(
        'GitHub API rate limit exceeded'
      );
    });

    it('should handle 500 server error', async () => {
      const mockError = {
        response: { status: 500 }
      };
      githubClient.client.get = jest.fn().mockRejectedValue(mockError);

      await expect(githubClient.getUserGists('testuser')).rejects.toThrow(
        'GitHub API error occurred'
      );
    });

    it('should handle timeout error', async () => {
      const mockError = {
        code: 'ECONNABORTED'
      };
      githubClient.client.get = jest.fn().mockRejectedValue(mockError);

      await expect(githubClient.getUserGists('testuser')).rejects.toThrow(
        'Request to GitHub API timed out'
      );
    });

    it('should handle network error', async () => {
      const mockError = new Error('Network failure');
      githubClient.client.get = jest.fn().mockRejectedValue(mockError);

      await expect(githubClient.getUserGists('testuser')).rejects.toThrow(
        'Failed to connect to GitHub API'
      );
    });
  });
});
