import { useState, useRef } from "react";
import { Upload, FileSpreadsheet, AlertCircle, CheckCircle2, X, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface ParsedStation {
  name: string;
  address: string;
  federal_state: string | null;
  region: string | null;
  city: string | null;
  hours: string | null;
  phone: string | null;
  capacity: string | null;
  voters_count: number | null;
  registered: number | null;
  voted: number | null;
  latitude: number | null;
  longitude: number | null;
  is_active: boolean;
  isValid: boolean;
  errors: string[];
}

interface CSVImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImport: (stations: Omit<ParsedStation, "isValid" | "errors">[]) => void;
  isImporting: boolean;
}

const REQUIRED_COLUMNS = ["name", "address"];
const OPTIONAL_COLUMNS = ["federal_state", "region", "city", "hours", "phone", "capacity", "voters_count", "registered", "voted", "latitude", "longitude", "is_active"];
const VALID_CAPACITIES = ["Low", "Medium", "High"];
const VALID_FEDERAL_STATES = ["banadir", "puntland", "jubaland", "south_west", "galmudug", "hirshabelle", "somaliland"];
const VALID_REGIONS = ["Mogadishu", "Hargeisa", "Kismayo", "Bosaso", "Baidoa", "Garowe", "Beledweyne"];

export function CSVImportDialog({ open, onOpenChange, onImport, isImporting }: CSVImportDialogProps) {
  const [parsedData, setParsedData] = useState<ParsedStation[]>([]);
  const [parseError, setParseError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetState = () => {
    setParsedData([]);
    setParseError(null);
    setFileName(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleClose = () => {
    resetState();
    onOpenChange(false);
  };

  const downloadTemplate = () => {
    const headers = [...REQUIRED_COLUMNS, ...OPTIONAL_COLUMNS].join(",");
    const exampleRow1 = "Central Community Center,123 Main St District 1,banadir,Banadir,Mogadishu,6:00 AM - 8:00 PM,+252 123 456 789,Medium,120,500,320,2.0469,45.3182,true";
    const exampleRow2 = "Garowe Town Hall,Main Road,puntland,Nugaal,Garowe,7:00 AM - 7:00 PM,+252 987 654 321,High,,450,280,8.4054,48.4843,true";
    const csvContent = `${headers}\n${exampleRow1}\n${exampleRow2}`;
    
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "polling_stations_template.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const parseCSV = (content: string): void => {
    const lines = content.split(/\r?\n/).filter(line => line.trim());
    
    if (lines.length < 2) {
      setParseError("CSV file must have a header row and at least one data row");
      return;
    }

    // Parse header
    const headers = lines[0].split(",").map(h => h.trim().toLowerCase().replace(/['"]/g, ""));
    
    // Check required columns
    const missingRequired = REQUIRED_COLUMNS.filter(col => !headers.includes(col));
    if (missingRequired.length > 0) {
      setParseError(`Missing required columns: ${missingRequired.join(", ")}`);
      return;
    }

    // Parse data rows
    const parsed: ParsedStation[] = [];
    
    for (let i = 1; i < lines.length; i++) {
      const values = parseCSVLine(lines[i]);
      const errors: string[] = [];
      
      const getValue = (col: string): string => {
        const idx = headers.indexOf(col);
        return idx >= 0 && values[idx] ? values[idx].trim() : "";
      };

      const name = getValue("name");
      const address = getValue("address");
      const federalStateRaw = getValue("federal_state");
      const federal_state = federalStateRaw ? federalStateRaw.toLowerCase() : null;
      const region = getValue("region") || null;
      const city = getValue("city") || null;
      const hours = getValue("hours") || null;
      const phone = getValue("phone") || null;
      const capacity = getValue("capacity") || null;
      const latStr = getValue("latitude");
      const lngStr = getValue("longitude");
      const isActiveStr = getValue("is_active");
      const votersCountStr = getValue("voters_count");
      const registeredStr = getValue("registered");
      const votedStr = getValue("voted");

      // Validate required fields
      if (!name) errors.push("Name is required");
      if (!address) errors.push("Address is required");

      // Validate capacity
      if (capacity && !VALID_CAPACITIES.includes(capacity)) {
        errors.push(`Invalid capacity: ${capacity}. Must be Low, Medium, or High`);
      }

      // Validate federal_state
      if (federal_state && !VALID_FEDERAL_STATES.includes(federal_state)) {
        errors.push(
          `Invalid federal_state: ${federalStateRaw}. Must be one of: ${VALID_FEDERAL_STATES.join(", ")}`
        );
      }

      // Validate region (warn only)
      if (region && !VALID_REGIONS.includes(region)) {
        // Allow custom regions but log it
      }

      // Validate coordinates
      let latitude: number | null = null;
      let longitude: number | null = null;
      
      if (latStr) {
        const lat = parseFloat(latStr);
        if (isNaN(lat) || lat < -90 || lat > 90) {
          errors.push("Invalid latitude (must be between -90 and 90)");
        } else {
          latitude = lat;
        }
      }
      
      if (lngStr) {
        const lng = parseFloat(lngStr);
        if (isNaN(lng) || lng < -180 || lng > 180) {
          errors.push("Invalid longitude (must be between -180 and 180)");
        } else {
          longitude = lng;
        }
      }

      // Parse numeric fields
      const voters_count = votersCountStr ? parseInt(votersCountStr, 10) || null : null;
      const registered = registeredStr ? parseInt(registeredStr, 10) || null : null;
      const voted = votedStr ? parseInt(votedStr, 10) || null : null;

      if (voted != null && registered != null && voted > registered) {
        errors.push("Voted cannot exceed Registered");
      }

      // Parse is_active
      const is_active = isActiveStr.toLowerCase() !== "false" && isActiveStr !== "0";

      parsed.push({
        name,
        address,
        federal_state,
        region,
        city,
        hours,
        phone,
        capacity: VALID_CAPACITIES.includes(capacity || "") ? capacity : "Medium",
        voters_count,
        registered,
        voted,
        latitude,
        longitude,
        is_active,
        isValid: errors.length === 0,
        errors,
      });
    }

    setParsedData(parsed);
    setParseError(null);
  };

  // Handle CSV values with quotes and commas
  const parseCSVLine = (line: string): string[] => {
    const result: string[] = [];
    let current = "";
    let inQuotes = false;
    
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === "," && !inQuotes) {
        result.push(current.replace(/^["']|["']$/g, ""));
        current = "";
      } else {
        current += char;
      }
    }
    
    result.push(current.replace(/^["']|["']$/g, ""));
    return result;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith(".csv")) {
      setParseError("Please upload a CSV file");
      return;
    }

    setFileName(file.name);
    
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      parseCSV(content);
    };
    reader.onerror = () => {
      setParseError("Failed to read file");
    };
    reader.readAsText(file);
  };

  const handleImport = () => {
    const validStations = parsedData
      .filter(s => s.isValid)
      .map(({ isValid, errors, ...station }) => station);
    
    onImport(validStations);
  };

  const validCount = parsedData.filter(s => s.isValid).length;
  const invalidCount = parsedData.filter(s => !s.isValid).length;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[800px] max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5" />
            Import Polling Stations from CSV
          </DialogTitle>
          <DialogDescription>
            Upload a CSV file to bulk import polling stations. Download the template to see the expected format.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Template download */}
          <div className="space-y-2">
            <div className="flex items-center justify-between p-3 rounded-lg border border-border bg-muted/30">
              <div className="text-sm">
                <p className="font-medium text-foreground">Need a template?</p>
                <p className="text-muted-foreground">Download a sample CSV with the correct column headers</p>
              </div>
              <Button variant="outline" size="sm" onClick={downloadTemplate}>
                <Download className="h-4 w-4 mr-2" />
                Download Template
              </Button>
            </div>
            <p className="text-xs text-muted-foreground px-1">
              <span className="font-medium text-foreground">federal_state</span> must be one of (lowercase):{" "}
              <code className="rounded bg-muted px-1 py-0.5 text-foreground">banadir</code>,{" "}
              <code className="rounded bg-muted px-1 py-0.5 text-foreground">puntland</code>,{" "}
              <code className="rounded bg-muted px-1 py-0.5 text-foreground">jubaland</code>,{" "}
              <code className="rounded bg-muted px-1 py-0.5 text-foreground">south_west</code>,{" "}
              <code className="rounded bg-muted px-1 py-0.5 text-foreground">galmudug</code>,{" "}
              <code className="rounded bg-muted px-1 py-0.5 text-foreground">hirshabelle</code>,{" "}
              <code className="rounded bg-muted px-1 py-0.5 text-foreground">somaliland</code>.
            </p>
          </div>

          {/* File upload */}
          <div 
            className="border-2 border-dashed border-border rounded-lg p-8 text-center cursor-pointer hover:border-primary/50 transition-colors"
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              onChange={handleFileChange}
              className="hidden"
            />
            <Upload className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
            {fileName ? (
              <div className="flex items-center justify-center gap-2">
                <FileSpreadsheet className="h-5 w-5 text-primary" />
                <span className="font-medium text-foreground">{fileName}</span>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-6 w-6"
                  onClick={(e) => {
                    e.stopPropagation();
                    resetState();
                  }}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <>
                <p className="text-foreground font-medium">Click to upload or drag and drop</p>
                <p className="text-muted-foreground text-sm mt-1">CSV files only</p>
              </>
            )}
          </div>

          {/* Parse error */}
          {parseError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{parseError}</AlertDescription>
            </Alert>
          )}

          {/* Preview */}
          {parsedData.length > 0 && (
            <>
              <div className="flex items-center gap-4">
                <Badge variant="secondary" className="gap-1">
                  <CheckCircle2 className="h-3 w-3 text-success" />
                  {validCount} valid
                </Badge>
                {invalidCount > 0 && (
                  <Badge variant="destructive" className="gap-1">
                    <AlertCircle className="h-3 w-3" />
                    {invalidCount} with errors
                  </Badge>
                )}
              </div>

              <ScrollArea className="h-[300px] rounded-lg border border-border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[40px]">Status</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Address</TableHead>
                      <TableHead>Region</TableHead>
                      <TableHead>Federal State</TableHead>
                      <TableHead>Capacity</TableHead>
                      <TableHead>Errors</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {parsedData.map((station, idx) => (
                      <TableRow key={idx} className={station.isValid ? "" : "bg-destructive/5"}>
                        <TableCell>
                          {station.isValid ? (
                            <CheckCircle2 className="h-4 w-4 text-success" />
                          ) : (
                            <AlertCircle className="h-4 w-4 text-destructive" />
                          )}
                        </TableCell>
                        <TableCell className="font-medium">{station.name || "—"}</TableCell>
                        <TableCell className="text-muted-foreground max-w-[150px] truncate">
                          {station.address || "—"}
                        </TableCell>
                        <TableCell>{station.region || "—"}</TableCell>
                        <TableCell>{station.federal_state || "—"}</TableCell>
                        <TableCell>{station.capacity || "—"}</TableCell>
                        <TableCell className="text-destructive text-xs max-w-[200px]">
                          {station.errors.join("; ")}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </ScrollArea>
            </>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button 
            onClick={handleImport} 
            disabled={validCount === 0 || isImporting}
          >
            {isImporting ? "Importing..." : `Import ${validCount} Station${validCount !== 1 ? "s" : ""}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}