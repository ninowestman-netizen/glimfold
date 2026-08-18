export interface Glim {
  id: string;
  title: string;
  body: string;
  folded: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateGlimInput {
  title: string;
  body?: string;
}

export interface UpdateGlimInput {
  title?: string;
  body?: string;
  folded?: boolean;
}
