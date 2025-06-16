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

// For yarn-tracker
export interface Yarn {
  id: number;
  name: string;
  image: string | null;
  weight: number;
  colour: Colour;
  material: Material;
  created_at: string;
  uid: string;
}

export enum Colour {
  Red = 'Red',
  Orange = 'Orange',
  Yellow = 'Yellow',
  Green = 'Green',
  Blue = 'Blue',
  Purple = 'Purple',
  White = 'White',
  Black = 'Black',
  Grey = 'Grey',
  Pink = 'Pink',
  Brown = 'Brown'
}

export enum Material {
  Acrylic = 'Acrylic',
  Cotton = 'Cotton',
  Wool = 'Wool'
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

export interface Notification {
  id: string;
  receiver_id: string;
  sender_id: string;
  noti_type: string;
  yarn_id: number;
}