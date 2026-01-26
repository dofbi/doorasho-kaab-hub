import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Trash2, GripVertical } from "lucide-react";

interface TeamMember {
  name: string;
  name_so?: string;
  role: string;
  role_so?: string;
  image?: string;
  bio?: string;
  bio_so?: string;
}

interface TeamEditorProps {
  members: TeamMember[];
  onChange: (members: TeamMember[]) => void;
}

export function TeamEditor({ members, onChange }: TeamEditorProps) {
  const addMember = () => {
    onChange([...members, { name: "", name_so: "", role: "", role_so: "", image: "", bio: "", bio_so: "" }]);
  };

  const updateMember = (index: number, updates: Partial<TeamMember>) => {
    const updated = members.map((m, i) => (i === index ? { ...m, ...updates } : m));
    onChange(updated);
  };

  const removeMember = (index: number) => {
    onChange(members.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label className="text-base font-semibold">Team Members</Label>
        <Button type="button" variant="outline" size="sm" onClick={addMember}>
          <Plus className="h-4 w-4 mr-1" />
          Add Member
        </Button>
      </div>

      {members.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-4">
          No team members yet. Click "Add Member" to get started.
        </p>
      ) : (
        <div className="space-y-3">
          {members.map((member, index) => (
            <Card key={index}>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <GripVertical className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Member {index + 1}</span>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeMember(index)}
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
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <Label>Name</Label>
                        <Input
                          value={member.name}
                          onChange={(e) => updateMember(index, { name: e.target.value })}
                          placeholder="Jane Smith"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Role/Position</Label>
                        <Input
                          value={member.role}
                          onChange={(e) => updateMember(index, { role: e.target.value })}
                          placeholder="Product Manager"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Bio</Label>
                      <Textarea
                        value={member.bio || ""}
                        onChange={(e) => updateMember(index, { bio: e.target.value })}
                        placeholder="Brief bio..."
                        rows={2}
                      />
                    </div>
                  </TabsContent>

                  <TabsContent value="somali" className="space-y-3 mt-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <Label>Name (Somali)</Label>
                        <Input
                          value={member.name_so || ""}
                          onChange={(e) => updateMember(index, { name_so: e.target.value })}
                          placeholder="Magaca"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Role/Position (Somali)</Label>
                        <Input
                          value={member.role_so || ""}
                          onChange={(e) => updateMember(index, { role_so: e.target.value })}
                          placeholder="Doorka"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Bio (Somali)</Label>
                      <Textarea
                        value={member.bio_so || ""}
                        onChange={(e) => updateMember(index, { bio_so: e.target.value })}
                        placeholder="Taariikhda gaaban..."
                        rows={2}
                      />
                    </div>
                  </TabsContent>
                </Tabs>

                <div className="space-y-2 pt-2 border-t">
                  <Label>Photo URL (shared)</Label>
                  <Input
                    value={member.image || ""}
                    onChange={(e) => updateMember(index, { image: e.target.value })}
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
