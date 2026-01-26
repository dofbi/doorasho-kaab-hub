import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Trash2, GripVertical } from "lucide-react";

interface TeamMember {
  name: string;
  role: string;
  image?: string;
  bio?: string;
}

interface TeamEditorProps {
  members: TeamMember[];
  onChange: (members: TeamMember[]) => void;
}

export function TeamEditor({ members, onChange }: TeamEditorProps) {
  const addMember = () => {
    onChange([...members, { name: "", role: "", image: "", bio: "" }]);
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
                  <Label>Photo URL (optional)</Label>
                  <Input
                    value={member.image || ""}
                    onChange={(e) => updateMember(index, { image: e.target.value })}
                    placeholder="https://..."
                  />
                </div>

                <div className="space-y-2">
                  <Label>Bio (optional)</Label>
                  <Textarea
                    value={member.bio || ""}
                    onChange={(e) => updateMember(index, { bio: e.target.value })}
                    placeholder="Brief bio..."
                    rows={2}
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
