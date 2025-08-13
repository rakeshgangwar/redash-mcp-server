#!/usr/bin/env node

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import * as dotenv from 'dotenv';
import { RedashClient } from './lib/redash-client.js';
import { registerQueryTools } from './tools/query-tools.js';
import { registerDashboardTools } from './tools/dashboard-tools.js';
import { registerDataSourceTools } from './tools/datasource-tools.js';
import { registerUserTools } from './tools/user-tools.js';

// Load environment variables
dotenv.config();

// Configuration
const config = {
  redashUrl: process.env.REDASH_URL || 'http://localhost:5000',
  apiKey: process.env.REDASH_API_KEY,
  username: process.env.REDASH_USERNAME,
  password: process.env.REDASH_PASSWORD,
};

// Validate configuration
if (!config.apiKey) {
  console.error('Error: REDASH_API_KEY environment variable is required');
  process.exit(1);
}

// Create MCP server
const server = new McpServer({
  name: 'redash-mcp-server',
  version: '1.0.0',
});

// Initialize Redash client
const redashClient = new RedashClient(config.redashUrl, config.apiKey);

// Register all tools
registerQueryTools(server, redashClient);
registerDashboardTools(server, redashClient);
registerDataSourceTools(server, redashClient);
registerUserTools(server, redashClient);

// Error handling will be done in the transport connection

process.on('SIGINT', async () => {
  await server.close();
  process.exit(0);
});

// Start server
async function main() {
  try {
    // Test connection
    console.error('Testing Redash connection...');
    const health = await redashClient.health();
    console.error(`Redash connection status: ${health.status}`);
    
    if (health.status === 'healthy') {
      const user = await redashClient.getCurrentUser();
      console.error(`Connected as: ${user.name} (${user.email})`);
    }

    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error('Redash MCP server running on stdio');
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Handle uncaught errors
process.on('uncaughtException', (error) => {
  console.error('Uncaught exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((error) => {
    console.error('Server error:', error);
    process.exit(1);
  });
}