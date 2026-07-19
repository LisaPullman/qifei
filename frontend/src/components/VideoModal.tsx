import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { logger } from '../utils/logger';

interface VideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  videoSrc: string;
  title?: string;
  subtitle?: string;
}

const VideoModal = ({ isOpen, onClose, videoSrc, title, subtitle }: VideoModalProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  // Handle ESC key to close
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    if (isOpen) {
      window.addEventListener('keydown', handleEsc);
      // Auto play when opened
      if (videoRef.current) {
        videoRef.current.play().catch(logger.error);
      }
    }

    return () => {
      window.removeEventListener('keydown', handleEsc);
      // Pause and reset when closed
      if (videoRef.current) {
        videoRef.current.pause();
        videoRef.current.currentTime = 0;
      }
    };
  }, [isOpen, onClose]);

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
            onClick={onClose}
          >
            {/* Modal Content */}
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="relative w-full max-w-5xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close Button */}
              <button
                onClick={onClose}
                className="absolute -top-12 right-0 md:-top-16 md:right-0 p-2 text-white/80 hover:text-white transition-colors"
                aria-label="关闭视频"
              >
                <X className="w-8 h-8" />
              </button>

              {/* Video Container */}
              <div className="relative bg-black rounded-2xl overflow-hidden shadow-2xl">
                <video
                  ref={videoRef}
                  src={videoSrc}
                  className="w-full aspect-video"
                  controls
                  controlsList="nodownload"
                  playsInline
                  preload="metadata"
                >
                  您的浏览器不支持视频播放。
                </video>
              </div>

              {/* Video Info */}
              <div className="mt-4 text-center">
                <h3 className="text-xl font-semibold text-white mb-2">
                  {title || '江苏起飞航空模拟飞行训练中心宣传片'}
                </h3>
                <p className="text-gray-400 text-sm">
                  {subtitle || 'Qifei Aerospace Promotion Video'}
                </p>
              </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default VideoModal;
