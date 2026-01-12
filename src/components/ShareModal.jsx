import React, { useState, useEffect } from 'react';
import { X, Copy, Check, Share2, ExternalLink, Lock, Globe, Loader2 } from 'lucide-react';
import { toggleCoursePrivacy, getCourse } from '../services/api';

/**
 * ShareModal - Modal for displaying shareable course links
 * Shows course URL and privacy toggle.
 * Courses must be made public before they can be shared.
 *
 * @param {Object} props
 * @param {string} props.courseId - The course ID to share
 * @param {string} props.courseTitle - The course title
 * @param {boolean} props.isOpen - Whether modal is open
 * @param {Function} props.onClose - Callback to close modal
 * @param {Function} props.onPrivacyChange - Optional callback when privacy changes
 */
const ShareModal = ({ courseId, courseTitle, isOpen, onClose, onPrivacyChange }) => {
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState(null);

  // Generate shareable URL (just the regular course view URL)
  const shareUrl = `${window.location.origin}/view-course?id=${courseId}`;

  // Load privacy status and auto-enable public when modal opens
  useEffect(() => {
    if (isOpen) {
      loadAndEnableSharing();
    }
  }, [isOpen, courseId]);

  const loadAndEnableSharing = async () => {
    try {
      setInitialLoading(true);
      setError(null);
      const data = await getCourse(courseId);
      const currentlyPublic = data.is_public || false;

      // Auto-enable sharing when modal opens (if not already public)
      if (!currentlyPublic) {
        await toggleCoursePrivacy(courseId, true);
        // Notify parent that privacy changed
        if (onPrivacyChange) {
          onPrivacyChange(true);
        }
      }
    } catch (err) {
      console.error('Failed to enable sharing:', err);
      setError('Failed to enable sharing');
    } finally {
      setInitialLoading(false);
    }
  };

  const handleMakePrivate = async () => {
    try {
      setLoading(true);
      setError(null);
      await toggleCoursePrivacy(courseId, false);
      // Notify parent that privacy changed
      if (onPrivacyChange) {
        onPrivacyChange(false);
      }
      // Close modal after making private
      onClose();
    } catch (err) {
      console.error('Failed to make private:', err);
      setError('Failed to update privacy setting');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const openInNewTab = () => {
    window.open(shareUrl, '_blank');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center gap-2">
            <Share2 className="w-5 h-5 text-blue-600" />
            <h2 className="text-xl font-semibold text-gray-900">Share Course</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {initialLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="text-center">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-3" />
                <p className="text-sm text-gray-600">Enabling sharing...</p>
              </div>
            </div>
          ) : (
            <>
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              )}

              {/* Status Banner */}
              <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-4 flex items-center gap-2">
                <Globe className="w-5 h-5 text-green-600 flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-green-900">Course is now public</p>
                  <p className="text-xs text-green-700">Anyone with this link can view it</p>
                </div>
              </div>

              <p className="text-sm text-gray-600 mb-4">
                Share "<span className="font-medium">{courseTitle}</span>" with others.
                Recipients will need to sign in with Google to view.
              </p>

              {/* Share Link Display */}
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4">
                <div className="flex items-center gap-2 mb-2">
                  <input
                    type="text"
                    value={shareUrl}
                    readOnly
                    className="flex-1 bg-white border border-gray-300 rounded px-3 py-2 text-sm font-mono text-gray-700 focus:outline-none select-all"
                  />
                  <button
                    onClick={copyToClipboard}
                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors flex items-center gap-2"
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span className="text-sm font-medium">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span className="text-sm font-medium">Copy</span>
                      </>
                    )}
                  </button>
                </div>

                <button
                  onClick={openInNewTab}
                  className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-medium"
                >
                  <ExternalLink className="w-4 h-4" />
                  Open in new tab
                </button>
              </div>

              {/* Info Box */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                <p className="text-xs text-blue-800">
                  <span className="font-medium">Note:</span> Viewers will have read-only access.
                  Only you can edit or delete this course.
                </p>
              </div>

              {/* Make Private Button */}
              <button
                onClick={handleMakePrivate}
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium disabled:opacity-50"
              >
                <Lock className="w-4 h-4" />
                {loading ? 'Making private...' : 'Make Course Private'}
              </button>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 p-6 border-t bg-gray-50 rounded-b-lg">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 hover:text-gray-900 font-medium transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default ShareModal;
