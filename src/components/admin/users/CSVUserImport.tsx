import { useState, useRef } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Upload, Loader2, Download, CheckCircle2, XCircle } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import type { Database } from "@/integrations/supabase/types";

type AppRole = Database["public"]["Enums"]["app_role"];

interface CSVUser {
  full_name: string;
  email: string;
  password: string;
  role: AppRole;
  current_city?: string;
  polling_station_id?: string;
}

interface ImportResult {
  email: string;
  success: boolean;
  error?: string;
}

export function CSVUserImport() {
  const [open, setOpen] = useState(false);
  const [importing, setImporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState<ImportResult[]>([]);
  const [parsedUsers, setParsedUsers] = useState<CSVUser[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const parseCSV = (content: string): CSVUser[] => {
    const lines = content.trim().split("\n");
    if (lines.length < 2) return [];

    const headers = lines[0].toLowerCase().split(",").map(h => h.trim());
    const nameIdx = headers.findIndex(h => h === "full_name" || h === "name");
    const emailIdx = headers.findIndex(h => h === "email");
    const passwordIdx = headers.findIndex(h => h === "password");
    const roleIdx = headers.findIndex(h => h === "role");
    const cityIdx = headers.findIndex(h => h === "current_city" || h === "city");
    const stationIdx = headers.findIndex(h => h === "polling_station_id" || h === "station_id");

    if (emailIdx === -1) {
      toast({
        title: "Invalid CSV",
        description: "CSV must have an 'email' column",
        variant: "destructive",
      });
      return [];
    }

    const users: CSVUser[] = [];
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(",").map(v => v.trim().replace(/^["']|["']$/g, ""));
      if (values.length < 2) continue;

      const role = roleIdx !== -1 ? values[roleIdx]?.toLowerCase() : "viewer";
      const validRole = ["admin", "moderator", "viewer"].includes(role) ? role as AppRole : "viewer";

      users.push({
        full_name: nameIdx !== -1 ? values[nameIdx] || "" : "",
        email: values[emailIdx] || "",
        password: passwordIdx !== -1 ? values[passwordIdx] || "" : generatePassword(),
        role: validRole,
        current_city: cityIdx !== -1 ? values[cityIdx] || undefined : undefined,
        polling_station_id: stationIdx !== -1 ? values[stationIdx] || undefined : undefined,
      });
    }

    return users.filter(u => u.email && u.email.includes("@"));
  };

  const generatePassword = () => {
    const uppercase = "ABCDEFGHJKLMNPQRSTUVWXYZ";
    const lowercase = "abcdefghjkmnpqrstuvwxyz";
    const numbers = "23456789";
    const special = "!@#$%&*";
    
    // Ensure at least one of each required type
    let password = "";
    password += uppercase.charAt(Math.floor(Math.random() * uppercase.length));
    password += lowercase.charAt(Math.floor(Math.random() * lowercase.length));
    password += numbers.charAt(Math.floor(Math.random() * numbers.length));
    password += special.charAt(Math.floor(Math.random() * special.length));
    
    // Fill remaining characters
    const allChars = uppercase + lowercase + numbers + special;
    for (let i = 4; i < 12; i++) {
      password += allChars.charAt(Math.floor(Math.random() * allChars.length));
    }
    
    // Shuffle the password
    return password.split('').sort(() => Math.random() - 0.5).join('');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const users = parseCSV(content);
      setParsedUsers(users);
      setResults([]);
      if (users.length > 0) {
        toast({
          title: `${users.length} users parsed`,
          description: "Review and click Import to proceed",
        });
      }
    };
    reader.readAsText(file);
  };

  const importUsers = async () => {
    if (parsedUsers.length === 0) return;

    setImporting(true);
    setProgress(0);
    setResults([]);

    const { data: { session } } = await supabase.auth.getSession();
    const importResults: ImportResult[] = [];

    for (let i = 0; i < parsedUsers.length; i++) {
      const user = parsedUsers[i];
      try {
        const response = await fetch(
          `https://xclymrsgvnenmdndratd.supabase.co/functions/v1/create-admin-user`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${session?.access_token}`,
            },
            body: JSON.stringify({
              email: user.email,
              password: user.password,
              fullName: user.full_name,
              role: user.role,
              currentCity: user.current_city,
              pollingStationId: user.polling_station_id,
            }),
          }
        );

        const data = await response.json();
        if (!response.ok) {
          importResults.push({ email: user.email, success: false, error: data.error });
        } else {
          importResults.push({ email: user.email, success: true });
        }
      } catch (error) {
        importResults.push({ email: user.email, success: false, error: "Network error" });
      }

      setProgress(((i + 1) / parsedUsers.length) * 100);
      setResults([...importResults]);
    }

    setImporting(false);
    queryClient.invalidateQueries({ queryKey: ["admin-users"] });

    const successCount = importResults.filter(r => r.success).length;
    toast({
      title: "Import complete",
      description: `${successCount} of ${parsedUsers.length} users imported successfully`,
    });
  };

  const downloadTemplate = () => {
    const template = "full_name,email,password,role,current_city,polling_station_id\nJohn Doe,john@example.com,SecurePass123!,viewer,Garowe,\nJane Smith,jane@example.com,AnotherPass456!,moderator,Mogadishu,";
    const blob = new Blob([template], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "users_template.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const resetDialog = () => {
    setParsedUsers([]);
    setResults([]);
    setProgress(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => {
      setOpen(isOpen);
      if (!isOpen) resetDialog();
    }}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Upload className="mr-2 h-4 w-4" />
          Import CSV
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Bulk Import Users</DialogTitle>
          <DialogDescription>
            Upload a CSV file to import multiple users at once
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={downloadTemplate}>
              <Download className="mr-2 h-4 w-4" />
              Download Template
            </Button>
            <span className="text-xs text-muted-foreground">
              Columns: full_name, email, password, role, current_city, polling_station_id
            </span>
          </div>

          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              onChange={handleFileChange}
              className="block w-full text-sm text-muted-foreground
                file:mr-4 file:py-2 file:px-4
                file:rounded-md file:border-0
                file:text-sm file:font-medium
                file:bg-primary file:text-primary-foreground
                hover:file:bg-primary/90
                cursor-pointer"
            />
          </div>

          {parsedUsers.length > 0 && results.length === 0 && (
            <div className="rounded-md border p-3">
              <p className="text-sm font-medium">Ready to import {parsedUsers.length} users:</p>
              <ul className="mt-2 max-h-32 overflow-y-auto text-xs text-muted-foreground">
                {parsedUsers.slice(0, 5).map((u, i) => (
                  <li key={i}>{u.email} ({u.role})</li>
                ))}
                {parsedUsers.length > 5 && (
                  <li>...and {parsedUsers.length - 5} more</li>
                )}
              </ul>
            </div>
          )}

          {importing && (
            <div className="space-y-2">
              <Progress value={progress} />
              <p className="text-xs text-muted-foreground text-center">
                Importing... {Math.round(progress)}%
              </p>
            </div>
          )}

          {results.length > 0 && !importing && (
            <div className="rounded-md border p-3 max-h-48 overflow-y-auto">
              <p className="text-sm font-medium mb-2">Import Results:</p>
              <ul className="space-y-1 text-xs">
                {results.map((r, i) => (
                  <li key={i} className="flex items-center gap-2">
                    {r.success ? (
                      <CheckCircle2 className="h-3 w-3 text-green-500" />
                    ) : (
                      <XCircle className="h-3 w-3 text-destructive" />
                    )}
                    <span className={r.success ? "" : "text-destructive"}>
                      {r.email} {r.error && `- ${r.error}`}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Close
          </Button>
          <Button
            onClick={importUsers}
            disabled={importing || parsedUsers.length === 0 || results.length > 0}
          >
            {importing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Import {parsedUsers.length > 0 ? `${parsedUsers.length} Users` : ""}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
