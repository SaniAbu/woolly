export interface Project {
  id: number;
  name: string;
  created_at: string;
  image: string | null;
  uid: string | null;
  is_finished: boolean;
}

export interface Section {
  id: number;
  name: string;
  total_rows: number;
  curr_rows: number;
  created_at: string;
  pid: number;
}

export interface User {
  id: string;
  // Add any other necessary properties
}

export interface Log {
  id: number;
  proj_id: number;
  created_at: string;
  image: string | null;
  rows: [string, number][];
  description: string;
}

export interface Profile {
  id: string;
  updated_at: string;
  username: string;
  avatar_url: string | null;
  bio: string;
  knitter: boolean;
  crocheter: boolean;
}