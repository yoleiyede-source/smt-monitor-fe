import { ArrowLeft, Calendar, Clock, User, ArrowRight, TrendingUp, Search, Eye, MessageSquare } from 'lucide-react';
import { useState } from 'react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { ImageWithFallback } from './figma/ImageWithFallback';
import Navigation from './Navigation';
import Footer from './Footer';

interface BlogPageProps {
  onNavigate: (page: string, postId?: string) => void;
}

interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  image: string;
  category: string;
  author: string;
  date: string;
  readTime: string;
  featured?: boolean;
}

export default function BlogPage({ onNavigate }: BlogPageProps) {
  const blogPosts: BlogPost[] = [
    {
      id: '1',
      title: 'The Ultimate Guide to Social Media Monitoring in 2026',
      excerpt: 'Discover how AI-powered social media monitoring is revolutionizing brand management and customer engagement. Learn the strategies top brands use to stay ahead.',
      image: 'https://images.unsplash.com/photo-1676276375742-9e3d10e39d45?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzb2NpYWwlMjBtZWRpYSUyMGFuYWx5dGljcyUyMGRhc2hib2FyZHxlbnwxfHx8fDE3Njk4NDk0NzZ8MA&ixlib=rb-4.1.0&q=80&w=1080',
      category: 'Social Listening',
      author: 'Sarah Mitchell',
      date: 'January 28, 2026',
      readTime: '8 min read',
      featured: true,
    },
    {
      id: '2',
      title: 'How PR Agencies Are Scaling Revenue with Automated Monitoring',
      excerpt: 'Case study: How one agency increased client retention by 85% and monthly revenue by $50K using white-label monitoring services.',
      image: 'https://images.unsplash.com/photo-1622151835432-6e98c7118bcc?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxidXNpbmVzcyUyMHRlYW0lMjBtZWV0aW5nJTIwc3RyYXRlZ3l8ZW58MXx8fHwxNzY5ODE3MDQ4fDA&ixlib=rb-4.1.0&q=80&w=1080',
      category: 'For Agencies',
      author: 'Marcus Chen',
      date: 'January 25, 2026',
      readTime: '6 min read',
      featured: true,
    },
    {
      id: '3',
      title: 'Press Coverage That Matters: Tracking Your Media Impact',
      excerpt: 'Learn how to measure the real ROI of your press coverage and turn media mentions into actionable business insights.',
      image: 'https://images.unsplash.com/photo-1655720352145-cd7bbf26698a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxuZXdzJTIwbWVkaWElMjBqb3VybmFsaXNtfGVufDF8fHx8MTc2OTc1ODg2NHww&ixlib=rb-4.1.0&q=80&w=1080',
      category: 'Press Coverage',
      author: 'Emily Rodriguez',
      date: 'January 22, 2026',
      readTime: '5 min read',
    },
    {
      id: '4',
      title: 'Competitor Analysis: Stay One Step Ahead in 2026',
      excerpt: 'Master the art of competitive intelligence with real-time monitoring. Discover what your competitors are doing before they make headlines.',
      image: 'https://images.unsplash.com/photo-1622484409281-1eb2386ca053?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxQUiUyMHB1YmxpYyUyMHJlbGF0aW9ucyUyMHByb2Zlc3Npb25hbHxlbnwxfHx8fDE3Njk4NTY4NzV8MA&ixlib=rb-4.1.0&q=80&w=1080',
      category: 'Competitor Analysis',
      author: 'David Park',
      date: 'January 20, 2026',
      readTime: '7 min read',
    },
    {
      id: '5',
      title: 'Crisis Management: Detecting Issues Before They Explode',
      excerpt: 'Real-time alerts saved these brands from PR disasters. Learn the early warning signs and response strategies that work.',
      image: 'https://images.unsplash.com/photo-1682336869523-2c6859f781cb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkaWdpdGFsJTIwbWFya2V0aW5nJTIwd29ya3NwYWNlfGVufDF8fHx8MTc2OTgyNTg4M3ww&ixlib=rb-4.1.0&q=80&w=1080',
      category: 'Best Practices',
      author: 'Jennifer Wu',
      date: 'January 18, 2026',
      readTime: '9 min read',
    },
    {
      id: '6',
      title: 'Brand Reputation Management: A Complete Framework',
      excerpt: 'Build and protect your brand reputation with systematic monitoring, sentiment analysis, and proactive engagement strategies.',
      image: 'https://images.unsplash.com/photo-1766853297154-3dcb4d3b38f8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxicmFuZCUyMHJlcHV0YXRpb24lMjBtYW5hZ2VtZW50fGVufDF8fHx8MTc2OTg1Njg3NXww&ixlib=rb-4.1.0&q=80&w=1080',
      category: 'Brand Management',
      author: 'Alex Thompson',
      date: 'January 15, 2026',
      readTime: '10 min read',
    },
  ];

  const categories = ['All', 'Social Listening', 'For Agencies', 'Press Coverage', 'Competitor Analysis', 'Best Practices', 'Brand Management'];

  const [selectedCategory, setSelectedCategory] = useState('All');

  // Filter posts based on selected category
  const filteredPosts = selectedCategory === 'All' 
    ? blogPosts 
    : blogPosts.filter(post => post.category === selectedCategory);

  const featuredPosts = filteredPosts.filter(post => post.featured);
  const latestPosts = filteredPosts.filter(post => !post.featured);

  return (
    <div className="w-full bg-slate-50 dark:bg-[#0a1628] text-slate-800 dark:text-[#e2e8f0] overflow-hidden">
      {/* Subtle Background */}
      <div className="fixed inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-b from-slate-100 via-slate-50 to-slate-50 dark:from-[#0f2235] dark:via-[#0a1628] dark:to-[#0a1628]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(12,212,170,0.08),transparent_50%)]" />
      </div>

      <div className="relative z-10">
        <Navigation onNavigate={onNavigate} activePage="blog" />

        {/* Hero Section */}
        <section className="relative pt-32 pb-20 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-[rgba(12,212,170,0.05)] to-transparent"></div>
          <div className="max-w-7xl mx-auto px-6 relative z-10">
            <div className="text-center max-w-4xl mx-auto">
              <Badge className="mb-6 bg-[rgba(12,212,170,0.1)] text-[#0cd4aa] border-[rgba(12,212,170,0.3)] hover:bg-[rgba(12,212,170,0.15)]">
                <TrendingUp className="w-3 h-3 mr-2" />
                Latest Insights
              </Badge>
              <h1 className="text-5xl md:text-6xl font-bold text-slate-900 dark:text-white mb-6">
                SMT Monitor <span className="bg-gradient-to-r from-[#0cd4aa] to-[#06a885] bg-clip-text text-transparent">Blog</span>
              </h1>
              <p className="text-xl text-slate-500 dark:text-[#94a3b8] mb-8">
                Expert insights on media monitoring, social listening, and brand management strategies that drive results.
              </p>
            </div>
          </div>
        </section>

        {/* Category Filter */}
        <section className="relative py-8 border-b border-[rgba(12,212,170,0.1)]">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex flex-wrap justify-center gap-3">
              {categories.map((category) => (
                <Button
                  key={category}
                  variant="ghost"
                  className={`${
                    category === selectedCategory
                      ? 'bg-[rgba(12,212,170,0.1)] text-[#0cd4aa] border border-[rgba(12,212,170,0.3)]'
                      : 'text-slate-500 dark:text-[#94a3b8] hover:text-[#0cd4aa] hover:bg-[rgba(12,212,170,0.05)]'
                  } rounded-full`}
                  onClick={() => setSelectedCategory(category)}
                >
                  {category}
                </Button>
              ))}
            </div>
          </div>
        </section>

        {/* Featured Posts */}
        <section className="relative py-16">
          <div className="max-w-7xl mx-auto px-6">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-8 flex items-center gap-3">
              <Eye className="w-8 h-8 text-[#0cd4aa]" />
              Featured Articles
            </h2>
            <div className="grid md:grid-cols-2 gap-8 mb-16">
              {featuredPosts.map((post) => (
                <article 
                  key={post.id} 
                  className="group relative backdrop-blur-xl bg-white/70 dark:bg-[rgba(15,30,50,0.5)] border border-[rgba(12,212,170,0.2)] rounded-2xl overflow-hidden hover:border-[rgba(12,212,170,0.4)] transition-all duration-300 cursor-pointer"
                  onClick={() => onNavigate('blog-post', post.id)}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-[rgba(12,212,170,0.05)] to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  <div className="relative">
                    <div className="relative h-64 overflow-hidden">
                      <ImageWithFallback
                        src={post.image}
                        alt={post.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-4 left-4">
                        <Badge className="bg-[#0cd4aa] text-[#0a1628] hover:bg-[#0be4ba]">
                          {post.category}
                        </Badge>
                      </div>
                    </div>
                    <div className="p-6">
                      <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-3 group-hover:text-[#0cd4aa] transition-colors">
                        {post.title}
                      </h3>
                      <p className="text-slate-500 dark:text-[#94a3b8] mb-4 line-clamp-2">
                        {post.excerpt}
                      </p>
                      <div className="flex items-center justify-between text-sm text-slate-400 dark:text-[#64748b]">
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-1">
                            <User className="w-4 h-4" />
                            <span>{post.author}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            <span>{post.date}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          <span>{post.readTime}</span>
                        </div>
                      </div>
                      <Button
                        className="mt-4 w-full bg-transparent border border-[rgba(12,212,170,0.3)] text-[#0cd4aa] hover:bg-[rgba(12,212,170,0.1)]"
                        onClick={(e) => {
                          e.stopPropagation();
                          onNavigate('blog-post', post.id);
                        }}
                      >
                        Read Article
                        <ArrowRight className="ml-2 w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* All Posts Grid */}
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-8 flex items-center gap-3">
              <MessageSquare className="w-8 h-8 text-[#0cd4aa]" />
              Latest Articles
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              {latestPosts.map((post) => (
                <article 
                  key={post.id} 
                  className="group relative backdrop-blur-xl bg-white/70 dark:bg-[rgba(15,30,50,0.5)] border border-[rgba(12,212,170,0.2)] rounded-2xl overflow-hidden hover:border-[rgba(12,212,170,0.4)] transition-all duration-300 cursor-pointer"
                  onClick={() => onNavigate('blog-post', post.id)}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-[rgba(12,212,170,0.05)] to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  <div className="relative">
                    <div className="relative h-48 overflow-hidden">
                      <ImageWithFallback
                        src={post.image}
                        alt={post.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-4 left-4">
                        <Badge className="bg-[rgba(12,212,170,0.1)] text-[#0cd4aa] border border-[rgba(12,212,170,0.3)]">
                          {post.category}
                        </Badge>
                      </div>
                    </div>
                    <div className="p-6">
                      <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3 group-hover:text-[#0cd4aa] transition-colors line-clamp-2">
                        {post.title}
                      </h3>
                      <p className="text-slate-500 dark:text-[#94a3b8] mb-4 text-sm line-clamp-3">
                        {post.excerpt}
                      </p>
                      <div className="flex items-center justify-between text-xs text-slate-400 dark:text-[#64748b] mb-4">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          <span>{post.date}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>{post.readTime}</span>
                        </div>
                      </div>
                      <Button
                        className="w-full bg-transparent border border-[rgba(12,212,170,0.3)] text-[#0cd4aa] hover:bg-[rgba(12,212,170,0.1)] text-sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          onNavigate('blog-post', post.id);
                        }}
                      >
                        Read More
                        <ArrowRight className="ml-2 w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Newsletter CTA */}
        <section className="relative py-20">
          <div className="max-w-4xl mx-auto px-6">
            <div className="relative backdrop-blur-xl bg-white/70 dark:bg-[rgba(15,30,50,0.5)] border border-[rgba(12,212,170,0.2)] rounded-2xl p-12 text-center overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-[rgba(12,212,170,0.1)] to-transparent"></div>
              <div className="relative z-10">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-[rgba(12,212,170,0.1)] rounded-full mb-6">
                  <Search className="w-8 h-8 text-[#0cd4aa]" />
                </div>
                <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-4">
                  Stay Updated with <span className="text-[#0cd4aa]">Industry Insights</span>
                </h2>
                <p className="text-slate-500 dark:text-[#94a3b8] mb-8 max-w-2xl mx-auto">
                  Get the latest media monitoring strategies, case studies, and best practices delivered to your inbox every week.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
                  <input
                    type="email"
                    placeholder="Enter your email"
                    className="flex-1 px-4 py-3 bg-slate-100 dark:bg-[rgba(15,30,50,0.8)] border border-slate-200 dark:border-[rgba(12,212,170,0.2)] rounded-lg text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-[#64748b] focus:outline-none focus:border-[#0cd4aa]"
                  />
                  <Button className="bg-[#0cd4aa] text-[#0a1628] hover:bg-[#0be4ba] rounded-lg font-medium px-8">
                    Subscribe
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <Footer onNavigate={onNavigate} />
      </div>
    </div>
  );
}