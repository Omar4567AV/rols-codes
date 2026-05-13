import React, { useCallback, useState } from 'react';
import { Upload, X, Loader } from 'lucide-react';
import styles from './ImageUploader.module.css';

export interface UploadedFile {
  url: string;
  publicId: string;
  preview?: string; // local blob URL before upload
}

interface ImageUploaderProps {
  label?: string;
  multiple?: boolean;
  maxFiles?: number;
  value: UploadedFile[];
  onChange: (files: UploadedFile[]) => void;
  onUpload: (files: File[]) => Promise<UploadedFile[]>;
  onDelete?: (publicId: string) => Promise<void>;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  label = 'Images',
  multiple = true,
  maxFiles = 5,
  value,
  onChange,
  onUpload,
  onDelete,
}) => {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleFiles = useCallback(
    async (files: FileList | null) => {
      if (!files || files.length === 0) return;
      const toUpload = Array.from(files).slice(0, maxFiles - value.length);
      if (toUpload.length === 0) return;

      // Show local previews immediately
      const previews: UploadedFile[] = toUpload.map((f) => ({
        url: URL.createObjectURL(f),
        publicId: '',
        preview: URL.createObjectURL(f),
      }));
      onChange([...value, ...previews]);

      setUploading(true);
      try {
        const uploaded = await onUpload(toUpload);
        // Replace previews with real uploaded data
        onChange([
          ...value,
          ...uploaded,
        ]);
      } catch {
        // Revert previews on error
        onChange(value);
      } finally {
        setUploading(false);
      }
    },
    [value, onChange, onUpload, maxFiles]
  );

  const handleRemove = async (item: UploadedFile, index: number) => {
    const next = value.filter((_, i) => i !== index);
    onChange(next);
    if (onDelete && item.publicId) {
      await onDelete(item.publicId).catch(() => null);
    }
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  return (
    <div className={styles.wrapper}>
      {label && <p className={styles.label}>{label}</p>}

      <div className={styles.grid}>
        {/* Existing images */}
        {value.map((item, i) => (
          <div key={i} className={styles.thumb}>
            <img src={item.url} alt={`Image ${i + 1}`} />
            {item.publicId === '' && (
              <div className={styles.uploading}>
                <Loader size={16} className={styles.spin} />
              </div>
            )}
            <button
              type="button"
              className={styles.remove}
              onClick={() => handleRemove(item, i)}
              aria-label="Remove image"
            >
              <X size={12} />
            </button>
          </div>
        ))}

        {/* Drop zone */}
        {value.length < maxFiles && (
          <label
            className={`${styles.dropzone} ${dragging ? styles.dragging : ''}`}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
          >
            <input
              type="file"
              accept="image/*"
              multiple={multiple}
              className={styles.fileInput}
              onChange={(e) => handleFiles(e.target.files)}
              disabled={uploading}
            />
            {uploading ? (
              <Loader size={20} className={styles.spin} />
            ) : (
              <>
                <Upload size={20} />
                <span>Upload{multiple ? ` (max ${maxFiles})` : ''}</span>
              </>
            )}
          </label>
        )}
      </div>
    </div>
  );
};
