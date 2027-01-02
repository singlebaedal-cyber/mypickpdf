import { getAllNewsArticles } from "@/lib/news-articles";
import NewsHubClient from "@/components/NewsHubClient";

export default function NewsHubPage() {
  const articles = getAllNewsArticles();
  return <NewsHubClient articles={articles} />;
}
