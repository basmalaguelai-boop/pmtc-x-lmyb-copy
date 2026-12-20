// PhotoUpload — lets students upload a photo of their homework or a diagram
// they don't understand. The uploaded URL is sent to the LLM with file_urls
// so the tutor can analyze and explain the image.

import { useState, useRef } from "react";
import { Upload, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function PhotoUpload({ onPhotoUploaded, disabled }) {
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  async function handleUpload(file) {
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      onPhotoUploaded(file_url);
    } catch { /* let it bubble */ }
    setUploading(false);
  }

  return (
    <>
      <button
        onClick={() => fileInputRef.current?.click()}
        disabled={disabled || uploading}
        title="Importer une photo de ton devoir"
        className="w-9 h-9 rounded-2xl flex items-center justify-center shadow transition-all bg-amber-50 hover:bg-amber-100 text-amber-600 border-2 border-amber-200 disabled:opacity-40 flex-shrink-0"
      >
        {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
      </button>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleUpload(file);
          e.target.value = "";
        }}
      />
    </>
  );
}