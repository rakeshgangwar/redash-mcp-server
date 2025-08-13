import { z } from 'zod';
import { RedashClient } from '../lib/redash-client.js';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';

export function registerQueryTools(server: McpServer, client: RedashClient) {
  server.registerTool(
    'list_queries',
    {
      title: 'List Redash Queries',
      description: 'Get a paginated list of queries from Redash',
      inputSchema: {
        page: z.number().optional().default(1),
        pageSize: z.number().optional().default(25),
        search: z.string().optional(),
      },
    },
    async ({ page = 1, pageSize = 25, search }) => {
      try {
        const result = await client.getQueries(page, pageSize, search);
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
              text: `Error listing queries: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  server.registerTool(
    'get_query',
    {
      title: 'Get Redash Query',
      description: 'Retrieve a specific query by ID',
      inputSchema: {
        id: z.number(),
      },
    },
    async ({ id }) => {
      try {
        const query = await client.getQuery(id);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(query, null, 2),
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Error getting query: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  server.registerTool(
    'create_query',
    {
      title: 'Create Redash Query',
      description: 'Create a new query in Redash',
      inputSchema: {
        name: z.string(),
        query: z.string(),
        dataSourceId: z.number(),
        description: z.string().optional(),
        tags: z.array(z.string()).optional(),
      },
    },
    async ({ name, query, dataSourceId, description, tags }) => {
      try {
        const newQuery = await client.createQuery(name, query, dataSourceId, description, tags);
        return {
          content: [
            {
              type: 'text',
              text: `Query created successfully:\n${JSON.stringify(newQuery, null, 2)}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Error creating query: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  server.registerTool(
    'update_query',
    {
      title: 'Update Redash Query',
      description: 'Update an existing query in Redash',
      inputSchema: {
        id: z.number(),
        name: z.string().optional(),
        query: z.string().optional(),
        description: z.string().optional(),
        tags: z.array(z.string()).optional(),
      },
    },
    async ({ id, name, query, description, tags }) => {
      try {
        const updates: any = {};
        if (name) updates.name = name;
        if (query) updates.query = query;
        if (description) updates.description = description;
        if (tags) updates.tags = tags;

        const updatedQuery = await client.updateQuery(id, updates);
        return {
          content: [
            {
              type: 'text',
              text: `Query updated successfully:\n${JSON.stringify(updatedQuery, null, 2)}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Error updating query: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  server.registerTool(
    'execute_query',
    {
      title: 'Execute Redash Query',
      description: 'Execute a query and return results',
      inputSchema: {
        id: z.number(),
        parameters: z.record(z.any()).optional(),
        waitForResult: z.boolean().optional().default(true),
      },
    },
    async ({ id, parameters, waitForResult = true }) => {
      try {
        const execution = await client.executeQuery(id, parameters);
        
        if (!waitForResult) {
          return {
            content: [
              {
                type: 'text',
                text: `Query execution started. Job ID: ${execution.job.id}`,
              },
            ],
          };
        }

        // Wait for result (with polling)
        let result;
        let attempts = 0;
        const maxAttempts = 30; // 30 seconds max wait

        while (attempts < maxAttempts) {
          try {
            result = await client.getQueryResult(id, execution.job.id);
            break;
          } catch (error) {
            if (attempts === maxAttempts - 1) {
              throw error;
            }
            await new Promise(resolve => setTimeout(resolve, 1000));
            attempts++;
          }
        }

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
              text: `Error executing query: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  server.registerTool(
    'get_query_result',
    {
      title: 'Get Query Result',
      description: 'Get the latest result for a query or a specific job result',
      inputSchema: {
        queryId: z.number(),
        jobId: z.string().optional(),
      },
    },
    async ({ queryId, jobId }) => {
      try {
        const result = await client.getQueryResult(queryId, jobId);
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
              text: `Error getting query result: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );
}