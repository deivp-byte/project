import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UploadCloud, CheckCircle2, X, Image as ImageIcon, Loader2, Sparkles, Film } from 'lucide-react';
import { cn } from '../../utils/cn';

/**
 * ImageUploadInput Component
 * Differential 35mm Contact Sheet Uploader with realistic progress simulation,
 * local preview lightbox, and full Light/Dark mode responsiveness.
 */
export function ImageUploadInput({
  uploadState,
  label = "Adjuntar fotografía de tu entrada o fotograma",
}) {
  const {
    file,
    previewUrl,
    isUploading,
    progress,
    uploadError,
    isCompleted,
    handleFileSelect,
    resetUpload,
  } = uploadState;

  const fileInputRef = useRef(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const onFileChange = (e) => {
    const selected = e.target.files?.[0];
    if (selected) {
      handleFileSelect(selected);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile) {
      handleFileSelect(droppedFile);
    }
  };

  return (
    <div className="w-full space-y-2">
      {/* Label and guidance */}
      <div className="flex items-center justify-between text-xs">
        <label className="font-semibold text-paper-text dark:text-slate-200 flex items-center gap-1.5">
          <Film className="w-3.5 h-3.5 text-amber-500" />
          <span>{label}</span>
        </label>
        <span className="text-[11px] font-mono text-paper-muted dark:text-cinema-muted">
          JPG, PNG o WebP (Hasta 5MB)
        </span>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/png, image/jpeg, image/webp"
        className="hidden"
        onChange={onFileChange}
      />

      {/* Upload Box Area */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !file && fileInputRef.current?.click()}
        className={cn(
          "relative overflow-hidden rounded-2xl border transition-all duration-300",
          !file && "cursor-pointer p-6 flex flex-col items-center justify-center text-center gap-2",
          file ? "p-3.5 bg-paper-elevated dark:bg-[#0A0C12] border-black/10 dark:border-white/10" : "bg-black/[0.02] dark:bg-white/[0.02] hover:bg-black/[0.04] dark:hover:bg-white/[0.05]",
          isDragOver ? "border-amber-500 bg-amber-500/10 scale-[1.01]" : "border-dashed border-black/15 dark:border-white/15",
          uploadError && "border-rose-500/50 bg-rose-500/5"
        )}
      >
        {/* EMPTY STATE */}
        {!file && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center gap-2 text-paper-muted dark:text-cinema-muted"
          >
            <div className="w-12 h-12 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 flex items-center justify-center text-amber-500 shadow-sm transition-transform duration-200 hover:scale-110">
              <UploadCloud className="w-6 h-6 stroke-[1.75]" />
            </div>
            <div>
              <p className="text-xs font-bold text-paper-text dark:text-white">
                Arrastra tu imagen o haz clic para seleccionarla
              </p>
              <p className="text-[11px] font-mono text-paper-muted dark:text-cinema-muted mt-0.5">
                Emulación de buffer multipart con vista previa inmediata
              </p>
            </div>
          </motion.div>
        )}

        {/* UPLOADING OR COMPLETED STATE */}
        {file && (
          <div className="flex items-center gap-4 w-full">
            {/* Thumbnail Preview */}
            <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-black/10 dark:bg-black/60 border border-black/10 dark:border-white/10 flex-shrink-0">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Vista previa del archivo"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <ImageIcon className="w-6 h-6 text-slate-400" />
                </div>
              )}

              {/* Spinner overlay */}
              {isUploading && (
                <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] flex items-center justify-center">
                  <Loader2 className="w-6 h-6 text-amber-400 animate-spin" />
                </div>
              )}
            </div>

            {/* Progress Info */}
            <div className="flex-1 min-w-0 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-paper-text dark:text-white truncate max-w-[200px] sm:max-w-[260px]">
                  {file.name}
                </span>

                {isUploading && (
                  <span className="text-[11px] font-mono text-amber-600 dark:text-amber-400 font-bold flex items-center gap-1">
                    <Loader2 className="w-3 h-3 animate-spin" />
                    {progress}%
                  </span>
                )}

                {isCompleted && (
                  <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20 font-mono">
                    <CheckCircle2 className="w-3 h-3" />
                    Procesada
                  </span>
                )}
              </div>

              {/* Progress bar */}
              <div className="w-full h-2 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden relative">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ ease: "easeOut", duration: 0.2 }}
                  className={cn(
                    "h-full rounded-full transition-all duration-200",
                    isCompleted
                      ? "bg-emerald-500 shadow-sm"
                      : "bg-amber-400 dark:bg-amber-400 shadow-glow-amber"
                  )}
                />
              </div>

              {/* File details */}
              <div className="flex items-center justify-between text-[10px] font-mono text-paper-muted dark:text-cinema-muted">
                <span>{(file.size / (1024 * 1024)).toFixed(2)} MB</span>
                <span>{isUploading ? 'Generando stream...' : 'Archivo listo'}</span>
              </div>
            </div>

            {/* Clear Button */}
            <button
              type="button"
              onClick={resetUpload}
              className="p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-black/5 dark:hover:bg-white/10 transition-colors focus:outline-none flex-shrink-0"
              title="Quitar archivo"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {uploadError && (
        <p className="text-xs text-rose-500 flex items-center gap-1.5 mt-1 font-medium">
          <X className="w-3.5 h-3.5" />
          {uploadError}
        </p>
      )}
    </div>
  );
}
