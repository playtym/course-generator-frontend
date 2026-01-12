import React, { useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { uploadAttachment } from '../services/api';

const FileUploader = ({
  onUploadSuccess,
  acceptedTypes = ['image', 'video', 'audio'],
  courseId,
  blockNumber,
  subBlockIndex
}) => {
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState(null); // 'success' | 'error'
  const [statusMessage, setStatusMessage] = useState('');

  // Define file size limits (in bytes)
  const maxSizes = {
    image: 10 * 1024 * 1024,   // 10 MB
    video: 100 * 1024 * 1024,  // 100 MB
    audio: 50 * 1024 * 1024    // 50 MB
  };

  // Define accepted MIME types
  const acceptedMimeTypes = {
    image: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
    video: ['video/mp4', 'video/webm', 'video/quicktime'],
    audio: ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/mp3']
  };

  // Build accept object for dropzone
  const getAcceptObject = () => {
    const accept = {};
    acceptedTypes.forEach(type => {
      acceptedMimeTypes[type]?.forEach(mime => {
        accept[mime] = [];
      });
    });
    return accept;
  };

  // Determine file type from MIME type
  const getFileType = (mimeType) => {
    for (const [type, mimes] of Object.entries(acceptedMimeTypes)) {
      if (mimes.includes(mimeType)) {
        return type;
      }
    }
    return null;
  };

  // Validate file size
  const validateFileSize = (file) => {
    const fileType = getFileType(file.type);
    if (!fileType) return { valid: false, error: `Unsupported file type: ${file.type}` };

    const maxSize = maxSizes[fileType];
    if (file.size > maxSize) {
      return {
        valid: false,
        error: `File too large. Max size for ${fileType}: ${maxSize / (1024 * 1024)}MB`
      };
    }

    return { valid: true };
  };

  const onDrop = async (acceptedFiles, rejectedFiles) => {
    // Handle rejected files
    if (rejectedFiles.length > 0) {
      const rejection = rejectedFiles[0];
      const error = rejection.errors[0]?.message || 'File rejected';
      setUploadStatus('error');
      setStatusMessage(error);
      setTimeout(() => setUploadStatus(null), 5000);
      return;
    }

    if (acceptedFiles.length === 0) return;

    const file = acceptedFiles[0];

    // Validate file size
    const validation = validateFileSize(file);
    if (!validation.valid) {
      setUploadStatus('error');
      setStatusMessage(validation.error);
      setTimeout(() => setUploadStatus(null), 5000);
      return;
    }

    setUploading(true);
    setUploadStatus(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const result = await uploadAttachment(
        courseId,
        blockNumber,
        subBlockIndex,
        formData
      );

      setUploadStatus('success');
      setStatusMessage(`${file.name} uploaded successfully`);

      // Call success callback with markdown snippet and attachment data
      onUploadSuccess?.(result.markdown_snippet, result.attachment);

      // Clear success message after 3 seconds
      setTimeout(() => setUploadStatus(null), 3000);
    } catch (error) {
      console.error('Upload failed:', error);
      setUploadStatus('error');
      setStatusMessage(error.message || 'Upload failed. Please try again.');
      setTimeout(() => setUploadStatus(null), 5000);
    } finally {
      setUploading(false);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: getAcceptObject(),
    maxFiles: 1,
    disabled: uploading
  });

  return (
    <div className="w-full">
      <div
        {...getRootProps()}
        className={`
          border-2 border-dashed rounded-lg p-8 text-center cursor-pointer
          transition-all duration-200
          ${isDragActive
            ? 'border-blue-500 bg-blue-50'
            : 'border-gray-300 hover:border-gray-400'
          }
          ${uploading ? 'opacity-50 cursor-not-allowed' : ''}
        `}
      >
        <input {...getInputProps()} />

        <div className="flex flex-col items-center gap-3">
          {uploading ? (
            <>
              <Loader2 className="h-12 w-12 text-blue-500 animate-spin" />
              <p className="text-sm text-gray-600 font-medium">Uploading...</p>
            </>
          ) : uploadStatus === 'success' ? (
            <>
              <CheckCircle className="h-12 w-12 text-green-500" />
              <p className="text-sm text-green-600 font-medium">{statusMessage}</p>
            </>
          ) : uploadStatus === 'error' ? (
            <>
              <AlertCircle className="h-12 w-12 text-red-500" />
              <p className="text-sm text-red-600 font-medium">{statusMessage}</p>
            </>
          ) : (
            <>
              <Upload className="h-12 w-12 text-gray-400" />
              <div className="space-y-1">
                <p className="text-sm text-gray-600 font-medium">
                  {isDragActive
                    ? "Drop file here..."
                    : "Drag & drop a file, or click to browse"}
                </p>
                <p className="text-xs text-gray-500">
                  Supported: {acceptedTypes.join(', ')}
                </p>
                <p className="text-xs text-gray-500">
                  Max size: Images (10MB), Videos (100MB), Audio (50MB)
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default FileUploader;
