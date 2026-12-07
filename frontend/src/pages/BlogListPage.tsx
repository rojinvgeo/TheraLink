import type { ReactNode } from 'react';
import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Calendar, ArrowRight, RefreshCw, AlertTriangle, FileText } from 'lucide-react';
import { Badge, Card, Button, Alert } from '../components/ui';
import { getBlogArticles } from '../api/content';
import type { BlogArticle } from '../api/content';

function formatArticleDate(iso?: string): string {
  if (!iso) return 'Recent';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Recent';
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function BlogListPage(): ReactNode {
  const navigate = useNavigate();
  const [articles, setArticles] = useState<BlogArticle[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadArticles = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getBlogArticles();
      setArticles(data);
    } catch {
      setError('Unable to load blog articles right now.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadArticles();
  }, [loadArticles]);

  const categories = Array.from(new Set(articles.map((a) => a.category).filter(Boolean))).sort();
  const visibleArticles = selectedCategory
    ? articles.filter((a) => a.category === selectedCategory)
    : articles;

  return (
    <div className="flex flex-col gap-10">
      <section className="border-b border-border-base pb-8">
        <Badge variant="teal" icon={<BookOpen size={12} />}>
          Career Resources
        </Badge>
        <h1 className="font-display text-4xl font-bold text-slate-900 mt-3 mb-3">
          Blog &amp; Therapy Career Articles
        </h1>
        <p className="text-slate-600 max-w-2xl text-base leading-relaxed">
          Guides, placement advice, and industry insights for therapists, clinical leaders, and partner centres.
        </p>
      </section>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-12 gap-4">
          <RefreshCw className="animate-spin text-brand-blue" size={30} />
          <p className="text-slate-600 text-sm">Loading articles...</p>
        </div>
      ) : error ? (
        <div className="max-w-xl mx-auto flex flex-col gap-4">
          <Alert
            variant="error"
            title="Connection Error"
            icon={<AlertTriangle size={20} />}
            description={error}
          />
          <div className="flex justify-center">
            <Button variant="outline" onClick={loadArticles} icon={<RefreshCw size={16} />}>
              Try Again
            </Button>
          </div>
        </div>
      ) : articles.length === 0 ? (
        <Card className="flex flex-col items-center text-center p-12 max-w-2xl mx-auto border border-dashed border-slate-200 bg-slate-50/50 rounded-2xl">
          <div className="text-slate-400 bg-slate-100 w-16 h-16 rounded-full flex items-center justify-center mb-5">
            <FileText size={30} />
          </div>
          <h2 className="font-display text-2xl font-bold text-slate-900 mb-3">
            No articles published yet.
          </h2>
          <p className="text-slate-600 max-w-md leading-relaxed mb-7">
            Our editorial team is preparing therapy career guides and placement insights. Meanwhile, explore active vacancies or join our career network.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button variant="primary" onClick={() => navigate('/vacancies')}>
              Browse Vacancies
            </Button>
            <Button variant="outline" onClick={() => navigate('/career-network')}>
              Explore Career Network
            </Button>
          </div>
        </Card>
      ) : (
        <div className="flex flex-col gap-6">
          {categories.length > 1 && (
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter articles by category">
              <Button
                variant={selectedCategory === '' ? 'primary' : 'outline'}
                size="sm"
                onClick={() => setSelectedCategory('')}
              >
                All
              </Button>
              {categories.map((cat) => (
                <Button
                  key={cat}
                  variant={selectedCategory === cat ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat}
                </Button>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleArticles.map((article) => (
              <Card
                key={article.id}
                hoverable
                onClick={() => navigate(`/blog/${article.slug}`)}
                className="flex flex-col justify-between h-full bg-white border border-slate-200 rounded-2xl p-6 cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <Badge variant="teal">{article.category}</Badge>
                    <span className="text-xs text-slate-500 inline-flex items-center gap-1">
                      <Calendar size={12} />
                      {formatArticleDate(article.publishedAt || article.createdAt)}
                    </span>
                  </div>
                  <h2 className="font-display text-xl font-bold text-slate-900 leading-snug">
                    {article.title}
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed mb-4">
                    {article.summary}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 text-sm font-semibold text-brand-blue inline-flex items-center gap-1.5">
                  <span>Read Article</span>
                  <ArrowRight size={15} />
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
