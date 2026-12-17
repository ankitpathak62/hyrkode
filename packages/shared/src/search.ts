export interface GlobalSearchResultItem {
  id: string;
  type: 'question' | 'coding' | 'company' | 'topic' | 'mock_test';
  title: string;
  subtitle: string;
  href: string;
  logoUrl?: string | null;
  brandColor?: string | null;
}

export interface GlobalSearchResponse {
  query: string;
  results: GlobalSearchResultItem[];
}
