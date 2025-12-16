import { Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { CTASection } from "@/components/sections/CTASection";
import { ArrowRight, Calendar, Clock, Tag } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

// Placeholder blog posts
const posts = [
  {
    id: 1,
    slug: "clarity-first-approach",
    title: "The Clarity-First Approach to Business Transformation",
    excerpt: "Discover how prioritizing clarity over speed can lead to more sustainable and impactful business transformations.",
    category: "Strategy",
    date: "2024-12-10",
    readTime: "5 min read",
    featured: true,
  },
  {
    id: 2,
    slug: "leadership-in-uncertain-times",
    title: "Leadership in Uncertain Times: Building Resilient Teams",
    excerpt: "Learn the key strategies for leading teams through uncertainty while maintaining morale and productivity.",
    category: "Leadership",
    date: "2024-12-05",
    readTime: "7 min read",
    featured: false,
  },
  {
    id: 3,
    slug: "digital-transformation-smes",
    title: "Digital Transformation for SMEs: A Practical Guide",
    excerpt: "A step-by-step approach to digital transformation that doesn't require massive budgets or technical expertise.",
    category: "Digital",
    date: "2024-11-28",
    readTime: "8 min read",
    featured: false,
  },
  {
    id: 4,
    slug: "goal-setting-that-works",
    title: "Goal Setting That Actually Works: Beyond SMART Goals",
    excerpt: "Why traditional goal-setting frameworks fail and what to do instead for meaningful personal and professional growth.",
    category: "Personal Development",
    date: "2024-11-20",
    readTime: "6 min read",
    featured: false,
  },
  {
    id: 5,
    slug: "hr-trends-2025",
    title: "HR Trends to Watch in 2025: The Nigerian Perspective",
    excerpt: "Key human resources trends shaping the Nigerian business landscape and how to prepare your organization.",
    category: "HR",
    date: "2024-11-15",
    readTime: "5 min read",
    featured: false,
  },
  {
    id: 6,
    slug: "operational-excellence",
    title: "Operational Excellence: Small Changes, Big Impact",
    excerpt: "How minor operational adjustments can compound into significant efficiency gains over time.",
    category: "Operations",
    date: "2024-11-10",
    readTime: "4 min read",
    featured: false,
  },
];

const categories = ["All", "Strategy", "Leadership", "Digital", "Personal Development", "HR", "Operations"];

const Insights = () => {
  const featuredPost = posts.find((p) => p.featured);
  const regularPosts = posts.filter((p) => !p.featured);

  return (
    <Layout>
      {/* Hero */}
      <section className="section-padding bg-secondary/30">
        <div className="container-wide">
          <div className="max-w-3xl">
            <h1 className="mb-6">Insights & Resources</h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              Thought leadership, practical guides, and expert perspectives on business 
              transformation, leadership, and personal development.
            </p>
          </div>
        </div>
      </section>

      {/* Category Filter */}
      <section className="py-8 border-b border-border/50">
        <div className="container-wide">
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <Button
                key={category}
                variant={category === "All" ? "default" : "outline"}
                size="sm"
              >
                {category}
              </Button>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Post */}
      {featuredPost && (
        <section className="section-padding">
          <div className="container-wide">
            <Card className="overflow-hidden border-border/50 bg-gradient-to-br from-brand-blue/5 via-transparent to-brand-green/5">
              <div className="grid lg:grid-cols-2">
                <div className="h-64 lg:h-auto bg-gradient-to-br from-brand-blue/20 to-brand-green/20" />
                <CardContent className="p-8 lg:p-12 flex flex-col justify-center">
                  <Badge variant="secondary" className="w-fit mb-4">
                    Featured
                  </Badge>
                  <CardTitle className="text-2xl lg:text-3xl mb-4">
                    {featuredPost.title}
                  </CardTitle>
                  <CardDescription className="text-base mb-6">
                    {featuredPost.excerpt}
                  </CardDescription>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground mb-6">
                    <span className="flex items-center gap-1">
                      <Tag className="h-4 w-4" />
                      {featuredPost.category}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      {new Date(featuredPost.date).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      {featuredPost.readTime}
                    </span>
                  </div>
                  <Button asChild className="w-fit group">
                    <Link to={`/insights/${featuredPost.slug}`}>
                      Read Article
                      <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </Button>
                </CardContent>
              </div>
            </Card>
          </div>
        </section>
      )}

      {/* Post Grid */}
      <section className="section-padding pt-0">
        <div className="container-wide">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {regularPosts.map((post) => (
              <Card
                key={post.id}
                className="group border-border/50 bg-card/70 backdrop-blur-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
              >
                <div className="h-48 bg-gradient-to-br from-secondary to-muted" />
                <CardHeader>
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="outline" className="text-xs">
                      {post.category}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {post.readTime}
                    </span>
                  </div>
                  <CardTitle className="text-lg group-hover:text-brand-blue transition-colors">
                    <Link to={`/insights/${post.slug}`}>{post.title}</Link>
                  </CardTitle>
                  <CardDescription>{post.excerpt}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">
                      {new Date(post.date).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                    <Button asChild variant="ghost" size="sm" className="group/btn">
                      <Link to={`/insights/${post.slug}`}>
                        Read
                        <ArrowRight className="ml-1 h-3 w-3 transition-transform group-hover/btn:translate-x-1" />
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <CTASection
        title="Want More Insights?"
        description="Subscribe to our newsletter for weekly tips on business transformation and personal development."
        primaryText="Subscribe Now"
        secondaryText="Contact Us"
        variant="gradient"
      />
    </Layout>
  );
};

export default Insights;
