export interface RedashQuery {
  id: number;
  name: string;
  description?: string;
  query: string;
  data_source_id: number;
  user_id: number;
  created_at: string;
  updated_at: string;
  is_archived: boolean;
  is_draft: boolean;
  schedule?: {
    interval: number;
    until?: string;
    day_of_week?: string;
    time?: string;
  };
  options: {
    parameters?: Array<{
      name: string;
      type: string;
      value?: any;
      title?: string;
    }>;
  };
  latest_query_data_id?: number;
  visualizations: RedashVisualization[];
  can_edit: boolean;
  tags?: string[];
}

export interface RedashVisualization {
  id: number;
  type: string;
  name: string;
  description?: string;
  options: Record<string, any>;
  query_id: number;
  created_at: string;
  updated_at: string;
}

export interface RedashDashboard {
  id: number;
  name: string;
  slug: string;
  user_id: number;
  layout: Array<{
    id: string;
    x: number;
    y: number;
    w: number;
    h: number;
    minW?: number;
    maxW?: number;
    minH?: number;
    maxH?: number;
    moved?: boolean;
    static?: boolean;
  }>;
  dashboard_filters_enabled: boolean;
  is_archived: boolean;
  is_draft: boolean;
  tags?: string[];
  created_at: string;
  updated_at: string;
  widgets: RedashWidget[];
  can_edit: boolean;
  public_url?: string;
  api_key?: string;
}

export interface RedashWidget {
  id: number;
  width: number;
  options: {
    parameterMappings?: Record<string, any>;
    isHidden?: boolean;
    position?: {
      autoHeight: boolean;
      sizeX: number;
      sizeY: number;
      maxSizeY: number;
      maxSizeX: number;
      minSizeY: number;
      minSizeX: number;
      col: number;
      row: number;
    };
  };
  dashboard_id: number;
  text?: string;
  visualization_id?: number;
  created_at: string;
  updated_at: string;
}

export interface RedashDataSource {
  id: number;
  name: string;
  type: string;
  syntax: string;
  paused: number;
  pause_reason?: string;
  queue_name: string;
  scheduled_queue_name: string;
  groups: Array<{
    id: number;
    name: string;
  }>;
  options: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface RedashQueryResult {
  id: number;
  query_hash: string;
  query: string;
  data: {
    columns: Array<{
      name: string;
      friendly_name: string;
      type: string;
    }>;
    rows: Array<Record<string, any>>;
  };
  data_source_id: number;
  runtime: number;
  retrieved_at: string;
}

export interface RedashUser {
  id: number;
  name: string;
  email: string;
  profile_image_url?: string;
  groups: Array<{
    id: number;
    name: string;
  }>;
  updated_at: string;
  created_at: string;
  disabled_at?: string;
  is_disabled: boolean;
  active_at: string;
  is_email_verified: boolean;
}

export interface RedashApiResponse<T> {
  count: number;
  page: number;
  page_size: number;
  results: T[];
}