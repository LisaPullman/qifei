import { Music2, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation } from 'react-router-dom';

const MUSIC_SOURCE = '/music/起飞！少年机长.mp3';
const VOLUME_STORAGE_KEY = 'qifei-opening-music-volume';
const DEFAULT_VOLUME = 0.1;

/** Persistent, floating homepage music controller. Hover to reveal the volume rail; tap works on touch devices. */
export default function OpeningMusic() {
  const { pathname } = useLocation();
  const audioRef = useRef<HTMLAudioElement>(null);
  const isExamArea = pathname.startsWith('/exam-student');
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(() => {
    const saved = Number(window.localStorage.getItem(VOLUME_STORAGE_KEY));
    // 0 不视为有效持久值（避免"上次静音 → 刷新后仍是 0"，始终保证默认 10%）
    return Number.isFinite(saved) && saved > 0 && saved <= 1 ? saved : DEFAULT_VOLUME;
  });
  const [previousVolume, setPreviousVolume] = useState(volume || DEFAULT_VOLUME);
  const [isOpen, setIsOpen] = useState(true);

  useEffect(() => {
    // 学员答题区（含正式考试）不播放背景音乐，避免干扰考试专注度。
    if (isExamArea) return;
    const audio = audioRef.current;
    if (!audio) return;
    // 音量由下方独立的 volume effect 维护，这里只负责挂载播放与事件监听。
    const start = () => { void audio.play().catch(() => undefined); };
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    start();
    window.addEventListener('pointerdown', start, { once: true });
    window.addEventListener('keydown', start, { once: true });
    return () => {
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      window.removeEventListener('pointerdown', start);
      window.removeEventListener('keydown', start);
    };
  }, [isExamArea]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
    // 仅持久化非零音量；静音状态不写入，避免下次刷新时把默认 10% 覆盖为 0
    if (volume > 0) {
      window.localStorage.setItem(VOLUME_STORAGE_KEY, String(volume));
    }
  }, [volume]);

  const changeVolume = (next: number) => {
    setVolume(next);
    if (next > 0) setPreviousVolume(next);
  };
  const togglePlayback = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) void audio.play().catch(() => undefined);
    else audio.pause();
  };
  const toggleMute = () => changeVolume(volume > 0 ? 0 : previousVolume || DEFAULT_VOLUME);
  const muted = volume === 0;
  const VolumeIcon = muted ? VolumeX : Volume2;

  if (isExamArea) return null;

  const controller = (
    <aside
      className="qifei-music-controller"
      style={{ bottom: 'max(1.25rem, env(safe-area-inset-bottom))', right: 'max(1.25rem, env(safe-area-inset-right))' }}
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
      onFocusCapture={() => setIsOpen(true)}
      onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setIsOpen(false); }}
      aria-label="首页背景音乐控制器"
    >
      <div className={`qifei-music-panel ${isOpen ? 'is-open' : ''}`}>
        <button type="button" onClick={togglePlayback} className="qifei-music-primary" aria-label={isPlaying ? '暂停首页背景音乐' : '播放首页背景音乐'} title={isPlaying ? '暂停背景音乐' : '播放背景音乐'}>
          {isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
          {isPlaying && <span className="qifei-music-live" aria-hidden="true" />}
        </button>
        <div className="qifei-music-details" aria-hidden={!isOpen}>
          <div className="qifei-music-label"><Music2 size={14} /><span>背景音乐</span><b>{Math.round(volume * 100)}%</b></div>
          <div className="qifei-music-volume">
            <button type="button" onClick={toggleMute} className="qifei-music-mute" aria-label={muted ? '取消静音' : '静音'}><VolumeIcon size={17} /></button>
            <input type="range" min="0" max="1" step="0.05" value={volume} onChange={(event) => changeVolume(Number(event.target.value))} aria-label="首页背景音乐音量" aria-valuetext={`${Math.round(volume * 100)}%`} />
          </div>
        </div>
      </div>
      <span className="sr-only" aria-live="polite">背景音乐{isPlaying ? '正在播放' : '已暂停'}，音量 {Math.round(volume * 100)}%</span>
    </aside>
  );

  return <><audio ref={audioRef} src={MUSIC_SOURCE} autoPlay preload="auto" loop />{createPortal(controller, document.body)}</>;
}
