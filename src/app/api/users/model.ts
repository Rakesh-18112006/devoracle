// A simple in-memory model just for demonstration. In practice, use a database.
export interface User {
  id: string;
  name: string;
  email: string;
}

export const users: User[] = [];
