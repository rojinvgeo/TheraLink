import { useEffect, useState } from 'react';
import {
  getAdminBlogs,
  createAdminBlog,
  updateAdminBlog,
  deleteAdminBlog,
  getAdminFAQs,
  createAdminFAQ,
  updateAdminFAQ,
  deleteAdminFAQ,
  getAdminTestimonials,
  createAdminTestimonial,
  updateAdminTestimonial,
  deleteAdminTestimonial,
  getAdminAnnouncements,
  createAdminAnnouncement,
  updateAdminAnnouncement,
  deleteAdminAnnouncement,
  type AdminBlogArticle,
  type AdminFAQ,
  type AdminTestimonial,
  type AdminAnnouncement,
} from '@/api/admin';
import { Button } from '@/components/ui/Button';

type CmsSection = 'blogs' | 'faqs' | 'testimonials' | 'announcements';

export function AdminCmsPanel() {
  const [section, setSection] = useState<CmsSection>('blogs');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [blogs, setBlogs] = useState<AdminBlogArticle[]>([]);
  const [faqs, setFaqs] = useState<AdminFAQ[]>([]);
  const [testimonials, setTestimonials] = useState<AdminTestimonial[]>([]);
  const [announcements, setAnnouncements] = useState<AdminAnnouncement[]>([]);

  const [blogForm, setBlogForm] = useState({
    id: '',
    title: '',
    slug: '',
    category: 'Career Advice',
    summary: '',
    content: '',
    is_published: true,
  });

  const [faqForm, setFaqForm] = useState({
    id: '',
    category: 'therapists' as 'therapists' | 'centres' | 'partners',
    question: '',
    answer: '',
    display_order: 0,
    is_published: true,
  });

  const [testimonialForm, setTestimonialForm] = useState({
    id: '',
    name: '',
    role: '',
    quote: '',
    display_order: 0,
    is_approved: true,
  });

  const [announcementForm, setAnnouncementForm] = useState({
    id: '',
    title: '',
    message: '',
    badge: 'Update',
    link_url: '',
    display_order: 0,
    is_published: true,
  });

  const loadSection = (target: CmsSection) => {
    setError(null);
    if (target === 'blogs') {
      getAdminBlogs().then(setBlogs).catch((e) => setError(e.message || 'Failed to load blogs'));
    } else if (target === 'faqs') {
      getAdminFAQs().then(setFaqs).catch((e) => setError(e.message || 'Failed to load FAQs'));
    } else if (target === 'testimonials') {
      getAdminTestimonials().then(setTestimonials).catch((e) => setError(e.message || 'Failed to load testimonials'));
    } else {
      getAdminAnnouncements().then(setAnnouncements).catch((e) => setError(e.message || 'Failed to load announcements'));
    }
  };

  useEffect(() => {
    loadSection(section);
  }, [section]);

  const handleSaveBlog = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setError(null);
    try {
      const payload = {
        title: blogForm.title.trim(),
        ...(blogForm.slug.trim() ? { slug: blogForm.slug.trim() } : {}),
        category: blogForm.category.trim() || 'General',
        summary: blogForm.summary.trim(),
        content: blogForm.content.trim(),
        is_published: blogForm.is_published,
      };
      if (blogForm.id) {
        const updated = await updateAdminBlog(blogForm.id, payload);
        setBlogs((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
        setFeedback(`Updated blog "${updated.title}".`);
      } else {
        const created = await createAdminBlog(payload);
        setBlogs((prev) => [created, ...prev]);
        setFeedback(`Created blog "${created.title}".`);
      }
      setBlogForm({ id: '', title: '', slug: '', category: 'Career Advice', summary: '', content: '', is_published: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save blog article.');
    }
  };

  const handleSaveFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setError(null);
    try {
      const payload = {
        category: faqForm.category,
        question: faqForm.question.trim(),
        answer: faqForm.answer.trim(),
        display_order: Number(faqForm.display_order) || 0,
        is_published: faqForm.is_published,
      };
      if (faqForm.id) {
        const updated = await updateAdminFAQ(faqForm.id, payload);
        setFaqs((prev) => prev.map((f) => (f.id === updated.id ? updated : f)));
        setFeedback('FAQ updated.');
      } else {
        const created = await createAdminFAQ(payload);
        setFaqs((prev) => [created, ...prev]);
        setFeedback('FAQ created.');
      }
      setFaqForm({ id: '', category: 'therapists', question: '', answer: '', display_order: 0, is_published: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save FAQ.');
    }
  };

  const handleSaveTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setError(null);
    try {
      const payload = {
        name: testimonialForm.name.trim(),
        role: testimonialForm.role.trim(),
        quote: testimonialForm.quote.trim(),
        display_order: Number(testimonialForm.display_order) || 0,
        is_approved: testimonialForm.is_approved,
      };
      if (testimonialForm.id) {
        const updated = await updateAdminTestimonial(testimonialForm.id, payload);
        setTestimonials((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
        setFeedback(`Updated testimonial by ${updated.name}.`);
      } else {
        const created = await createAdminTestimonial(payload);
        setTestimonials((prev) => [created, ...prev]);
        setFeedback(`Added testimonial by ${created.name}.`);
      }
      setTestimonialForm({ id: '', name: '', role: '', quote: '', display_order: 0, is_approved: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save testimonial.');
    }
  };

  const handleSaveAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setError(null);
    try {
      const payload = {
        title: announcementForm.title.trim(),
        message: announcementForm.message.trim(),
        badge: announcementForm.badge.trim() || 'Update',
        link_url: announcementForm.link_url.trim(),
        display_order: Number(announcementForm.display_order) || 0,
        is_published: announcementForm.is_published,
      };
      if (announcementForm.id) {
        const updated = await updateAdminAnnouncement(announcementForm.id, payload);
        setAnnouncements((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
        setFeedback(`Updated announcement "${updated.title}".`);
      } else {
        const created = await createAdminAnnouncement(payload);
        setAnnouncements((prev) => [created, ...prev]);
        setFeedback(`Created announcement "${created.title}".`);
      }
      setAnnouncementForm({ id: '', title: '', message: '', badge: 'Update', link_url: '', display_order: 0, is_published: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save announcement.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div>
        <h2 style={{ fontSize: '24px', fontWeight: 700, color: '#0f172a', margin: 0 }}>
          Website Content Management
        </h2>
        <p style={{ color: '#64748b', margin: '4px 0 0', fontSize: '14px' }}>
          Manage Blog Articles, FAQs, Testimonials, and Announcements. Published items go live immediately.
        </p>
      </div>

      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {([
          ['blogs', 'Blog Articles'],
          ['faqs', 'FAQs'],
          ['testimonials', 'Testimonials'],
          ['announcements', 'Announcements'],
        ] as const).map(([key, label]) => (
          <Button
            key={key}
            type="button"
            variant={section === key ? 'primary' : 'outline'}
            onClick={() => setSection(key)}
          >
            {label}
          </Button>
        ))}
      </div>

      {feedback && (
        <div style={{ padding: '10px 14px', borderRadius: '8px', background: '#ecfdf5', color: '#065f46', fontSize: '14px' }}>
          {feedback}
        </div>
      )}
      {error && (
        <div style={{ padding: '10px 14px', borderRadius: '8px', background: '#fef2f2', color: '#991b1b', fontSize: '14px' }}>
          {error}
        </div>
      )}

      {section === 'blogs' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <form onSubmit={handleSaveBlog} style={{ background: '#fff', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'grid', gap: '12px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
              <input
                required
                placeholder="Blog title"
                value={blogForm.title}
                onChange={(e) => setBlogForm((f) => ({ ...f, title: e.target.value }))}
                style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              />
              <input
                placeholder="Slug (optional)"
                value={blogForm.slug}
                onChange={(e) => setBlogForm((f) => ({ ...f, slug: e.target.value }))}
                style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              />
              <input
                required
                placeholder="Category"
                value={blogForm.category}
                onChange={(e) => setBlogForm((f) => ({ ...f, category: e.target.value }))}
                style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              />
            </div>
            <input
              required
              placeholder="Short summary"
              value={blogForm.summary}
              onChange={(e) => setBlogForm((f) => ({ ...f, summary: e.target.value }))}
              style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
            />
            <textarea
              required
              rows={3}
              placeholder="Full article content"
              value={blogForm.content}
              onChange={(e) => setBlogForm((f) => ({ ...f, content: e.target.value }))}
              style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
                <input
                  type="checkbox"
                  checked={blogForm.is_published}
                  onChange={(e) => setBlogForm((f) => ({ ...f, is_published: e.target.checked }))}
                />
                Published on public site
              </label>
              <div style={{ display: 'flex', gap: '8px' }}>
                {blogForm.id && (
                  <Button type="button" variant="outline" onClick={() => setBlogForm({ id: '', title: '', slug: '', category: 'Career Advice', summary: '', content: '', is_published: true })}>
                    Cancel Edit
                  </Button>
                )}
                <Button type="submit">{blogForm.id ? 'Update Article' : 'Publish Article'}</Button>
              </div>
            </div>
          </form>

          <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
            {blogs.length === 0 ? (
              <p style={{ padding: '20px', color: '#64748b', margin: 0 }}>No blog articles yet.</p>
            ) : (
              blogs.map((b) => (
                <div key={b.id} style={{ padding: '14px 16px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                  <div>
                    <div style={{ fontWeight: 600, color: '#0f172a' }}>{b.title}</div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>
                      {b.category} · /{b.slug} · {b.is_published ? 'Published' : 'Draft'}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => updateAdminBlog(b.id, { is_published: !b.is_published }).then((u) => setBlogs((p) => p.map((x) => (x.id === u.id ? u : x))))}
                    >
                      {b.is_published ? 'Unpublish' : 'Publish'}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setBlogForm({ id: b.id, title: b.title, slug: b.slug, category: b.category, summary: b.summary, content: b.content, is_published: b.is_published })}
                    >
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => deleteAdminBlog(b.id).then(() => setBlogs((p) => p.filter((x) => x.id !== b.id)))}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {section === 'faqs' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <form onSubmit={handleSaveFaq} style={{ background: '#fff', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'grid', gap: '12px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '180px 1fr 120px', gap: '12px' }}>
              <select
                value={faqForm.category}
                onChange={(e) => setFaqForm((f) => ({ ...f, category: e.target.value as 'therapists' | 'centres' | 'partners' }))}
                style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              >
                <option value="therapists">Therapists</option>
                <option value="centres">Centres</option>
                <option value="partners">Partners</option>
              </select>
              <input
                required
                placeholder="FAQ question"
                value={faqForm.question}
                onChange={(e) => setFaqForm((f) => ({ ...f, question: e.target.value }))}
                style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              />
              <input
                type="number"
                placeholder="Order"
                value={faqForm.display_order}
                onChange={(e) => setFaqForm((f) => ({ ...f, display_order: Number(e.target.value) }))}
                style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              />
            </div>
            <textarea
              required
              rows={2}
              placeholder="FAQ answer"
              value={faqForm.answer}
              onChange={(e) => setFaqForm((f) => ({ ...f, answer: e.target.value }))}
              style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
                <input
                  type="checkbox"
                  checked={faqForm.is_published}
                  onChange={(e) => setFaqForm((f) => ({ ...f, is_published: e.target.checked }))}
                />
                Published
              </label>
              <Button type="submit">{faqForm.id ? 'Update FAQ' : 'Add FAQ'}</Button>
            </div>
          </form>

          <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
            {faqs.map((f) => (
              <div key={f.id} style={{ padding: '14px 16px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
                <div>
                  <div style={{ fontWeight: 600 }}>{f.question}</div>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>{f.category} · {f.is_published ? 'Published' : 'Hidden'}</div>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <Button size="sm" variant="outline" onClick={() => setFaqForm({ id: f.id, category: f.category, question: f.question, answer: f.answer, display_order: f.display_order, is_published: f.is_published })}>
                    Edit
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => deleteAdminFAQ(f.id).then(() => setFaqs((p) => p.filter((x) => x.id !== f.id)))}>
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {section === 'testimonials' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <form onSubmit={handleSaveTestimonial} style={{ background: '#fff', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'grid', gap: '12px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 120px', gap: '12px' }}>
              <input
                required
                placeholder="Author name"
                value={testimonialForm.name}
                onChange={(e) => setTestimonialForm((f) => ({ ...f, name: e.target.value }))}
                style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              />
              <input
                required
                placeholder="Role / Centre"
                value={testimonialForm.role}
                onChange={(e) => setTestimonialForm((f) => ({ ...f, role: e.target.value }))}
                style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              />
              <input
                type="number"
                placeholder="Order"
                value={testimonialForm.display_order}
                onChange={(e) => setTestimonialForm((f) => ({ ...f, display_order: Number(e.target.value) }))}
                style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              />
            </div>
            <textarea
              required
              rows={2}
              placeholder="Testimonial quote"
              value={testimonialForm.quote}
              onChange={(e) => setTestimonialForm((f) => ({ ...f, quote: e.target.value }))}
              style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
                <input
                  type="checkbox"
                  checked={testimonialForm.is_approved}
                  onChange={(e) => setTestimonialForm((f) => ({ ...f, is_approved: e.target.checked }))}
                />
                Approved for public site
              </label>
              <Button type="submit">{testimonialForm.id ? 'Update Testimonial' : 'Add Testimonial'}</Button>
            </div>
          </form>

          <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
            {testimonials.map((t) => (
              <div key={t.id} style={{ padding: '14px 16px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
                <div>
                  <div style={{ fontWeight: 600 }}>{t.name} ({t.role})</div>
                  <div style={{ fontSize: '13px', color: '#475569' }}>"{t.quote}"</div>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>{t.is_approved ? 'Approved' : 'Pending'}</div>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => updateAdminTestimonial(t.id, { is_approved: !t.is_approved }).then((u) => setTestimonials((p) => p.map((x) => (x.id === u.id ? u : x))))}
                  >
                    {t.is_approved ? 'Hide' : 'Approve'}
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => deleteAdminTestimonial(t.id).then(() => setTestimonials((p) => p.filter((x) => x.id !== t.id)))}>
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {section === 'announcements' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <form onSubmit={handleSaveAnnouncement} style={{ background: '#fff', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'grid', gap: '12px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 160px 1fr', gap: '12px' }}>
              <input
                required
                placeholder="Announcement title"
                value={announcementForm.title}
                onChange={(e) => setAnnouncementForm((f) => ({ ...f, title: e.target.value }))}
                style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              />
              <input
                placeholder="Badge (e.g. New)"
                value={announcementForm.badge}
                onChange={(e) => setAnnouncementForm((f) => ({ ...f, badge: e.target.value }))}
                style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              />
              <input
                placeholder="Link URL (optional)"
                value={announcementForm.link_url}
                onChange={(e) => setAnnouncementForm((f) => ({ ...f, link_url: e.target.value }))}
                style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              />
            </div>
            <textarea
              required
              rows={2}
              placeholder="Announcement message"
              value={announcementForm.message}
              onChange={(e) => setAnnouncementForm((f) => ({ ...f, message: e.target.value }))}
              style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
                <input
                  type="checkbox"
                  checked={announcementForm.is_published}
                  onChange={(e) => setAnnouncementForm((f) => ({ ...f, is_published: e.target.checked }))}
                />
                Published
              </label>
              <Button type="submit">{announcementForm.id ? 'Update Announcement' : 'Add Announcement'}</Button>
            </div>
          </form>

          <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
            {announcements.map((a) => (
              <div key={a.id} style={{ padding: '14px 16px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
                <div>
                  <div style={{ fontWeight: 600 }}>[{a.badge || 'Update'}] {a.title}</div>
                  <div style={{ fontSize: '13px', color: '#475569' }}>{a.message}</div>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>{a.is_published ? 'Published' : 'Draft'}</div>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => updateAdminAnnouncement(a.id, { is_published: !a.is_published }).then((u) => setAnnouncements((p) => p.map((x) => (x.id === u.id ? u : x))))}
                  >
                    {a.is_published ? 'Unpublish' : 'Publish'}
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => deleteAdminAnnouncement(a.id).then(() => setAnnouncements((p) => p.filter((x) => x.id !== a.id)))}>
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
