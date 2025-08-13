import { z } from 'zod';
import { RedashClient } from '../lib/redash-client.js';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';

export function registerDataSourceTools(server: McpServer, client: RedashClient) {
  server.registerTool(
    'list_data_sources',
    {
      title: 'List Redash Data Sources',
      description: 'Get all data sources from Redash',
      inputSchema: {},
    },
    async () => {
      try {
        const dataSources = await client.getDataSources();
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(dataSources, null, 2),
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Error listing data sources: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  server.registerTool(
    'get_data_source',
    {
      title: 'Get Redash Data Source',
      description: 'Retrieve a specific data source by ID',
      inputSchema: {
        id: z.number(),
      },
    },
    async ({ id }) => {
      try {
        const dataSource = await client.getDataSource(id);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(dataSource, null, 2),
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Error getting data source: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  server.registerTool(
    'create_data_source',
    {
      title: 'Create Redash Data Source',
      description: 'Create a new data source in Redash',
      inputSchema: {
        type: z.string(),
        name: z.string(),
        options: z.record(z.any()),
      },
    },
    async ({ type, name, options }) => {
      try {
        const dataSource = await client.createDataSource(type, name, options);
        return {
          content: [
            {
              type: 'text',
              text: `Data source created successfully:\n${JSON.stringify(dataSource, null, 2)}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Error creating data source: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  server.registerTool(
    'update_data_source',
    {
      title: 'Update Redash Data Source',
      description: 'Update an existing data source in Redash',
      inputSchema: {
        id: z.number(),
        name: z.string().optional(),
        options: z.record(z.any()).optional(),
      },
    },
    async ({ id, name, options }) => {
      try {
        const updates: any = {};
        if (name) updates.name = name;
        if (options) updates.options = options;

        const updatedDataSource = await client.updateDataSource(id, updates);
        return {
          content: [
            {
              type: 'text',
              text: `Data source updated successfully:\n${JSON.stringify(updatedDataSource, null, 2)}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Error updating data source: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  server.registerTool(
    'delete_data_source',
    {
      title: 'Delete Redash Data Source',
      description: 'Delete a data source from Redash',
      inputSchema: {
        id: z.number(),
      },
    },
    async ({ id }) => {
      try {
        await client.deleteDataSource(id);
        return {
          content: [
            {
              type: 'text',
              text: `Data source ${id} deleted successfully`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Error deleting data source: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  server.registerTool(
    'test_data_source',
    {
      title: 'Test Redash Data Source',
      description: 'Test the connection to a data source',
      inputSchema: {
        id: z.number(),
      },
    },
    async ({ id }) => {
      try {
        const result = await client.testDataSource(id);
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
              text: `Error testing data source: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  server.registerTool(
    'get_data_sources_summary',
    {
      title: 'Get Data Sources Summary',
      description: 'Get a summary of all data sources with their types and status',
      inputSchema: {},
    },
    async () => {
      try {
        const dataSources = await client.getDataSources();
        
        const summary = {
          total_count: dataSources.length,
          by_type: dataSources.reduce((acc, ds) => {
            acc[ds.type] = (acc[ds.type] || 0) + 1;
            return acc;
          }, {} as Record<string, number>),
          paused_count: dataSources.filter(ds => ds.paused > 0).length,
          active_count: dataSources.filter(ds => ds.paused === 0).length,
          data_sources: dataSources.map(ds => ({
            id: ds.id,
            name: ds.name,
            type: ds.type,
            paused: ds.paused > 0,
            pause_reason: ds.pause_reason,
            created_at: ds.created_at,
            updated_at: ds.updated_at,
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
              text: `Error getting data sources summary: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );
}