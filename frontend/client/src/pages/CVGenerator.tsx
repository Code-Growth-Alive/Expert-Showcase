import { useStore } from "@/lib/store";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Download, FileText, ChevronLeft } from "lucide-react";
import { useState, useRef } from "react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import CVTemplate from "@/components/CVTemplate";

export default function CVGenerator() {
  const { currentUser } = useStore();
  const [, setLocation] = useLocation();
  const [template, setTemplate] = useState<"modern" | "classic" | "minimal">("modern");
  const cvRef = useRef<HTMLDivElement>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  if (!currentUser) {
    setLocation("/login");
    return null;
  }

  const generatePDF = async () => {
    if (!cvRef.current) return;
    setIsGenerating(true);
    
    try {
      const element = cvRef.current;
      const canvas = await html2canvas(element, {
        scale: 2, // Higher quality
        useCORS: true,
        logging: false
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });
      
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
      
      const imgX = (pdfWidth - imgWidth * ratio) / 2;
      const imgY = 0; // Top align
      
      // Calculate height based on width ratio to maintain aspect ratio
      const finalImgHeight = imgHeight * (pdfWidth / imgWidth);

      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, finalImgHeight);
      pdf.save(`${currentUser.name.replace(/\s+/g, '_')}_CV.pdf`);
    } catch (error) {
      console.error("Error generating PDF:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="container px-4 md:px-6 py-10 h-[calc(100vh-4rem)]">
      <div className="flex flex-col lg:flex-row gap-8 h-full">
        {/* Controls Sidebar */}
        <div className="w-full lg:w-80 flex flex-col gap-6 shrink-0 h-full overflow-y-auto pb-10">
          <div>
            <Button variant="ghost" onClick={() => setLocation("/dashboard")} className="mb-4 pl-0 hover:bg-transparent hover:text-primary">
              <ChevronLeft className="mr-1 h-4 w-4" /> Back to Dashboard
            </Button>
            <h1 className="text-2xl font-serif font-bold">CV Generator</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Auto-generate a verified professional CV from your expert profile.
            </p>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Select Template</label>
              <Select value={template} onValueChange={(v: any) => setTemplate(v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select template" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="modern">Modern Professional</SelectItem>
                  <SelectItem value="classic">Classic Serif</SelectItem>
                  <SelectItem value="minimal">Swiss Minimalist</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Card className="bg-secondary/20 border-0">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3 mb-2">
                  <div className="h-8 w-8 rounded bg-green-100 text-green-700 flex items-center justify-center">
                    <FileText className="h-4 w-4" />
                  </div>
                  <span className="font-medium text-sm">Verified Data</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Your CV automatically includes your unique OXID ({currentUser.oxid}) on every project, validating your expertise to employers.
                </p>
              </CardContent>
            </Card>

            <Button onClick={generatePDF} disabled={isGenerating} className="w-full h-12 text-base">
              {isGenerating ? "Generating..." : "Download PDF"}
              <Download className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Preview Area */}
        <div className="flex-1 bg-secondary/30 rounded-xl border p-8 overflow-auto flex justify-center items-start shadow-inner">
          {/* CV Canvas - A4 Aspect Ratio */}
          <div ref={cvRef} className="shrink-0 transition-all duration-300">
            {/* Use shared CV template component for preview */}
            <CVTemplate expert={currentUser} template={template} />
          </div>
        </div>
      </div>
    </div>
  );
}
