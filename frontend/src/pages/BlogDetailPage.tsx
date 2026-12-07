import type { ReactNode } from 'react';
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar, RefreshCw, AlertTriangle } from 'lucide-react';
import { Badge, Button, Card, Alert } from '../components/ui';
import { getBlogArticle } from '../api/content';
import type { BlogArticle } from '../api/content';

function formatArticleDate(iso?: string): string {
  if (!iso) return 'Recent';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Recent';
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export default function BlogDetailPage(): ReactNode {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [article, setArticle] = useState<BlogArticle | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) {
      setError('Article not found.');
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    setError(null);
    getBlogArticle(slug)
      .then((data) => {
        if (!cancelled) setArticle(data);
      })
      .catch(() => {
        if (!cancelled) setError('Article not found or no longer published.');
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-4">
        <RefreshCw className="animate-spin text-brand-blue" size={30} />
        <p className="text-slate-600 text-sm">Loading article...</p>
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="max-w-xl mx-auto flex flex-col gap-5 py-8">
        <Alert
          variant="error"
          title="Article Unavailable"
          icon={<AlertTriangle size={20} />}
          description={error || 'Unable to find this article.'}
        />
        <div>
          <Button variant="outline" onClick={() => navigate('/blog')} icon={<ArrowLeft size={16} />}>
            Back to Blog
          </Button>
        </div>
      </div>
    );
  }

  const paragraphs = article.content
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <article className="max-w-3xl mx-auto flex flex-col gap-6">
      <div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate('/blog')}
          icon={<ArrowLeft size={15} />}
        >
          Back to Blog
        </Button>
      </div>

      <header className="border-b border-border-base pb-6 flex flex-col gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          <Badge variant="teal">{article.category}</Badge>
          <span className="text-xs text-slate-500 inline-flex items-center gap-1">
            <Calendar size={13} />
            {formatArticleDate(article.publishedAt || article.createdAt)}
          </span>
        </div>
        <h1 className="font-display text-3xl md:text-4xl font-bold text-slate-900 leading-tight">
          {article.title}
        </h1>
        <p className="text-lg text-slate-600 leading-relaxed">
          {article.summary}
        </p>
      </header>

      <Card className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 flex flex-col gap-4">
        {paragraphs.map((paragraph, idx) => (
          <p key={idx} className="text-slate-700 leading-relaxed whitespace-pre-line">
            {paragraph}
          </p>
        ))}
      </Card>
    </article>
  );
}
