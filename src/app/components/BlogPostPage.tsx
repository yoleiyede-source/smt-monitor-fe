import { ArrowLeft, Calendar, Clock, User, Share2, Facebook, Twitter, Linkedin, Mail } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { ImageWithFallback } from './figma/ImageWithFallback';
import Navigation from './Navigation';
import Footer from './Footer';

interface BlogPostPageProps {
  postId: string;
  onNavigate: (page: string, postId?: string) => void;
}

interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  content: string[];
  image: string;
  category: string;
  author: string;
  date: string;
  readTime: string;
}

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
    content: [
      'In the fast-paced world of digital marketing, social media monitoring has evolved from a "nice-to-have" tool to an essential component of any successful brand strategy. As we navigate through 2026, artificial intelligence and machine learning have transformed how businesses understand and engage with their audiences.',
      'The landscape of social media monitoring has changed dramatically over the past few years. Traditional monitoring tools that simply tracked mentions and hashtags have given way to sophisticated AI-powered platforms that can analyze sentiment, predict trends, and provide actionable insights in real-time.',
      'Understanding Your Audience at Scale',
      'Modern social media monitoring isn\'t just about counting likes and shares—it\'s about understanding the deeper sentiment behind every interaction. Advanced sentiment analysis can now detect sarcasm, context, and cultural nuances that were previously impossible to capture at scale.',
      'Top brands are using these insights to shape their product development, customer service strategies, and marketing campaigns. By analyzing millions of conversations across platforms, they can identify emerging trends before they become mainstream and respond to customer concerns before they escalate into crises.',
      'Real-Time Crisis Management',
      'One of the most valuable applications of social media monitoring in 2026 is crisis detection and management. AI algorithms can now identify potential PR disasters hours or even days before they reach critical mass, giving brands precious time to craft appropriate responses.',
      'Companies that have invested in robust monitoring systems report an average 60% reduction in crisis impact and a 75% improvement in response time. These numbers translate directly to protected brand value and customer trust.',
      'Competitive Intelligence',
      'Beyond monitoring your own brand, social listening provides invaluable insights into competitor strategies and market positioning. By analyzing competitor mentions, campaign performance, and audience reactions, you can identify gaps in the market and opportunities for differentiation.',
      'The Future of Social Monitoring',
      'As we look ahead, the integration of social media monitoring with other business intelligence tools will become standard practice. Expect to see deeper integrations with CRM systems, predictive analytics for campaign planning, and even more sophisticated AI that can recommend specific actions based on social data.',
      'The brands that thrive will be those that treat social media monitoring not as a passive listening exercise, but as an active intelligence-gathering operation that informs every aspect of their business strategy.'
    ],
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
    content: [
      'When Madison PR Group partnered with us six months ago, they were struggling with the same challenges facing many modern PR agencies: clients demanding more comprehensive reporting, competitors offering advanced analytics, and internal teams stretched thin trying to manually monitor media coverage.',
      'The Challenge',
      'Madison PR Group managed 25 clients across various industries, from tech startups to established retail brands. Their team spent an average of 10 hours per week per client manually searching for mentions, compiling reports, and trying to prove ROI. This labor-intensive process was eating into their profit margins and limiting their ability to take on new clients.',
      '"We were turning away business because we simply didn\'t have the capacity," explains Jennifer Martinez, Madison\'s CEO. "Our team was burned out from manual monitoring, and our clients were starting to ask for more sophisticated analytics than we could provide."',
      'The Solution: White-Label Automation',
      'Madison implemented our white-label media monitoring platform, which allowed them to offer enterprise-grade monitoring services under their own brand. The platform provided automated tracking across social media, news sites, blogs, and forums, with real-time alerts and comprehensive reporting.',
      'Key features that made the difference included automated sentiment analysis, competitor benchmarking, influencer identification, customizable white-label reports, and real-time crisis alerts.',
      'The Results',
      'The transformation was dramatic. Within 90 days, Madison saw a 85% increase in client retention, added $50,000 in monthly recurring revenue, reduced monitoring time by 75%, expanded their client roster from 25 to 40 clients, and their team satisfaction scores improved by 60%.',
      'The Revenue Model',
      '"We positioned monitoring as a premium add-on service," Martinez explains. "Most clients were already paying us $5,000-$10,000 monthly for PR services. We offered comprehensive monitoring packages starting at $2,000 per month. The value was so obvious that 80% of our existing clients upgraded within the first quarter."',
      'Beyond the direct revenue from monitoring services, Madison found that clients who used the platform were more engaged and saw clearer ROI from their PR efforts. This led to longer contracts and more referrals.',
      'The Competitive Advantage',
      'Perhaps most importantly, automated monitoring became Madison\'s key differentiator in new business pitches. They could offer capabilities that were previously only available to agencies 10 times their size. White-label reports with the client\'s branding created a more professional, data-driven image.',
      'Lessons for Other Agencies',
      'If you\'re considering adding monitoring services to your agency offering, here are the key takeaways: Start with your best clients who will appreciate and use the service, use white-labeling to reinforce your brand rather than a third-party tool, train your team thoroughly so they can extract maximum value from the data, position it as strategic intelligence, not just reporting, and build tiered packages to serve different client budgets.',
      'The Bottom Line',
      'For Madison PR Group, automated monitoring wasn\'t just a new service offering—it was a complete transformation of their business model. They went from being a traditional PR agency scrambling to prove value to being a data-driven strategic partner that clients depend on for competitive intelligence and brand protection.'
    ],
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
    content: [
      'Getting press coverage is exciting. Seeing your brand mentioned in major publications feels like validation. But are those mentions actually moving the needle for your business? In an era of data-driven marketing, measuring press coverage ROI has never been more important—or more achievable.',
      'Beyond Vanity Metrics',
      'For years, PR professionals relied on metrics like reach and impressions to demonstrate value. While these numbers look impressive in reports, they don\'t tell the full story. A mention in a publication with 1 million readers means nothing if none of those readers are in your target market or if the coverage is negative.',
      'Modern press monitoring goes deeper by tracking sentiment and tone of coverage, referral traffic from media mentions, conversion events from press-driven traffic, share of voice compared to competitors, and audience quality and relevance.',
      'The Real ROI Framework',
      'To measure true press coverage ROI, you need to connect your media mentions to business outcomes. This requires integrating your monitoring tools with your analytics stack. Track each piece of coverage through your entire funnel: Awareness, Engagement, Conversion, and Revenue.',
      'For example, when TechCrunch covers your product launch, you should be able to see the spike in website traffic, how many of those visitors signed up for a trial, how many converted to paying customers, and the total revenue generated from that cohort.',
      'Quality Over Quantity',
      'Not all press coverage is created equal. A detailed feature in an industry-specific publication read by your target customers can drive more value than a brief mention in a general news outlet with a larger audience.',
      'Leading companies now assign a value score to different types of coverage based on publication authority, audience relevance, message alignment, backlink value, and social amplification potential.',
      'Tracking Competitive Coverage',
      'Your press coverage doesn\'t exist in a vacuum. To truly understand your media impact, you need to benchmark against competitors. Are you getting more coverage in your key target publications? Is the sentiment of your coverage more positive? Are you winning the narrative on important industry trends?',
      'Share of voice analysis can reveal whether your PR efforts are helping you gain ground on competitors or whether you\'re losing mindshare in your category.',
      'Turning Insights into Action',
      'The real power of press monitoring comes from using the data to inform future strategy. By analyzing which types of stories generate the most coverage, which publications drive the most valuable traffic, which executives are most effective as spokespeople, what times and days get the best pickup, and which topics resonate with your target audience, you can continuously refine your PR approach.',
      'The Modern PR Dashboard',
      'Today\'s PR professionals need real-time visibility into their media impact. The best monitoring solutions provide executive dashboards that show coverage volume and trends, sentiment analysis, competitive benchmarking, traffic and conversion impact, and estimated earned media value.',
      'This data empowers PR teams to demonstrate ROI to the C-suite and make data-driven decisions about resource allocation.',
      'Conclusion',
      'Press coverage can be a powerful driver of business growth—but only if you\'re tracking the right metrics and using the insights to optimize your strategy. By moving beyond vanity metrics to measure true business impact, you can transform PR from a cost center into a revenue driver.',
      'The tools and frameworks exist to make this level of measurement possible. The question is: are you ready to start using them?'
    ],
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
    content: [
      'In business, knowledge is power. And in 2026, the most valuable knowledge often comes from understanding what your competitors are doing, saying, and planning. Real-time competitor monitoring has evolved from a nice-to-have luxury into a strategic necessity.',
      'Why Competitor Monitoring Matters More Than Ever',
      'The pace of business has accelerated dramatically. Product launches, partnerships, and strategic pivots that once took months now happen in weeks. By the time you read about a competitor\'s move in a press release, they\'re already executing their next phase.',
      'This is why leading companies have shifted from periodic competitive analysis to continuous monitoring. They track competitor product releases and updates, pricing changes and promotions, marketing campaigns and messaging, hiring patterns and team expansions, customer sentiment and reviews, partnership announcements, funding rounds and financial news.',
      'Building Your Competitor Intelligence System',
      'Effective competitor monitoring requires a systematic approach. Start by identifying your true competitors—not just the obvious ones, but also emerging players and potential disruptors.',
      'For each competitor, set up monitoring for their brand mentions across news and media, social media activity and engagement, job postings and team growth, product reviews and customer feedback, content marketing and thought leadership, advertising campaigns and keywords, and website changes and new features.',
      'Finding Competitive Advantages',
      'The goal of competitor monitoring isn\'t just to copy what others are doing—it\'s to identify opportunities they\'re missing. By analyzing competitors\' strengths and weaknesses, you can find gaps in the market.',
      'For example, if you notice competitors receiving negative reviews about customer service, that\'s an opportunity to differentiate on support quality. If they\'re ignoring an emerging channel or audience segment, you can move in first.',
      'Early Warning System',
      'Perhaps the most valuable aspect of competitor monitoring is the early detection of threats. Real-time alerts can notify you when a competitor launches a competing product, announces a major partnership, makes pricing changes that could affect your positioning, or receives significant funding.',
      'This advance warning gives you time to prepare your response, whether that\'s adjusting your messaging, accelerating your product roadmap, or proactively reaching out to at-risk customers.',
      'Sentiment Analysis and Market Perception',
      'Beyond tracking what competitors are doing, it\'s crucial to understand how the market perceives them compared to your brand. Sentiment analysis across social media, reviews, and news coverage can reveal whether competitors are gaining or losing favor with customers.',
      'Are their customers complaining about the same issues repeatedly? Is their brand sentiment trending negative? These insights can inform your own positioning and help you avoid similar pitfalls.',
      'Share of Voice Benchmarking',
      'Understanding your share of voice—how often you\'re mentioned compared to competitors in your category—provides crucial context for your PR and marketing efforts.',
      'If competitors are dominating the conversation around important industry topics, you need to increase your thought leadership efforts. If you\'re winning on certain topics or in certain publications, double down on those strengths.',
      'Turning Intelligence into Action',
      'Data without action is just noise. The best competitor monitoring programs have clear processes for turning insights into decisions. Weekly competitive briefs, quarterly strategic reviews, real-time alerts for significant developments, and monthly share of voice reporting.',
      'Conclusion',
      'In today\'s hyper-competitive markets, flying blind is not an option. Competitor monitoring gives you the intelligence you need to make informed strategic decisions, identify opportunities before your rivals, and stay ahead of market trends.',
      'The companies that win are those that know not just what they\'re doing, but what everyone else is doing too.'
    ],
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
    content: [
      'Every brand crisis follows a predictable pattern. It starts with a few negative mentions on social media. Within hours, the volume increases. By the time it reaches traditional media, the damage is done. But what if you could stop a crisis before it starts?',
      'The Cost of Being Caught Off Guard',
      'Recent studies show that companies who respond to crises within the first hour experience 40% less brand damage than those who wait even 3-4 hours. Yet most brands don\'t have systems in place to detect issues in real-time.',
      'The average crisis costs companies $50,000 in direct response costs and much more in lost business and damaged reputation. For major brands, a single crisis can wipe out billions in market value.',
      'Early Warning Signs',
      'Modern crisis monitoring systems use AI to detect patterns that human analysts might miss: sudden spikes in negative sentiment, unusual volume of mentions from a specific geographic region, rapid sharing of negative content, emergence of new negative keywords, changes in sentiment among influencers or key stakeholders.',
      'These early warning signs give you precious time—often 6-12 hours—to investigate, prepare a response, and potentially defuse the situation before it escalates.',
      'The Three Phases of Crisis Monitoring',
      'Effective crisis management requires monitoring at three distinct phases: Prevention, Early Detection, and Active Management.',
      'Prevention involves continuous baseline monitoring of brand health, regular sentiment tracking, monitoring employee and customer satisfaction, tracking potential vulnerability areas.',
      'Early Detection means automated alerts for unusual activity, AI-powered anomaly detection, 24/7 monitoring across all channels, escalation protocols for different threat levels.',
      'Active Management requires real-time crisis dashboards, coordinated response workflows, message testing and optimization, post-crisis analysis and learning.',
      'Real Crisis Response Examples',
      'In March 2025, a major retail brand detected a sudden spike in negative mentions related to their mobile app. Their monitoring system flagged a 400% increase in complaints within 30 minutes. Investigation revealed a bug causing payment failures.',
      'Because they detected it early, they were able to deploy a fix within 2 hours, proactively notify affected customers, and issue a statement before any media coverage. Total impact: minimal. If they had waited until the issue became a news story, the damage would have been exponentially worse.',
      'Building Your Crisis Response Playbook',
      'Every organization needs a documented crisis response plan that includes: clear escalation paths and decision makers, pre-approved response templates, social media protocols, legal review processes, spokesperson training, and post-crisis evaluation procedures.',
      'Your monitoring system should automatically trigger specific responses based on the severity and type of crisis detected.',
      'The Role of AI in Crisis Detection',
      'Modern AI can now predict potential crises before they happen by analyzing patterns in sentiment, engagement, and content themes. Machine learning models can identify when normal fluctuations in negative sentiment cross into dangerous territory.',
      'This predictive capability allows brands to take preemptive action—addressing issues proactively before they become crises.',
      'Common Crisis Triggers to Monitor',
      'Different industries face different crisis triggers, but some common ones include product defects or safety issues, data breaches or privacy concerns, employee misconduct or controversial statements, supply chain disruptions, pricing errors or billing problems, customer service failures, and controversial marketing campaigns.',
      'Your monitoring should include specific keyword sets and sentiment thresholds for each potential trigger area.',
      'The Golden Hour',
      'In crisis management, the first hour is everything. Companies that can detect, assess, and begin responding within 60 minutes have a dramatically better outcome than those who take longer.',
      'This requires automated systems, clear protocols, and empowered teams who can make decisions quickly.',
      'Conclusion',
      'Crisis management isn\'t about preventing every negative mention—that\'s impossible. It\'s about detecting issues early, responding quickly, and minimizing damage through preparation and speed.',
      'The brands that survive and thrive are those that treat crisis monitoring not as a luxury, but as an essential component of brand protection.'
    ],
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
    content: [
      'Your brand reputation is your most valuable asset. It takes years to build and can be destroyed in hours. Yet many companies still manage their reputation reactively, responding to problems rather than proactively building and protecting their brand equity.',
      'Understanding Brand Reputation in 2026',
      'Brand reputation is no longer controlled by marketing departments and PR agencies. It\'s shaped by thousands of conversations happening across social media, review sites, forums, and news outlets—many of which happen without your knowledge.',
      'The modern brand reputation consists of multiple components: media coverage and tone, social media sentiment, customer reviews and ratings, employee reviews and feedback, influencer and expert opinions, search engine results and autocomplete suggestions, and word-of-mouth recommendations.',
      'The Reputation Monitoring Framework',
      'Effective reputation management requires a systematic approach across five key areas: listening, analyzing, responding, building, and protecting.',
      'Listening means comprehensive monitoring across all channels, real-time alerts for brand mentions, tracking of key stakeholders and influencers, competitor benchmarking.',
      'Analyzing involves sentiment trend analysis, topic and theme identification, source authority assessment, impact measurement.',
      'Responding includes engagement protocols for different scenarios, crisis response procedures, community management guidelines, and escalation paths.',
      'Building encompasses proactive content creation, thought leadership programs, partnership and sponsorship strategies, and employee advocacy programs.',
      'Protecting requires continuous threat monitoring, crisis preparation and planning, legal and compliance tracking, and reputation insurance strategies.',
      'Measuring Reputation Health',
      'You can\'t manage what you can\'t measure. Key reputation metrics include net sentiment score (positive vs. negative mentions), share of voice vs. competitors, response time to negative mentions, resolution rate for customer issues, review ratings and trends, earned media value, and brand search volume and trends.',
      'Track these metrics over time to understand whether your reputation is strengthening or weakening.',
      'The Power of Proactive Reputation Building',
      'The best defense is a good offense. Companies with strong, positive reputations have more resilience when crises hit. Build your reputation through consistent thought leadership, exceptional customer experiences, transparent communication, community engagement and giving back, employee advocacy and authentic culture.',
      'Every positive mention, review, and piece of coverage is insurance against future challenges.',
      'Managing Negative Mentions',
      'Not all negative mentions require a response, but all require acknowledgment. Your response strategy should vary based on the source, severity, audience size, accuracy of the claim, and potential for escalation.',
      'Sometimes the best response is direct engagement. Other times, it\'s addressing the underlying issue and letting your actions speak. Occasionally, legal action may be necessary for false or defamatory claims.',
      'The key is having clear criteria for when and how to respond.',
      'Employee Advocacy Programs',
      'Your employees are your most powerful brand ambassadors—or your biggest reputation risk. Companies with strong employee advocacy programs see 5x more social engagement and 2x more trust from consumers.',
      'Build employee advocacy through internal communication programs, social sharing tools and training, recognition for brand champions, authentic culture and values alignment.',
      'Remember: you can\'t fake authentic employee advocacy. It starts with being a company people are proud to work for.',
      'Review Management',
      'Online reviews have enormous influence on brand reputation. 90% of consumers read online reviews before making a purchase decision. Your review management strategy should include encouraging satisfied customers to leave reviews, responding promptly to all reviews (positive and negative), addressing issues raised in negative reviews, tracking review trends across platforms.',
      'Conclusion',
      'Brand reputation management in 2026 requires a comprehensive, data-driven approach. It\'s no longer enough to react to problems as they arise. You need continuous monitoring, proactive reputation building, and systematic processes for both protection and enhancement.',
      'The companies that excel are those that treat reputation management not as a PR function, but as a core business priority that touches every department and every employee.'
    ],
  },
];

