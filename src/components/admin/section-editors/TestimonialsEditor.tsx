import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Trash2, GripVertical } from "lucide-react";

interface Testimonial {
  quote: string;
  quote_so?: string;
  author: string;
  author_so?: string;
  role?: string;
  role_so?: string;
  image?: string;
}

interface TestimonialsEditorProps {
  testimonials: Testimonial[];
  onChange: (testimonials: Testimonial[]) => void;
}

export function TestimonialsEditor({ testimonials, onChange }: TestimonialsEditorProps) {
  const addTestimonial = () => {
    onChange([...testimonials, { quote: "", quote_so: "", author: "", author_so: "", role: "", role_so: "", image: "" }]);
  };

  const updateTestimonial = (index: number, updates: Partial<Testimonial>) => {
    const updated = testimonials.map((t, i) => (i === index ? { ...t, ...updates } : t));
    onChange(updated);
  };

  const removeTestimonial = (index: number) => {
    onChange(testimonials.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label className="text-base font-semibold">Testimonials</Label>
        <Button type="button" variant="outline" size="sm" onClick={addTestimonial}>
          <Plus className="h-4 w-4 mr-1" />
          Add Testimonial
        </Button>
      </div>

      {testimonials.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-4">
          No testimonials yet. Click "Add Testimonial" to get started.
        </p>
      ) : (
        <div className="space-y-3">
          {testimonials.map((testimonial, index) => (
            <Card key={index}>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <GripVertical className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Testimonial {index + 1}</span>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeTestimonial(index)}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>

                <Tabs defaultValue="english" className="w-full">
                  <TabsList className="grid w-full grid-cols-2 max-w-[200px]">
                    <TabsTrigger value="english">English</TabsTrigger>
                    <TabsTrigger value="somali">Somali</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="english" className="space-y-3 mt-3">
                    <div className="space-y-2">
                      <Label>Quote</Label>
                      <Textarea
                        value={testimonial.quote}
                        onChange={(e) => updateTestimonial(index, { quote: e.target.value })}
                        placeholder="What they said..."
                        rows={2}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <Label>Author Name</Label>
                        <Input
                          value={testimonial.author}
                          onChange={(e) => updateTestimonial(index, { author: e.target.value })}
                          placeholder="John Doe"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Role/Title</Label>
                        <Input
                          value={testimonial.role || ""}
                          onChange={(e) => updateTestimonial(index, { role: e.target.value })}
                          placeholder="CEO, Company"
                        />
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="somali" className="space-y-3 mt-3">
                    <div className="space-y-2">
                      <Label>Quote (Somali)</Label>
                      <Textarea
                        value={testimonial.quote_so || ""}
                        onChange={(e) => updateTestimonial(index, { quote_so: e.target.value })}
                        placeholder="Waxay yidhaahdeen..."
                        rows={2}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <Label>Author Name (Somali)</Label>
                        <Input
                          value={testimonial.author_so || ""}
                          onChange={(e) => updateTestimonial(index, { author_so: e.target.value })}
                          placeholder="Magaca qoraaga"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Role/Title (Somali)</Label>
                        <Input
                          value={testimonial.role_so || ""}
                          onChange={(e) => updateTestimonial(index, { role_so: e.target.value })}
                          placeholder="Doorka, Shirkadda"
                        />
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>

                <div className="space-y-2 pt-2 border-t">
                  <Label>Photo URL (shared)</Label>
                  <Input
                    value={testimonial.image || ""}
                    onChange={(e) => updateTestimonial(index, { image: e.target.value })}
                    placeholder="https://..."
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
