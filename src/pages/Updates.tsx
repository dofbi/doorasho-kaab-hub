import { useState } from "react";
import { 
  Newspaper, 
  Calendar,
  MapPin,
  Globe,
  Filter,
  Bell,
  ChevronRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Layout } from "@/components/layout/Layout";
import { cn } from "@/lib/utils";

const categories = ["All", "National", "Regional", "Registration", "Campaigns", "Results"];
const regions = ["All Regions", "Mogadishu", "Hargeisa", "Kismayo", "Bosaso", "Baidoa"];

const updates = [
  {
    id: 1,
    title: "National Election Commission Announces Updated Voter Registration Deadline",
    excerpt: "The commission has extended the voter registration deadline by two weeks to ensure all eligible citizens can register...",
    date: "January 23, 2026",
    time: "2 hours ago",
    category: "Registration",
    region: "National",
    featured: true,
    image: true,
  },
  {
    id: 2,
    title: "New Polling Stations Added in Rural Areas to Improve Accessibility",
    excerpt: "Over 150 new polling stations have been established in remote areas to reduce travel distance for voters...",
    date: "January 22, 2026",
    time: "1 day ago",
    category: "National",
    region: "National",
    featured: true,
    image: true,
  },
  {
    id: 3,
    title: "Campaign Period Officially Begins Next Week",
    excerpt: "Political parties and candidates will begin official campaigning activities starting Monday...",
    date: "January 21, 2026",
    time: "2 days ago",
    category: "Campaigns",
    region: "National",
    featured: false,
    image: false,
  },
  {
    id: 4,
    title: "Mogadishu District 5 Voter Registration Update",
    excerpt: "Registration numbers in District 5 have reached 85% of the target...",
    date: "January 20, 2026",
    time: "3 days ago",
    category: "Regional",
    region: "Mogadishu",
    featured: false,
    image: false,
  },
  {
    id: 5,
    title: "Election Security Measures Announced",
    excerpt: "Enhanced security protocols will be in place for all polling stations during the election period...",
    date: "January 19, 2026",
    time: "4 days ago",
    category: "National",
    region: "National",
    featured: false,
    image: false,
  },
  {
    id: 6,
    title: "Civic Education Workshops Schedule Released",
    excerpt: "Free workshops on voter rights and responsibilities will be held across all regions...",
    date: "January 18, 2026",
    time: "5 days ago",
    category: "Registration",
    region: "National",
    featured: false,
    image: false,
  },
];

export default function Updates() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedRegion, setSelectedRegion] = useState("All Regions");

  const filteredUpdates = updates.filter(update => {
    const categoryMatch = selectedCategory === "All" || update.category === selectedCategory;
    const regionMatch = selectedRegion === "All Regions" || update.region === selectedRegion || update.region === "National";
    return categoryMatch && regionMatch;
  });

  const featuredUpdates = filteredUpdates.filter(u => u.featured);
  const regularUpdates = filteredUpdates.filter(u => !u.featured);

  return (
    <Layout>
      {/* Hero */}
      <section className="gradient-hero text-primary-foreground py-12 lg:py-16">
        <div className="container-app">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl lg:text-4xl font-bold">Election Updates</h1>
              <p className="mt-2 text-primary-foreground/80 max-w-2xl">
                Stay informed with the latest election news, announcements, and important updates.
              </p>
            </div>
            <Button variant="hero-outline" className="hidden sm:flex">
              <Bell className="h-4 w-4 mr-2" />
              Subscribe to Alerts
            </Button>
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="border-b border-border bg-card sticky top-16 z-40">
        <div className="container-app py-4">
          <div className="flex flex-col sm:flex-row gap-4">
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

            {/* Region Filter */}
            <div className="flex items-center gap-2 sm:ml-auto">
              <Globe className="h-4 w-4 text-muted-foreground shrink-0" />
              <select
                value={selectedRegion}
                onChange={(e) => setSelectedRegion(e.target.value)}
                className="bg-muted text-foreground text-sm rounded-lg px-3 py-1.5 border-0 focus:ring-2 focus:ring-primary"
              >
                {regions.map((region) => (
                  <option key={region} value={region}>{region}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="container-app py-8 lg:py-12">
        {/* Featured */}
        {featuredUpdates.length > 0 && (
          <div className="mb-10">
            <h2 className="text-lg font-semibold text-foreground mb-4">Featured</h2>
            <div className="grid gap-6 md:grid-cols-2">
              {featuredUpdates.map((update) => (
                <article key={update.id} className="card-elevated overflow-hidden group cursor-pointer">
                  <div className="aspect-video bg-gradient-to-br from-primary/20 to-secondary/20 relative">
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Newspaper className="h-12 w-12 text-primary/40" />
                    </div>
                  </div>
                  <div className="p-5">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="status-chip status-verified">{update.category}</span>
                      <span className="text-muted-foreground">{update.time}</span>
                    </div>
                    <h3 className="mt-3 font-semibold text-foreground text-lg line-clamp-2 group-hover:text-primary transition-colors">
                      {update.title}
                    </h3>
                    <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{update.excerpt}</p>
                    <div className="mt-4 flex items-center text-sm font-medium text-primary">
                      Read More
                      <ChevronRight className="h-4 w-4 ml-1 group-hover:ml-2 transition-all" />
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* Regular Updates */}
        <div>
          <h2 className="text-lg font-semibold text-foreground mb-4">Recent Updates</h2>
          <div className="space-y-4">
            {regularUpdates.map((update) => (
              <article 
                key={update.id} 
                className="card-elevated p-5 flex gap-4 group cursor-pointer"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 text-xs mb-2">
                    <span className="status-chip status-verified">{update.category}</span>
                    <span className="flex items-center gap-1 text-muted-foreground">
                      <MapPin className="h-3 w-3" />
                      {update.region}
                    </span>
                    <span className="text-muted-foreground">{update.time}</span>
                  </div>
                  <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                    {update.title}
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{update.excerpt}</p>
                </div>
                <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-primary shrink-0 self-center" />
              </article>
            ))}
          </div>
        </div>

        {/* Load More */}
        <div className="mt-8 text-center">
          <Button variant="outline">Load More Updates</Button>
        </div>
      </section>
    </Layout>
  );
}
