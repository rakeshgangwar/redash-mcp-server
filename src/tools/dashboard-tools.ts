import { z } from 'zod';
import { RedashClient } from '../lib/redash-client.js';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';

export function registerDashboardTools(server: McpServer, client: RedashClient) {
  server.registerTool(
    'list_dashboards',
    {
      title: 'List Redash Dashboards',
      description: 'Get a paginated list of dashboards from Redash',
      inputSchema: {
        page: z.number().optional().default(1),
        pageSize: z.number().optional().default(25),
        search: z.string().optional(),
      },
    },
    async ({ page = 1, pageSize = 25, search }) => {
      try {
        const result = await client.getDashboards(page, pageSize, search);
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
              text: `Error listing dashboards: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  server.registerTool(
    'get_dashboard',
    {
      title: 'Get Redash Dashboard',
      description: 'Retrieve a specific dashboard by ID or slug',
      inputSchema: {
        id: z.number().optional(),
        slug: z.string().optional(),
      },
    },
    async ({ id, slug }) => {
      try {
        if (!id && !slug) {
          throw new Error('Either id or slug must be provided');
        }

        const dashboard = id 
          ? await client.getDashboard(id)
          : await client.getDashboardBySlug(slug!);
          
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(dashboard, null, 2),
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Error getting dashboard: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  server.registerTool(
    'create_dashboard',
    {
      title: 'Create Redash Dashboard',
      description: 'Create a new dashboard in Redash',
      inputSchema: {
        name: z.string(),
        tags: z.array(z.string()).optional(),
      },
    },
    async ({ name, tags }) => {
      try {
        const dashboard = await client.createDashboard(name, tags);
        return {
          content: [
            {
              type: 'text',
              text: `Dashboard created successfully:\n${JSON.stringify(dashboard, null, 2)}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Error creating dashboard: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  server.registerTool(
    'update_dashboard',
    {
      title: 'Update Redash Dashboard',
      description: 'Update an existing dashboard in Redash',
      inputSchema: {
        id: z.number(),
        name: z.string().optional(),
        tags: z.array(z.string()).optional(),
        layout: z.array(z.any()).optional(),
        dashboard_filters_enabled: z.boolean().optional(),
      },
    },
    async ({ id, name, tags, layout, dashboard_filters_enabled }) => {
      try {
        const updates: any = {};
        if (name) updates.name = name;
        if (tags) updates.tags = tags;
        if (layout) updates.layout = layout;
        if (dashboard_filters_enabled !== undefined) {
          updates.dashboard_filters_enabled = dashboard_filters_enabled;
        }

        const updatedDashboard = await client.updateDashboard(id, updates);
        return {
          content: [
            {
              type: 'text',
              text: `Dashboard updated successfully:\n${JSON.stringify(updatedDashboard, null, 2)}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Error updating dashboard: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  server.registerTool(
    'get_dashboard_widgets',
    {
      title: 'Get Dashboard Widgets',
      description: 'Get all widgets from a dashboard with their details',
      inputSchema: {
        id: z.number().optional(),
        slug: z.string().optional(),
      },
    },
    async ({ id, slug }) => {
      try {
        if (!id && !slug) {
          throw new Error('Either id or slug must be provided');
        }

        const dashboard = id 
          ? await client.getDashboard(id)
          : await client.getDashboardBySlug(slug!);

        const widgets = dashboard.widgets.map(widget => ({
          id: widget.id,
          width: widget.width,
          options: widget.options,
          text: widget.text,
          visualization_id: widget.visualization_id,
          created_at: widget.created_at,
          updated_at: widget.updated_at,
        }));

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                dashboard_id: dashboard.id,
                dashboard_name: dashboard.name,
                widgets_count: widgets.length,
                widgets: widgets,
              }, null, 2),
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Error getting dashboard widgets: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  server.registerTool(
    'get_dashboard_summary',
    {
      title: 'Get Dashboard Summary',
      description: 'Get a summary of dashboard metrics and information',
      inputSchema: {
        id: z.number().optional(),
        slug: z.string().optional(),
      },
    },
    async ({ id, slug }) => {
      try {
        if (!id && !slug) {
          throw new Error('Either id or slug must be provided');
        }

        const dashboard = id 
          ? await client.getDashboard(id)
          : await client.getDashboardBySlug(slug!);

        const widgetTypes = dashboard.widgets.reduce((acc, widget) => {
          const type = widget.text ? 'text' : 'visualization';
          acc[type] = (acc[type] || 0) + 1;
          return acc;
        }, {} as Record<string, number>);

        const summary = {
          id: dashboard.id,
          name: dashboard.name,
          slug: dashboard.slug,
          created_at: dashboard.created_at,
          updated_at: dashboard.updated_at,
          is_archived: dashboard.is_archived,
          is_draft: dashboard.is_draft,
          dashboard_filters_enabled: dashboard.dashboard_filters_enabled,
          tags: dashboard.tags || [],
          widget_count: dashboard.widgets.length,
          widget_types: widgetTypes,
          public_url: dashboard.public_url,
          can_edit: dashboard.can_edit,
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
              text: `Error getting dashboard summary: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );
}