import { useState } from "react";
import { Link } from "react-router-dom";
import { 
  MapPin, 
  Download, 
  FileText, 
  Search,
  Navigation,
  Clock,
  Phone,
  Users,
  CheckCircle2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Layout } from "@/components/layout/Layout";

const documents = [
  {
    id: 1,
    title: "Voter Registration Form",
    description: "Official form for new voter registration",
    type: "PDF",
    size: "245 KB",
  },
  {
    id: 2,
    title: "Voter ID Requirements Guide",
    description: "Acceptable forms of identification for voting",
    type: "PDF",
    size: "180 KB",
  },
  {
    id: 3,
    title: "Absentee Voting Application",
    description: "Form for requesting absentee ballot",
    type: "PDF",
    size: "320 KB",
  },
  {
    id: 4,
    title: "Election Day Procedures",
    description: "What to expect at the polling station",
    type: "PDF",
    size: "410 KB",
  },
];

const pollingStations = [
  {
    id: 1,
    name: "Central Community Center",
    address: "123 Main Street, District 1",
    distance: "0.8 km",
    hours: "6:00 AM - 8:00 PM",
    phone: "+252 123 456 001",
    capacity: "High",
  },
  {
    id: 2,
    name: "Eastern District School",
    address: "456 School Road, District 2",
    distance: "1.2 km",
    hours: "6:00 AM - 8:00 PM",
    phone: "+252 123 456 002",
    capacity: "Medium",
  },
  {
    id: 3,
    name: "Northern Civic Hall",
    address: "789 Civic Avenue, District 3",
    distance: "2.5 km",
    hours: "6:00 AM - 8:00 PM",
    phone: "+252 123 456 003",
    capacity: "Low",
  },
];

const checklist = [
  "Valid voter ID or registration card",
  "Know your polling station location",
  "Check polling hours",
  "Review candidate information",
  "Understand voting procedures",
];

export default function VoterGuide() {
  const [searchLocation, setSearchLocation] = useState("");
  const [showResults, setShowResults] = useState(false);

  const handleSearch = () => {
    if (searchLocation.trim()) {
      setShowResults(true);
    }
  };

  const handleUseLocation = () => {
    setSearchLocation("Current Location");
    setShowResults(true);
  };

  return (
    <Layout>
      {/* Hero */}
      <section className="gradient-hero text-primary-foreground py-12 lg:py-16">
        <div className="container-app">
          <h1 className="text-3xl lg:text-4xl font-bold">Voter Guide</h1>
          <p className="mt-2 text-primary-foreground/80 max-w-2xl">
            Everything you need to know before election day. Find your polling station, download essential documents, and prepare to vote.
          </p>
        </div>
      </section>

      {/* Polling Station Finder */}
      <section className="container-app py-8 lg:py-12">
        <div className="card-elevated p-6 lg:p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="h-12 w-12 rounded-xl bg-info/10 text-info flex items-center justify-center">
              <MapPin className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-foreground">Find Your Polling Station</h2>
              <p className="text-sm text-muted-foreground">Enter your address or use GPS</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Enter your address or district..."
                value={searchLocation}
                onChange={(e) => setSearchLocation(e.target.value)}
                className="pl-10 h-12"
              />
            </div>
            <Button onClick={handleSearch} size="lg">
              Search
            </Button>
            <Button onClick={handleUseLocation} variant="outline" size="lg">
              <Navigation className="h-4 w-4 mr-2" />
              Use GPS
            </Button>
          </div>

          {/* Results */}
          {showResults && (
            <div className="mt-8 space-y-4 animate-fade-in">
              <h3 className="font-semibold text-foreground">Nearby Polling Stations</h3>
              {pollingStations.map((station) => (
                <div 
                  key={station.id} 
                  className="border border-border rounded-lg p-4 hover:border-primary/50 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-semibold text-foreground">{station.name}</h4>
                      <p className="text-sm text-muted-foreground mt-1">{station.address}</p>
                      <div className="flex flex-wrap items-center gap-4 mt-3 text-sm">
                        <span className="flex items-center gap-1 text-info">
                          <MapPin className="h-4 w-4" />
                          {station.distance}
                        </span>
                        <span className="flex items-center gap-1 text-muted-foreground">
                          <Clock className="h-4 w-4" />
                          {station.hours}
                        </span>
                        <span className="flex items-center gap-1 text-muted-foreground">
                          <Phone className="h-4 w-4" />
                          {station.phone}
                        </span>
                        <span className="flex items-center gap-1">
                          <Users className="h-4 w-4" />
                          <span className={station.capacity === "Low" ? "text-success" : station.capacity === "Medium" ? "text-warning" : "text-destructive"}>
                            {station.capacity} Capacity
                          </span>
                        </span>
                      </div>
                    </div>
                    <Button variant="outline" size="sm">
                      Get Directions
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Voter Checklist & Documents */}
      <section className="container-app pb-12 lg:pb-16">
        <div className="grid gap-8 lg:grid-cols-2">
          {/* Checklist */}
          <div className="card-elevated p-6">
            <h2 className="text-xl font-bold text-foreground mb-6">Election Day Checklist</h2>
            <div className="space-y-3">
              {checklist.map((item, index) => (
                <label key={index} className="flex items-center gap-3 cursor-pointer group">
                  <div className="h-6 w-6 rounded-full border-2 border-border group-hover:border-primary transition-colors flex items-center justify-center">
                    <CheckCircle2 className="h-4 w-4 text-primary opacity-0 group-hover:opacity-50 transition-opacity" />
                  </div>
                  <span className="text-foreground">{item}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Documents */}
          <div className="card-elevated p-6">
            <h2 className="text-xl font-bold text-foreground mb-6">Downloadable Documents</h2>
            <div className="space-y-3">
              {documents.map((doc) => (
                <div 
                  key={doc.id}
                  className="flex items-center justify-between p-3 rounded-lg border border-border hover:border-primary/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-destructive/10 text-destructive flex items-center justify-center">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div>
                      <h4 className="font-medium text-foreground text-sm">{doc.title}</h4>
                      <p className="text-xs text-muted-foreground">{doc.type} • {doc.size}</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon">
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
