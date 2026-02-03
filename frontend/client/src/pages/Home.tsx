import { useStore } from "@/lib/store";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Search, CheckCircle2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { handleImgFallback } from "@/lib/images";
import { useState } from "react";

export default function Home() {
  const { experts } = useStore();
  const [searchTerm, setSearchTerm] = useState("");

  const filteredExperts = experts.filter((expert) => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return true;

    // simple name/title/skills match
    if (expert.name.toLowerCase().includes(term)) return true;
    if (expert.title.toLowerCase().includes(term)) return true;
    if (expert.skills.some((skill) => skill.toLowerCase().includes(term))) return true;

    // OXID match (case-insensitive) and numeric partial match (e.g., searching "839210")
    const oxid = (expert.oxid || '').toLowerCase();
    if (oxid.includes(term)) return true;

    const termDigits = term.replace(/\D/g, '');
    const oxidDigits = oxid.replace(/\D/g, '');
    if (termDigits && oxidDigits.includes(termDigits)) return true;

    return false;
  });

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)]">
      {/* Hero Section */}
      <section className="relative py-20 md:py-32 bg-secondary/30 overflow-hidden">
        <div className="container px-4 md:px-6 relative z-10">
          <div className="flex flex-col items-center text-center space-y-6 max-w-4xl mx-auto">
            <Badge variant="outline" className="px-4 py-1 text-sm border-primary/20 text-primary bg-primary/5">
              Digital Certification for Africa's Urban Future
            </Badge>
            <h1 className="text-4xl md:text-6xl font-serif font-bold tracking-tight text-foreground">
              Transparency & Credibility in <br/>
              <span className="text-primary italic">Urban Development</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-[800px] leading-relaxed">
              Urban Track AI centralizes project data and verifies professional contributions. 
              We generate certified profiles supported by international development agencies to build trust in the sector.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 w-full max-w-md mt-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Search name, title, skills, or OXID" 
                  aria-label="Search experts by name, title, skills or OXID"
                  className="pl-10 h-11 bg-background border-primary/20"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Link href="/register">
                <Button size="lg" className="h-11 px-8">Get Certified</Button>
              </Link>
            </div>
          </div>
        </div>
        
        {/* Abstract Background Decoration */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-3xl -z-10" />
      </section>

      {/* Mission Grid */}
      <section className="py-12 bg-background border-y border-border/50">
        <div className="container px-4 md:px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex flex-col items-center text-center p-4">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <CheckCircle2 className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-lg font-bold mb-2">Verified Contributions</h3>
              <p className="text-sm text-muted-foreground">Every project and professional contribution is digitally verified and tracked via OXID.</p>
            </div>
            <div className="flex flex-col items-center text-center p-4">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <Search className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-lg font-bold mb-2">Centralized Intelligence</h3>
              <p className="text-sm text-muted-foreground">A unified database of urban projects across Africa, bringing transparency to the sector.</p>
            </div>
            <div className="flex flex-col items-center text-center p-4">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <Badge className="h-6 w-6 p-0 flex items-center justify-center rounded-full">AI</Badge>
              </div>
              <h3 className="text-lg font-bold mb-2">Agency Support</h3>
              <p className="text-sm text-muted-foreground">Generated profiles and CVs are standardized and recognized by international development agencies.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Experts Grid */}
      <section className="py-16 md:py-24 bg-background">
        <div className="container px-4 md:px-6">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="text-3xl font-serif font-bold tracking-tight">Certified Experts</h2>
              <p className="text-muted-foreground mt-2">Browse professionals with verified project histories.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredExperts.map((expert) => (
              <Link key={expert.id} href={`/expert/${expert.oxid}`}>
                <a className="block group h-full">
                  <Card className="h-full transition-all duration-300 hover:shadow-paper hover:-translate-y-1 border-primary/10 bg-card overflow-hidden">
                    <CardHeader className="flex flex-row items-center gap-4 pb-4 bg-secondary/10">
                      <div className="relative h-16 w-16 rounded-full overflow-hidden border-2 border-background shadow-sm">
                        <img 
                          src={expert.avatar} 
                          alt={expert.name} 
                          data-name={expert.name}
                          loading="lazy"
                          decoding="async"
                          onError={(e) => handleImgFallback(e)}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div>
                        <CardTitle className="text-lg font-bold group-hover:text-primary transition-colors">
                          {expert.name}
                        </CardTitle>
                        <CardDescription className="flex items-center gap-2 mt-1 font-mono text-xs">
                          <span className="text-accent font-bold">● {expert.oxid}</span>
                        </CardDescription>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-6">
                      <h4 className="font-medium text-foreground mb-2">{expert.title}</h4>
                      <p className="text-sm text-muted-foreground line-clamp-3 mb-4">
                        {expert.bio}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {expert.skills.slice(0, 3).map((skill) => (
                          <Badge key={skill} variant="secondary" className="text-xs font-normal">
                            {skill}
                          </Badge>
                        ))}
                        {expert.skills.length > 3 && (
                          <Badge variant="secondary" className="text-xs font-normal">
                            +{expert.skills.length - 3}
                          </Badge>
                        )}
                      </div>
                    </CardContent>
                    <CardFooter className="border-t bg-secondary/5 pt-4 text-xs text-muted-foreground flex justify-between">
                      <span>{expert.projects.length} Verified Projects</span>
                      <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity text-primary" />
                    </CardFooter>
                  </Card>
                </a>
              </Link>
            ))}
            
            {filteredExperts.length === 0 && (
              <div className="col-span-full text-center py-12">
                <p className="text-muted-foreground">No experts found matching your search.</p>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
