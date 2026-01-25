import { useState } from "react";
import { 
  BookOpen, 
  Download, 
  Search,
  FileText,
  Scale,
  Shield,
  Filter,
  ChevronRight,
  ExternalLink
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Layout } from "@/components/layout/Layout";
import { cn } from "@/lib/utils";

const categories = ["All", "Laws", "Guidelines", "Policies", "Reports", "Manuals"];

const resources = [
  {
    id: 1,
    title: "National Electoral Law 2024",
    description: "The comprehensive legal framework governing all electoral processes in the country.",
    category: "Laws",
    type: "PDF",
    size: "2.4 MB",
    date: "December 2024",
    icon: Scale,
  },
  {
    id: 2,
    title: "Voter Registration Guidelines",
    description: "Official guidelines for voter registration procedures and requirements.",
    category: "Guidelines",
    type: "PDF",
    size: "1.8 MB",
    date: "January 2025",
    icon: BookOpen,
  },
  {
    id: 3,
    title: "Election Security Protocol",
    description: "Security measures and protocols for election day operations.",
    category: "Policies",
    type: "PDF",
    size: "890 KB",
    date: "January 2025",
    icon: Shield,
  },
  {
    id: 4,
    title: "Polling Station Officer Manual",
    description: "Complete training manual for polling station officers and staff.",
    category: "Manuals",
    type: "PDF",
    size: "5.2 MB",
    date: "November 2024",
    icon: FileText,
  },
  {
    id: 5,
    title: "Campaign Finance Regulations",
    description: "Rules and limits governing campaign financing and expenditure reporting.",
    category: "Laws",
    type: "PDF",
    size: "1.2 MB",
    date: "October 2024",
    icon: Scale,
  },
  {
    id: 6,
    title: "Accessibility Standards for Polling Stations",
    description: "Requirements for ensuring polling stations are accessible to all voters.",
    category: "Guidelines",
    type: "PDF",
    size: "720 KB",
    date: "December 2024",
    icon: BookOpen,
  },
  {
    id: 7,
    title: "Media Coverage Guidelines",
    description: "Guidelines for media coverage during the election period.",
    category: "Policies",
    type: "PDF",
    size: "540 KB",
    date: "January 2025",
    icon: FileText,
  },
  {
    id: 8,
    title: "2024 Election Commission Annual Report",
    description: "Comprehensive report on electoral activities and achievements.",
    category: "Reports",
    type: "PDF",
    size: "8.5 MB",
    date: "January 2025",
    icon: FileText,
  },
];

export default function Resources() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredResources = resources.filter(resource => {
    const categoryMatch = selectedCategory === "All" || resource.category === selectedCategory;
    const searchMatch = resource.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                       resource.description.toLowerCase().includes(searchQuery.toLowerCase());
    return categoryMatch && searchMatch;
  });

  return (
    <Layout>
      {/* Hero */}
      <section className="gradient-hero text-primary-foreground py-12 lg:py-16">
        <div className="container-app">
          <h1 className="text-3xl lg:text-4xl font-bold">Resources</h1>
          <p className="mt-2 text-primary-foreground/80 max-w-2xl">
            Access official election laws, guidelines, policies, and educational materials.
          </p>
        </div>
      </section>

      {/* Search & Filters */}
      <section className="border-b border-border bg-card sticky top-16 z-40">
        <div className="container-app py-4">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search resources..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Category Filter */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0">
              <Filter className="h-4 w-4 text-muted-foreground shrink-0" />
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={cn(
                    "px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors",
                    selectedCategory === category
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:bg-muted/80"
                  )}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Resources Grid */}
      <section className="container-app py-8 lg:py-12">
        {filteredResources.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-lg font-medium text-foreground">No resources found</p>
            <p className="text-muted-foreground mt-1">Try adjusting your search or filter criteria</p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {filteredResources.map((resource) => (
              <div 
                key={resource.id}
                className="card-elevated p-5 flex gap-4 group"
              >
                <div className="h-12 w-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <resource.icon className="h-6 w-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-xs font-medium text-secondary">{resource.category}</span>
                      <h3 className="font-semibold text-foreground mt-1 group-hover:text-primary transition-colors">
                        {resource.title}
                      </h3>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{resource.description}</p>
                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="px-2 py-0.5 rounded bg-muted">{resource.type}</span>
                      <span>{resource.size}</span>
                      <span>{resource.date}</span>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm">
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Quick Links */}
        <div className="mt-12 grid gap-4 sm:grid-cols-3">
          <a href="/policies/privacy" className="card-elevated p-5 flex items-center gap-4 group">
            <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
              <Shield className="h-5 w-5 text-muted-foreground" />
            </div>
            <div className="flex-1">
              <h4 className="font-medium text-foreground group-hover:text-primary transition-colors">Privacy Policy</h4>
              <p className="text-sm text-muted-foreground">How we protect your data</p>
            </div>
            <ChevronRight className="h-5 w-5 text-muted-foreground" />
          </a>
          <a href="/policies/terms" className="card-elevated p-5 flex items-center gap-4 group">
            <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
              <FileText className="h-5 w-5 text-muted-foreground" />
            </div>
            <div className="flex-1">
              <h4 className="font-medium text-foreground group-hover:text-primary transition-colors">Terms of Use</h4>
              <p className="text-sm text-muted-foreground">Platform usage terms</p>
            </div>
            <ChevronRight className="h-5 w-5 text-muted-foreground" />
          </a>
          <a href="/policies/accessibility" className="card-elevated p-5 flex items-center gap-4 group">
            <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
              <BookOpen className="h-5 w-5 text-muted-foreground" />
            </div>
            <div className="flex-1">
              <h4 className="font-medium text-foreground group-hover:text-primary transition-colors">Accessibility</h4>
              <p className="text-sm text-muted-foreground">Our commitment to access</p>
            </div>
            <ChevronRight className="h-5 w-5 text-muted-foreground" />
          </a>
        </div>
      </section>
    </Layout>
  );
}
