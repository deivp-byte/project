import { useState, useCallback, useRef } from 'react';

/**
 * Custom Hook: useImageUpload
 * Simulates a realistic asynchronous multipart file upload with chunked progress
 * and local preview generation.
 * 
 * Education Note:
 * In a real backend with AWS S3, you would request a Presigned URL and PUT the file
 * tracking progress via XMLHttpRequest.upload.onprogress or Axios onUploadProgress.
 * Here we simulate the progress transitions with setInterval to deliver an
 * ultra-smooth Apple-grade UX.
 */
export function useImageUpload() {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploadError, setUploadError] = useState(null);
  const [isCompleted, setIsCompleted] = useState(false);

  const progressIntervalRef = useRef(null);

  /**
   * Cleans up any existing progress timers
   */
  const clearCurrentTimer = useCallback(() => {
    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current);
      progressIntervalRef.current = null;
    }
  }, []);

  /**
   * Reset the upload state completely
   */
  const resetUpload = useCallback(() => {
    clearCurrentTimer();
    setFile(null);
    setPreviewUrl(null);
    setIsUploading(false);
    setProgress(0);
    setUploadError(null);
    setIsCompleted(false);
  }, [clearCurrentTimer]);

  /**
   * Process a selected file, generate preview, and kick off simulated upload
   * @param {File} selectedFile 
   */
  const handleFileSelect = useCallback((selectedFile) => {
    if (!selectedFile) return;

    // Validation: Image files only
    if (!selectedFile.type.startsWith('image/')) {
      setUploadError('Solo se permiten archivos de imagen (JPEG, PNG, WebP).');
      return;
    }

    // Validation: Max 5MB
    const MAX_SIZE_MB = 5;
    if (selectedFile.size > MAX_SIZE_MB * 1024 * 1024) {
      setUploadError(`La imagen supera el límite de ${MAX_SIZE_MB}MB.`);
      return;
    }

    setUploadError(null);
    setFile(selectedFile);
    setIsCompleted(false);
    setProgress(0);
    setIsUploading(true);

    // Generate local base64/data preview using FileReader
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target.result;
      setPreviewUrl(dataUrl);

      // Simulate chunked upload progress
      clearCurrentTimer();
      let currentProgress = 5;
      setProgress(currentProgress);

      progressIntervalRef.current = setInterval(() => {
        currentProgress += Math.floor(Math.random() * 20) + 15;

        if (currentProgress >= 100) {
          currentProgress = 100;
          setProgress(100);
          setIsUploading(false);
          setIsCompleted(true);
          clearCurrentTimer();
        } else {
          setProgress(currentProgress);
        }
      }, 250);
    };

    reader.onerror = () => {
      setUploadError('Error al leer el archivo en el navegador.');
      setIsUploading(false);
    };

    reader.readAsDataURL(selectedFile);
  }, [clearCurrentTimer]);

  return {
    file,
    previewUrl,
    isUploading,
    progress,
    uploadError,
    isCompleted,
    handleFileSelect,
    resetUpload,
  };
}
