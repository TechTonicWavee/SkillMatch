"use client";
import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, FileText, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ResumeUploadProps { onUpload: (file: File) => Promise<void>; className?: string; }

export function ResumeUpload({ onUpload, className }: ResumeUploadProps) {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback(async (accepted: File[]) => {
    const f = accepted[0];
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) { setError("File must be under 5MB"); return; }
    setFile(f); setError(null); setUploading(true);
    try { await onUpload(f); } catch { setError("Upload failed. Please try again."); } finally { setUploading(false); }
  }, [onUpload]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, accept: { "application/pdf": [".pdf"] }, maxFiles: 1 });

  return (
    <div {...getRootProps()} className={cn("border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-colors", isDragActive ? "border-primary bg-primary/5" : "border-muted-foreground/30 hover:border-primary/60", className)}>
      <input {...getInputProps()} />
      {file ? (
        <div className="flex items-center gap-3 justify-center">
          <FileText className="h-8 w-8 text-primary" />
          <span className="font-medium">{file.name}</span>
          <button onClick={(e) => { e.stopPropagation(); setFile(null); }} aria-label="Remove file"><X className="h-4 w-4" /></button>
        </div>
      ) : (
        <div className="space-y-3">
          <Upload className="h-12 w-12 mx-auto text-muted-foreground" />
          <p className="text-lg font-medium">{isDragActive ? "Drop your resume here" : "Drag & drop your resume"}</p>
          <p className="text-sm text-muted-foreground">PDF only · Max 5MB</p>
        </div>
      )}
      {uploading && <p className="mt-4 text-sm text-primary animate-pulse">Uploading...</p>}
      {error && <p className="mt-4 text-sm text-destructive">{error}</p>}
    </div>
  );
}
