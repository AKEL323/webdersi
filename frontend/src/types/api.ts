export type Category =
  | "Seminer"
  | "Atölye"
  | "Söyleşi"
  | "Yarışma";

export interface CampusEvent {
  _id: string;
  owner: string;
  title: string;
  category: Category;
  capacity: number;
  date: string;
  time: string;
  location: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export type EventPayload = Pick<
  CampusEvent,
  | "title"
  | "category"
  | "capacity"
  | "date"
  | "time"
  | "location"
  | "description"
>;

export interface User {
  _id: string;
  name: string;
  email: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}