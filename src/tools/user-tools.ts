import { z } from 'zod';
import { RedashClient } from '../lib/redash-client.js';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';

export function registerUserTools(server: McpServer, client: RedashClient) {
  server.registerTool(
    'list_users',
    {
      title: 'List Redash Users',
      description: 'Get a paginated list of users from Redash',
      inputSchema: {
        page: z.number().optional().default(1),
        pageSize: z.number().optional().default(25),
      },
    },
    async ({ page = 1, pageSize = 25 }) => {
      try {
        const result = await client.getUsers(page, pageSize);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Error listing users: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  server.registerTool(
    'get_current_user',
    {
      title: 'Get Current User',
      description: 'Get information about the current authenticated user',
      inputSchema: {},
    },
    async () => {
      try {
        const user = await client.getCurrentUser();
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(user, null, 2),
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Error getting current user: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  server.registerTool(
    'get_users_summary',
    {
      title: 'Get Users Summary',
      description: 'Get a summary of users with statistics',
      inputSchema: {},
    },
    async () => {
      try {
        const result = await client.getUsers(1, 1000); // Get more users for summary
        const users = result.results;
        
        const summary = {
          total_count: result.count,
          active_count: users.filter(user => !user.is_disabled).length,
          disabled_count: users.filter(user => user.is_disabled).length,
          verified_email_count: users.filter(user => user.is_email_verified).length,
          groups_distribution: users.reduce((acc, user) => {
            user.groups.forEach(group => {
              acc[group.name] = (acc[group.name] || 0) + 1;
            });
            return acc;
          }, {} as Record<string, number>),
          recent_users: users
            .sort((a, b) => new Date(b.active_at).getTime() - new Date(a.active_at).getTime())
            .slice(0, 5)
            .map(user => ({
              id: user.id,
              name: user.name,
              email: user.email,
              active_at: user.active_at,
              is_disabled: user.is_disabled,
            })),
        };

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(summary, null, 2),
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Error getting users summary: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  server.registerTool(
    'health_check',
    {
      title: 'Redash Health Check',
      description: 'Check the health status of the Redash instance',
      inputSchema: {},
    },
    async () => {
      try {
        const health = await client.health();
        const currentUser = await client.getCurrentUser();
        
        const healthReport = {
          status: health.status,
          timestamp: new Date().toISOString(),
          authenticated_user: {
            id: currentUser.id,
            name: currentUser.name,
            email: currentUser.email,
            is_disabled: currentUser.is_disabled,
          },
        };

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(healthReport, null, 2),
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Error checking health: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );
}