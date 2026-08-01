export interface GitHubUser {
  login: string;
  name: string | null;
  bio: string | null;
  avatar_url: string;
  public_repos: number;
  followers: number;
  following: number;
  html_url: string;
  location: string | null;
  company: string | null;
  blog: string;
  created_at: string;
}

export interface GitHubRepo {
  id: number;
  name: string;
  description: string | null;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
  html_url: string;
  updated_at: string;
  topics: string[];
}

export interface GitHubCommit {
  sha: string;
  commit: {
    message: string;
    author: {
      name: string;
      date: string;
    };
  };
}

export interface GitHubTreeItem {
  path: string;
  type: string;
}

export interface ComparedUser {
  user: GitHubUser;
  repos: GitHubRepo[];
  averageCommitsPerRepo: number;
}

export interface ComparisonResult {
  first: ComparedUser;
  second: ComparedUser;
}
