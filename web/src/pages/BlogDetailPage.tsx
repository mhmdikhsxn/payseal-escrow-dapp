import { Link, useParams } from '@tanstack/react-router';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowUpRight, BookOpen, Calendar, Clock } from 'lucide-react';
import { BLOG_ARTICLES } from '@/pages/BlogPage';

export function BlogDetailPage() {
  const { slug } = useParams({ from: '/blog/$slug' });
  const article = BLOG_ARTICLES.find((item) => item.slug === slug);

  if (!article) {
    return (
      <section className="max-w-2xl mx-auto py-14 space-y-5 text-center">
        <h1 className="text-2xl sm:text-3xl font-bold text-white">Article not found</h1>
        <p className="text-sm text-zinc-400">
          The article you are looking for does not exist or may have been moved.
        </p>
        <Link
          to="/blog"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-black text-xs font-semibold hover:bg-zinc-200 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Blog</span>
        </Link>
      </section>
    );
  }

  const related = BLOG_ARTICLES.filter((item) => item.slug !== article.slug).slice(0, 2);

  return (
    <motion.article
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="max-w-3xl mx-auto py-4 sm:py-8 space-y-10"
    >
      <Link
        to="/blog"
        className="inline-flex items-center gap-2 text-xs font-medium text-zinc-400 hover:text-white transition"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to all articles</span>
      </Link>

      <header className="space-y-4 border-b border-white/10 pb-8">
        <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
          <span className="px-2.5 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/25 text-blue-300">
            {article.category}
          </span>
          <span className="text-zinc-500 inline-flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" />
            {article.date}
          </span>
          <span className="text-zinc-500 inline-flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            {article.readTime}
          </span>
        </div>

        <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-white leading-tight">
          {article.title}
        </h1>

        <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
          {article.excerpt}
        </p>
      </header>

      <div className="space-y-8">
        {article.sections.map((sec) => (
          <section key={sec.heading} className="space-y-2.5">
            <h2 className="text-lg sm:text-xl font-semibold text-white">
              {sec.heading}
            </h2>
            <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
              {sec.body}
            </p>
          </section>
        ))}
      </div>

      {/* More Articles */}
      <footer className="pt-8 border-t border-white/10 space-y-4">
        <div className="text-xs font-mono uppercase tracking-wider text-zinc-500">
          More from Payseal.Fi Editorial
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {related.map((item) => (
            <Link
              key={item.slug}
              to="/blog/$slug"
              params={{ slug: item.slug }}
              className="glass-card rounded-2xl p-4 hover:border-white/25 transition group space-y-2"
            >
              <div className="flex items-center justify-between text-[11px] font-mono text-zinc-500">
                <span className="text-blue-400">{item.category}</span>
                <span>{item.readTime}</span>
              </div>
              <div className="text-sm font-semibold text-white group-hover:text-blue-400 transition line-clamp-2">
                {item.title}
              </div>
              <div className="inline-flex items-center gap-1 text-xs text-zinc-300 group-hover:text-white pt-1">
                <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
                <span>Read Article</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </div>
            </Link>
          ))}
        </div>
      </footer>
    </motion.article>
  );
}
