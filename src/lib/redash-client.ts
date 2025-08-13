import axios, { AxiosInstance, AxiosResponse } from 'axios';
import {
  RedashQuery,
  RedashDashboard,
  RedashDataSource,
  RedashQueryResult,
  RedashUser,
  RedashApiResponse
} from '../types/redash.js';

export class RedashClient {
  private client: AxiosInstance;
  private baseUrl: string;
  private apiKey: string;

  constructor(baseUrl: string, apiKey: string) {
    this.baseUrl = baseUrl.replace(/\/$/, '');
    this.apiKey = apiKey;
    
    this.client = axios.create({
      baseURL: `${this.baseUrl}/api`,
      headers: {
        'Authorization': `Key ${apiKey}`,
        'Content-Type': 'application/json',
      },
      timeout: 30000,
    });
  }

  async getQueries(page = 1, pageSize = 25, search?: string): Promise<RedashApiResponse<RedashQuery>> {
    const params = new URLSearchParams({
      page: page.toString(),
      page_size: pageSize.toString(),
    });
    
    if (search) {
      params.append('q', search);
    }

    const response: AxiosResponse<RedashApiResponse<RedashQuery>> = await this.client.get(`/queries?${params}`);
    return response.data;
  }

  async getQuery(id: number): Promise<RedashQuery> {
    const response: AxiosResponse<RedashQuery> = await this.client.get(`/queries/${id}`);
    return response.data;
  }

  async createQuery(
    name: string,
    query: string,
    dataSourceId: number,
    description?: string,
    tags?: string[]
  ): Promise<RedashQuery> {
    const payload = {
      name,
      query,
      data_source_id: dataSourceId,
      description,
      tags,
    };

    const response: AxiosResponse<RedashQuery> = await this.client.post('/queries', payload);
    return response.data;
  }

  async updateQuery(id: number, updates: Partial<RedashQuery>): Promise<RedashQuery> {
    const response: AxiosResponse<RedashQuery> = await this.client.post(`/queries/${id}`, updates);
    return response.data;
  }

  async executeQuery(id: number, parameters?: Record<string, any>): Promise<{ job: { id: string } }> {
    const payload = parameters ? { parameters } : {};
    const response = await this.client.post(`/queries/${id}/results`, payload);
    return response.data;
  }

  async getQueryResult(queryId: number, jobId?: string): Promise<RedashQueryResult> {
    const url = jobId ? `/queries/${queryId}/results/${jobId}` : `/queries/${queryId}/results`;
    const response: AxiosResponse<RedashQueryResult> = await this.client.get(url);
    return response.data;
  }

  async getDashboards(page = 1, pageSize = 25, search?: string): Promise<RedashApiResponse<RedashDashboard>> {
    const params = new URLSearchParams({
      page: page.toString(),
      page_size: pageSize.toString(),
    });
    
    if (search) {
      params.append('q', search);
    }

    const response: AxiosResponse<RedashApiResponse<RedashDashboard>> = await this.client.get(`/dashboards?${params}`);
    return response.data;
  }

  async getDashboard(id: number): Promise<RedashDashboard> {
    const response: AxiosResponse<RedashDashboard> = await this.client.get(`/dashboards/${id}`);
    return response.data;
  }

  async getDashboardBySlug(slug: string): Promise<RedashDashboard> {
    const response: AxiosResponse<RedashDashboard> = await this.client.get(`/dashboards/${slug}`);
    return response.data;
  }

  async createDashboard(name: string, tags?: string[]): Promise<RedashDashboard> {
    const payload = { name, tags };
    const response: AxiosResponse<RedashDashboard> = await this.client.post('/dashboards', payload);
    return response.data;
  }

  async updateDashboard(id: number, updates: Partial<RedashDashboard>): Promise<RedashDashboard> {
    const response: AxiosResponse<RedashDashboard> = await this.client.post(`/dashboards/${id}`, updates);
    return response.data;
  }

  async getDataSources(): Promise<RedashDataSource[]> {
    const response: AxiosResponse<RedashDataSource[]> = await this.client.get('/data_sources');
    return response.data;
  }

  async getDataSource(id: number): Promise<RedashDataSource> {
    const response: AxiosResponse<RedashDataSource> = await this.client.get(`/data_sources/${id}`);
    return response.data;
  }

  async createDataSource(type: string, name: string, options: Record<string, any>): Promise<RedashDataSource> {
    const payload = { type, name, options };
    const response: AxiosResponse<RedashDataSource> = await this.client.post('/data_sources', payload);
    return response.data;
  }

  async updateDataSource(id: number, updates: Partial<RedashDataSource>): Promise<RedashDataSource> {
    const response: AxiosResponse<RedashDataSource> = await this.client.post(`/data_sources/${id}`, updates);
    return response.data;
  }

  async deleteDataSource(id: number): Promise<void> {
    await this.client.delete(`/data_sources/${id}`);
  }

  async testDataSource(id: number): Promise<{ ok: boolean; message?: string }> {
    const response = await this.client.post(`/data_sources/${id}/test`);
    return response.data;
  }

  async getUsers(page = 1, pageSize = 25): Promise<RedashApiResponse<RedashUser>> {
    const params = new URLSearchParams({
      page: page.toString(),
      page_size: pageSize.toString(),
    });

    const response: AxiosResponse<RedashApiResponse<RedashUser>> = await this.client.get(`/users?${params}`);
    return response.data;
  }

  async getCurrentUser(): Promise<RedashUser> {
    const response: AxiosResponse<RedashUser> = await this.client.get('/users/me');
    return response.data;
  }

  async health(): Promise<{ status: string }> {
    try {
      const response = await this.client.get('/status.json');
      return { status: 'healthy' };
    } catch (error) {
      return { status: 'unhealthy' };
    }
  }
}