"use client";

import { useState } from "react";
import { useSession } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

export default function ImportExportPage() {
  const [csvContent, setCsvContent] = useState("");
  const [importType, setImportType] = useState<"vocabulary" | "kanji">("vocabulary");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ success: boolean; message: string; importedCount: number; errorCount: number; errors?: string[] } | null>(null);

  const handleImport = async () => {
    if (!csvContent.trim()) {
      toast.error("Please paste CSV content");
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append('type', importType);
      formData.append('content', csvContent);

      const response = await fetch('/api/import', {
        method: 'POST',
        body: formData,
      });

      const importResult = await response.json();
      
      setResult(importResult);
      
      if (importResult.success) {
        toast.success(importResult.message);
      } else {
        toast.error(importResult.message);
      }
    } catch (error) {
      console.error("Import error:", error);
      toast.error("Failed to import CSV");
      setResult({
        success: false,
        message: "Failed to import CSV",
        importedCount: 0,
        errorCount: 1,
        errors: [error instanceof Error ? error.message : "Unknown error"]
      });
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async (type: "vocabulary" | "kanji") => {
    try {
      // Create export URL
      const url = `/api/export?type=${type}`;
      
      // Create a temporary link and trigger download
      const a = document.createElement('a');
      a.href = url;
      a.download = `${type}_export.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      toast.success(`${type} exported successfully`);
    } catch (error) {
      console.error("Export error:", error);
      toast.error(`Failed to export ${type}`);
    }
  };

  const sampleData = importType === "vocabulary" 
    ? "駐車\tちゅうしゃ\tparkir\n電車\tでんしゃ\tkereta listrik\n学校\tがっこう\tsekolah"
    : "人\tひと、じん\torang, manusia\n日\tひ、にち\thari, matahari\n本\tほん、もと\tbuku, asal";

  return (
    <div className="container mx-auto py-10">
      <h1 className="text-3xl font-bold mb-8">Import & Export</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Import Section */}
        <Card>
          <CardHeader>
            <CardTitle>Import Data</CardTitle>
            <CardDescription>Upload your vocabulary or kanji in CSV format</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Import Type</Label>
              <div className="flex space-x-4">
                <Button
                  variant={importType === "vocabulary" ? "default" : "outline"}
                  onClick={() => setImportType("vocabulary")}
                >
                  Vocabulary
                </Button>
                <Button
                  variant={importType === "kanji" ? "default" : "outline"}
                  onClick={() => setImportType("kanji")}
                >
                  Kanji
                </Button>
              </div>
            </div>

            <div>
              <Label htmlFor="csv-input">
                CSV Content (Paste your data here)
                <br />
                <span className="text-sm text-gray-500">
                  Format: {importType === "vocabulary" 
                    ? "Kanji, Hiragana, Meaning (tab or comma separated)" 
                    : "Character, Reading, Meaning (tab or comma separated)"}
                </span>
              </Label>
              <Textarea
                id="csv-input"
                value={csvContent}
                onChange={(e) => setCsvContent(e.target.value)}
                placeholder={sampleData}
                rows={8}
                className="font-mono text-sm"
              />
            </div>
            
            {result && (
              <div className={`p-4 rounded-md ${result.success ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
                <p><strong>Status:</strong> {result.message}</p>
                <p><strong>Imported:</strong> {result.importedCount} items</p>
                <p><strong>Errors:</strong> {result.errorCount} items</p>
                {result.errors && result.errors.length > 0 && (
                  <div className="mt-2">
                    <strong>Errors:</strong>
                    <ul className="list-disc list-inside mt-1">
                      {result.errors.map((error, index) => (
                        <li key={index} className="text-sm">{error}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </CardContent>
          <CardFooter>
            <Button 
              onClick={handleImport} 
              disabled={loading || !csvContent.trim()}
              className="w-full"
            >
              {loading ? "Importing..." : "Import CSV"}
            </Button>
          </CardFooter>
        </Card>

        {/* Export Section */}
        <Card>
          <CardHeader>
            <CardTitle>Export Data</CardTitle>
            <CardDescription>Download your vocabulary or kanji as CSV</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-4">
              <div>
                <h3 className="font-medium mb-2">Vocabulary Export</h3>
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={() => handleExport("vocabulary")}
                >
                  Download Vocabulary CSV
                </Button>
              </div>
              
              <div>
                <h3 className="font-medium mb-2">Kanji Export</h3>
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={() => handleExport("kanji")}
                >
                  Download Kanji CSV
                </Button>
              </div>
            </div>

            <div className="mt-6">
              <h3 className="font-medium mb-2">CSV Format Examples:</h3>
              <div className="bg-gray-50 p-4 rounded-md text-sm font-mono">
                <p><strong>{importType === "vocabulary" ? "Vocabulary" : "Kanji"}:</strong></p>
                {sampleData.split('\n').map((line, index) => (
                  <p key={index}>{line}</p>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}