"use client";

import { useState, useRef } from "react";
import { Upload, FileText, Link as LinkIcon, Video, X, CheckCircle2, Loader2 } from "lucide-react";
import { useNotebook } from "./notebook-context";

export default function UploadZone() {
  const { addFile, updateFileStatus } = useNotebook();
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  function handleFiles(files: FileList) {
    for (const file of Array.from(files)) {
      const id = Math.random().toString(36).slice(2, 9);
      const ext = file.name.split(".").pop()?.toLowerCase();
      const typeMap: Record<string, "pdf" | "doc" | "ppt" | "txt" | "image"> = {
        pdf: "pdf", doc: "doc", docx: "doc", ppt: "ppt", pptx: "ppt",
        txt: "txt", md: "txt", csv: "txt",
        png: "image", jpg: "image", jpeg: "image", gif: "image", webp: "image",
      };
      addFile({ id, name: file.name, type: typeMap[ext || ""] || "pdf", size: file.size, status: "uploading", progress: 0, uploadedAt: new Date().toISOString() });

      let progress = 0;
      const interval = setInterval(() => {
        progress += Math.random() * 15 + 5;
        if (progress >= 100) {
          clearInterval(interval);
          updateFileStatus(id, "processing", 100);
          setTimeout(() => updateFileStatus(id, "ready", 100), 1500);
        } else {
          updateFileStatus(id, "uploading", Math.min(progress, 99));
        }
      }, 200);
    }
  }

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFiles(e.dataTransfer.files); }}
      onClick={() => inputRef.current?.click()}
      className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 transition-all ${
        dragOver ? "border-primary bg-primary/5" : "border-border/50 hover:border-primary/30 hover:bg-muted/20"
      }`}
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 mb-4">
        <Upload className="h-6 w-6 text-primary" />
      </div>
      <p className="text-sm font-medium text-foreground mb-1">Drop files here or click to upload</p>
      <p className="text-xs text-muted-foreground mb-4">PDF, DOC, PPT, TXT, Images (up to 50MB)</p>
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <button onClick={(e) => { e.stopPropagation(); }} className="flex items-center gap-1.5 rounded-lg border border-border/50 px-3 py-1.5 hover:bg-muted/50 transition-colors">
          <LinkIcon className="h-3 w-3" /> Paste URL
        </button>
        <button onClick={(e) => { e.stopPropagation(); }} className="flex items-center gap-1.5 rounded-lg border border-border/50 px-3 py-1.5 hover:bg-muted/50 transition-colors">
          <Video className="h-3 w-3" /> YouTube Link
        </button>
      </div>
      <input ref={inputRef} type="file" multiple className="hidden" onChange={(e) => e.target.files && handleFiles(e.target.files)}
        accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.md,.csv,.png,.jpg,.jpeg,.gif,.webp" />
    </div>
  );
}

export function UploadProgress({ files }: { files: { id: string; name: string; status: string; progress: number }[] }) {
  const uploading = files.filter((f) => f.status === "uploading" || f.status === "processing");
  if (uploading.length === 0) return null;

  return (
    <div className="space-y-2">
      {uploading.map((f) => (
        <div key={f.id} className="flex items-center gap-3 rounded-xl border border-border/50 bg-card p-3">
          {f.status === "processing" ? (
            <Loader2 className="h-4 w-4 animate-spin text-primary shrink-0" />
          ) : (
            <FileText className="h-4 w-4 text-primary shrink-0" />
          )}
          <div className="flex-1 min-w-0">
            <p className="text-xs text-foreground truncate">{f.name}</p>
            <div className="mt-1 h-1 rounded-full bg-muted overflow-hidden">
              <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${f.progress}%` }} />
            </div>
          </div>
          <span className="text-[10px] text-muted-foreground tabular-nums">{Math.round(f.progress)}%</span>
        </div>
      ))}
    </div>
  );
}