export default function BlogPostPage({ postId, onNavigate }: BlogPostPageProps) {
  const post = blogPosts.find(p => p.id === postId);

  if (!post) {
    return (
      <div className="w-full bg-slate-50 dark:bg-[#0a1628] text-slate-800 dark:text-[#e2e8f0] min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-4">Post Not Found</h1>
          <Button 
            className="bg-[#0cd4aa] text-[#0a1628] hover:bg-[#0be4ba]"
            onClick={() => onNavigate('blog')}
          >
            <ArrowLeft className="mr-2 w-4 h-4" />
            Back to Blog
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-slate-50 dark:bg-[#0a1628] text-slate-800 dark:text-[#e2e8f0] overflow-hidden">
      {/* Subtle Background */}
      <div className="fixed inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-b from-slate-100 via-slate-50 to-slate-50 dark:from-[#0f2235] dark:via-[#0a1628] dark:to-[#0a1628]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(12,212,170,0.08),transparent_50%)]" />
      </div>

      <div className="relative z-10">
        <Navigation onNavigate={onNavigate} activePage="blog" />

        {/* Hero Section with Featured Image */}
        <article className="relative pt-20 pb-16">
          <div className="max-w-4xl mx-auto px-6">
            {/* Back Button */}
            <Button 
              variant="ghost" 
              className="mb-8 text-slate-500 dark:text-[#94a3b8] hover:text-[#0cd4aa] hover:bg-[rgba(12,212,170,0.05)]"
              onClick={() => onNavigate('blog')}
            >
              <ArrowLeft className="mr-2 w-4 h-4" />
              Back to Blog
            </Button>

            {/* Category Badge */}
            <Badge className="mb-4 bg-[#0cd4aa] text-[#0a1628] hover:bg-[#0be4ba]">
              {post.category}
            </Badge>

            {/* Title */}
            <h1 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mb-6 leading-tight">
              {post.title}
            </h1>

            {/* Meta Information */}
            <div className="flex flex-wrap items-center gap-6 text-slate-500 dark:text-[#94a3b8] mb-8">
              <div className="flex items-center gap-2">
                <User className="w-5 h-5" />
                <span>{post.author}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                <span>{post.date}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                <span>{post.readTime}</span>
              </div>
            </div>

            {/* Featured Image */}
            <div className="relative rounded-2xl overflow-hidden mb-12 border border-[rgba(12,212,170,0.2)]">
              <ImageWithFallback
                src={post.image}
                alt={post.title}
                className="w-full h-[400px] object-cover"
              />
            </div>

            {/* Content */}
            <div className="prose prose-invert prose-lg max-w-none">
              {post.content.map((paragraph, index) => {
                // Check if paragraph is a heading (starts with capital letter and is short)
                const isHeading = paragraph.length < 50 && paragraph === paragraph.split('.')[0];
                
                if (isHeading) {
                  return (
                    <h2 key={index} className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white mt-12 mb-6">
                      {paragraph}
                    </h2>
                  );
                }
                
                return (
                  <p key={index} className="text-slate-500 dark:text-[#94a3b8] leading-relaxed mb-6 text-lg">
                    {paragraph}
                  </p>
                );
              })}
            </div>

            {/* Share Section */}
            <div className="mt-16 pt-8 border-t border-[rgba(12,212,170,0.2)]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Share2 className="w-5 h-5 text-[#0cd4aa]" />
                  <span className="text-slate-900 dark:text-white font-medium">Share this article</span>
                </div>
                <div className="flex items-center gap-3">
                  <Button
                    size="sm"
                    variant="ghost"
                    className="backdrop-blur-md bg-[rgba(30,58,95,0.3)] border border-[rgba(12,212,170,0.3)] text-[#0cd4aa] hover:bg-[rgba(30,58,95,0.5)] rounded-full w-10 h-10 p-0"
                  >
                    <Twitter className="w-4 h-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="backdrop-blur-md bg-[rgba(30,58,95,0.3)] border border-[rgba(12,212,170,0.3)] text-[#0cd4aa] hover:bg-[rgba(30,58,95,0.5)] rounded-full w-10 h-10 p-0"
                  >
                    <Facebook className="w-4 h-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="backdrop-blur-md bg-[rgba(30,58,95,0.3)] border border-[rgba(12,212,170,0.3)] text-[#0cd4aa] hover:bg-[rgba(30,58,95,0.5)] rounded-full w-10 h-10 p-0"
                  >
                    <Linkedin className="w-4 h-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="backdrop-blur-md bg-[rgba(30,58,95,0.3)] border border-[rgba(12,212,170,0.3)] text-[#0cd4aa] hover:bg-[rgba(30,58,95,0.5)] rounded-full w-10 h-10 p-0"
                  >
                    <Mail className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>

            {/* CTA Section */}
            <div className="mt-16 backdrop-blur-xl bg-white/70 dark:bg-[rgba(15,30,50,0.5)] border border-[rgba(12,212,170,0.2)] rounded-2xl p-8 text-center">
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">
                Ready to Transform Your Media Monitoring?
              </h3>
              <p className="text-slate-500 dark:text-[#94a3b8] mb-6 max-w-2xl mx-auto">
                Start tracking your brand, competitors, and industry trends with SMT Monitor's AI-powered platform.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button 
                  className="bg-[#0cd4aa] text-[#0a1628] hover:bg-[#0be4ba] rounded-lg font-medium px-8"
                  size="lg"
                  onClick={() => onNavigate('single-user')}
                >
                  Start Free Trial
                </Button>
                <Button 
                  variant="outline"
                  className="backdrop-blur-md bg-[rgba(30,58,95,0.3)] border border-[rgba(12,212,170,0.3)] text-slate-700 dark:text-[#e2e8f0] hover:bg-[rgba(30,58,95,0.5)] rounded-lg font-medium px-8"
                  size="lg"
                  onClick={() => onNavigate('pricing')}
                >
                  View Pricing
                </Button>
              </div>
            </div>
          </div>
        </article>

        {/* Footer */}
        <Footer onNavigate={onNavigate} />
      </div>
    </div>
  );
}