import React, { useState, useEffect } from 'react';
import { Image, Video, FileAudio, Save, X, Loader2 } from 'lucide-react';
import FileUploader from './FileUploader';

const MarkdownEditor = ({
  initialContent,
  onSave,
  onCancel,
  isLoading,
  courseId,
  blockNumber,
  subBlockIndex
}) => {
  const [content, setContent] = useState(initialContent || '');
  const [showUploader, setShowUploader] = useState(false);
  const [uploadType, setUploadType] = useState(null); // 'image' | 'video' | 'audio'
  const [hasChanges, setHasChanges] = useState(false);

  // Track if content has changed
  useEffect(() => {
    setHasChanges(content !== initialContent);
  }, [content, initialContent]);

  // Save draft to localStorage
  useEffect(() => {
    const draftKey = `draft-${courseId}-${blockNumber}-${subBlockIndex}`;
    if (hasChanges) {
      localStorage.setItem(draftKey, content);
    }
  }, [content, hasChanges, courseId, blockNumber, subBlockIndex]);

  // Load draft from localStorage on mount
  useEffect(() => {
    const draftKey = `draft-${courseId}-${blockNumber}-${subBlockIndex}`;
    const draft = localStorage.getItem(draftKey);
    if (draft && draft !== initialContent) {
      const shouldLoadDraft = window.confirm(
        'A draft was found. Do you want to restore it?'
      );
      if (shouldLoadDraft) {
        setContent(draft);
      } else {
        localStorage.removeItem(draftKey);
      }
    }
  }, [courseId, blockNumber, subBlockIndex, initialContent]);

  const handleSave = async () => {
    await onSave(content);
    // Clear draft after successful save
    const draftKey = `draft-${courseId}-${blockNumber}-${subBlockIndex}`;
    localStorage.removeItem(draftKey);
    setHasChanges(false);
  };

  const handleCancel = () => {
    if (hasChanges) {
      const shouldDiscard = window.confirm(
        'You have unsaved changes. Do you want to discard them?'
      );
      if (!shouldDiscard) return;
    }
    // Clear draft on cancel
    const draftKey = `draft-${courseId}-${blockNumber}-${subBlockIndex}`;
    localStorage.removeItem(draftKey);
    onCancel();
  };

  const handleUploadSuccess = (markdownSnippet, attachment) => {
    // Insert markdown snippet at the end of the content
    setContent(prevContent => {
      // Add a newline if content doesn't end with one
      const separator = prevContent.endsWith('\n') ? '\n' : '\n\n';
      return prevContent + separator + markdownSnippet + '\n';
    });
    setShowUploader(false);
    setUploadType(null);
  };

  const openUploader = (type) => {
    setUploadType(type);
    setShowUploader(true);
  };

  return (
    <div className="space-y-4">
      {/* Custom toolbar for file uploads */}
      <div className="flex gap-2 border-b border-gray-300 pb-3">
        <button
          type="button"
          onClick={() => openUploader('image')}
          disabled={isLoading}
          className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          title="Upload Image"
        >
          <Image className="h-4 w-4" />
          <span>Image</span>
        </button>
        <button
          type="button"
          onClick={() => openUploader('video')}
          disabled={isLoading}
          className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          title="Upload Video"
        >
          <Video className="h-4 w-4" />
          <span>Video</span>
        </button>
        <button
          type="button"
          onClick={() => openUploader('audio')}
          disabled={isLoading}
          className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          title="Upload Audio"
        >
          <FileAudio className="h-4 w-4" />
          <span>Audio</span>
        </button>
      </div>

      {/* File uploader (shown when user clicks upload button) */}
      {showUploader && (
        <div className="p-4 border border-gray-300 rounded-lg bg-gray-50">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-sm font-semibold text-gray-700">
              Upload {uploadType}
            </h3>
            <button
              type="button"
              onClick={() => {
                setShowUploader(false);
                setUploadType(null);
              }}
              className="text-gray-500 hover:text-gray-700"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <FileUploader
            onUploadSuccess={handleUploadSuccess}
            acceptedTypes={[uploadType]}
            courseId={courseId}
            blockNumber={blockNumber}
            subBlockIndex={subBlockIndex}
          />
        </div>
      )}

      {/* Simple textarea editor */}
      <div className="border border-gray-300 rounded-lg overflow-hidden">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write your content in Markdown..."
          disabled={isLoading}
          className="w-full p-4 font-mono text-sm text-gray-900 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
          rows={25}
          style={{ minHeight: '500px' }}
        />
      </div>

      {/* Character and line count */}
      <div className="text-xs text-gray-500 text-right">
        {content.length} characters • {content.split('\n').length} lines
      </div>

      {/* Action buttons */}
      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={handleCancel}
          disabled={isLoading}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <X className="inline h-4 w-4 mr-1" />
          Cancel
        </button>
        <button
          type="button"
          onClick={handleSave}
          disabled={isLoading || !hasChanges}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Saving...</span>
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              <span>Save Changes</span>
            </>
          )}
        </button>
      </div>

      {hasChanges && !isLoading && (
        <p className="text-xs text-amber-600 text-right">
          You have unsaved changes
        </p>
      )}
    </div>
  );
};

export default MarkdownEditor;
