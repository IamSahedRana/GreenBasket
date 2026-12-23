"use client";

import { useState } from "react";
import { Loader2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError } from "@/lib/api";

type ImageUploadProps = {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  showUrlInput?: boolean;
};

export function ImageUpload({ value, onChange, label = "Image", showUrlInput = true }: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [urlInput, setUrlInput] = useState("");

  const upload = async (file: File) => {
    setUploading(true);
    try {
      const form = new FormData();
      form.append("image", file);
      const response = await fetch("/api/uploads", { method: "POST", credentials: "include", body: form });
      const parsed = (await response.json().catch(() => null)) as
        | { success?: boolean; data?: { url?: string }; message?: string }
        | null;
      if (!response.ok || !parsed?.success || !parsed.data?.url) {
        throw new ApiError(parsed?.message ?? "Upload failed.", response.status);
      }
      onChange(parsed.data.url);
      toast.success("Image uploaded.");
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div className="flex flex-wrap items-center gap-3">
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="Preview" className="size-16 rounded-md object-cover ring-1 ring-border" />
        ) : null}
        <Input
          type="file"
          accept="image/*"
          className="max-w-64"
          disabled={uploading}
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void upload(file);
          }}
        />
        {uploading ? <Loader2 className="size-4 animate-spin text-muted-foreground" /> : <Upload className="size-4 text-muted-foreground" />}
      </div>
      {showUrlInput ? (
        <div className="flex gap-2">
          <Input
            value={urlInput}
            placeholder="Or paste an image URL"
            onChange={(event) => setUrlInput(event.target.value)}
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              if (urlInput.trim()) {
                onChange(urlInput.trim());
                setUrlInput("");
              }
            }}
          >
            Use URL
          </Button>
        </div>
      ) : null}
      {value ? <p className="break-all text-xs text-muted-foreground">{value}</p> : null}
    </div>
  );
}
