import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookmarkPlus,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import type { CaseFormat, PublicVignette, TranscriptSegment } from '../shared/types.ts';

interface MultimodalPlayerProps {
  vignette: PublicVignette;
  format: CaseFormat;
  sessionToken: string;
  onCaptureTimestamp: (timestampLabel: string, suggestedQuote?: string) => void;
}

export function formatSecToMMSS(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const MultimodalPlayer: React.FC<MultimodalPlayerProps> = ({
  vignette,
  format,
  sessionToken,
  onCaptureTimestamp,
}) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isLoadingAudio, setIsLoadingAudio] = useState<boolean>(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(vignette.durationSec);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [imageError, setImageError] = useState<boolean>(false);
  const [showCaution, setShowCaution] = useState<boolean>(false);

  const showVideoStage = format === 'video_nota_clinica' || format === 'multimodal_completo';

  const loadAudio = async () => {
    setIsLoadingAudio(true);
    setAudioError(null);
    try {
      const res = await fetch(`/api/vignettes/${encodeURIComponent(vignette.id)}/audio`, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      if (!res.ok) {
        let msg = 'No fue posible cargar el audio de la entrevista clínica.';
        try {
          const data = await res.json();
          if (data?.error) msg = data.error;
        } catch {
          // keep fallback message
        }
        throw new Error(msg);
      }
      const blob = await res.blob();
      const objUrl = URL.createObjectURL(blob);
      setAudioUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return objUrl;
      });
    } catch (err) {
      setAudioError(err instanceof Error ? err.message : 'Error al sintetizar el audio clínico.');
    } finally {
      setIsLoadingAudio(false);
    }
  };

  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(vignette.durationSec);
    setImageError(false);
    loadAudio();

    return () => {
      setAudioUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vignette.id, sessionToken]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  const activeSegment: TranscriptSegment | undefined = vignette.transcript.find(
    (seg) => currentTime >= seg.startSec && currentTime <= seg.endSec
  ) ?? vignette.transcript[0];

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio || !audioUrl) return;
    if (audio.paused) {
      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        setAudioError('El navegador bloqueó la reproducción automática. Pulsa reproducir nuevamente.');
      }
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  };

  const seekTo = (sec: number) => {
    const clamped = Math.max(0, Math.min(sec, duration || vignette.durationSec));
    setCurrentTime(clamped);
    if (audioRef.current) {
      audioRef.current.currentTime = clamped;
    }
  };

  const handleCaptureCurrent = () => {
    const label = formatSecToMMSS(currentTime);
    const matchingSeg = vignette.transcript.find(
      (seg) => currentTime >= seg.startSec && currentTime <= seg.endSec
    );
    onCaptureTimestamp(
      matchingSeg ? `${label} (${matchingSeg.timestampLabel})` : label,
      matchingSeg?.utterance
    );
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      {/* Hidden native audio element controlled by custom accessible UI */}
      {audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          preload="auto"
          onLoadedMetadata={(e) => {
            const d = e.currentTarget.duration;
            if (Number.isFinite(d) && d > 0) setDuration(d);
          }}
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
          onEnded={() => setIsPlaying(false)}
        />
      )}

      {/* Visual stage: Documentary clinical frame (Video) or Acoustic stage (Audio-only) */}
      {showVideoStage ? (
        <div className="relative aspect-video w-full bg-slate-900 overflow-hidden">
          {!imageError ? (
            <img
              src={vignette.imageUrl}
              alt={vignette.imageAlt}
              referrerPolicy="no-referrer"
              onError={() => setImageError(true)}
              className={`h-full w-full object-cover transition-transform duration-700 ${
                isPlaying ? 'scale-[1.015]' : 'scale-100'
              }`}
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-slate-800 px-6 text-center text-slate-200">
              <Volume2 className="mb-2 h-8 w-8 text-slate-400" aria-hidden="true" />
              <p className="text-sm font-medium">{vignette.patientAlias} · Entrevista clínica simulada</p>
            </div>
          )}

          {/* Measured bottom contrast scrim */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />

          {/* Synchronized caption & paralinguistic cue */}
          <div className="absolute inset-x-0 bottom-0 p-4 text-white">
            <div className="mb-1 flex items-center justify-between text-xs text-slate-200">
              <span>
                {vignette.patientAlias} · {vignette.age} años
              </span>
              <span className="font-mono-tabular">
                {formatSecToMMSS(currentTime)} / {formatSecToMMSS(duration)}
              </span>
            </div>
            {activeSegment && (
              <p className="text-xs sm:text-sm leading-snug text-white/95 line-clamp-2">
                <strong className="font-semibold text-sky-300">{activeSegment.speaker}:</strong>{' '}
                «{activeSegment.utterance}»
              </p>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-slate-900 px-5 py-6 text-white">
          <div className="flex items-center justify-between text-xs text-slate-300">
            <span>Registro de audio clínico · {vignette.patientAlias}</span>
            <span className="font-mono-tabular">
              {formatSecToMMSS(currentTime)} / {formatSecToMMSS(duration)}
            </span>
          </div>
          {/* Simple accessible acoustic bar visualizer tied to playback progress */}
          <div className="mt-4 flex h-12 items-end gap-1" aria-hidden="true">
            {Array.from({ length: 42 }).map((_, idx) => {
              const progressRatio = duration > 0 ? currentTime / duration : 0;
              const barRatio = idx / 42;
              const active = barRatio <= progressRatio;
              const baseHeight = 22 + ((idx * 17) % 68);
              return (
                <div
                  key={idx}
                  className={`flex-1 rounded-xs transition-colors ${
                    active ? 'bg-sky-400' : 'bg-slate-700'
                  }`}
                  style={{ height: `${baseHeight}%` }}
                />
              );
            })}
          </div>
          {activeSegment && (
            <p className="mt-4 text-xs leading-relaxed text-slate-200">
              <strong className="text-sky-300">{activeSegment.speaker}:</strong> «{activeSegment.utterance}»
            </p>
          )}
        </div>
      )}

      {/* Controls & Timestamp capture */}
      <div className="border-t border-slate-200 bg-white p-4 space-y-3">
        {isLoadingAudio && (
          <div className="flex items-center gap-2 text-xs text-sky-700">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Sintetizando pista de audio clínico en español...</span>
          </div>
        )}

        {audioError && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
            <span>{audioError}</span>
            <button
              type="button"
              onClick={loadAudio}
              className="inline-flex items-center gap-1 rounded border border-amber-300 bg-white px-2.5 py-1 font-medium text-amber-900 hover:bg-amber-100"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              Reintentar audio
            </button>
          </div>
        )}

        {/* Scrubber */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={togglePlay}
            disabled={!audioUrl || isLoadingAudio}
            aria-label={isPlaying ? 'Pausar entrevista' : 'Reproducir entrevista'}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-sky-700 text-white transition-colors hover:bg-sky-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>

          <div className="flex-1">
            <label htmlFor="media-scrubber" className="sr-only">
              Progreso de la viñeta clínica
            </label>
            <input
              id="media-scrubber"
              type="range"
              min={0}
              max={duration || vignette.durationSec}
              step={0.5}
              value={currentTime}
              onChange={(e) => seekTo(Number(e.target.value))}
              className="h-1.5 w-full cursor-pointer accent-sky-700"
            />
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
            {[0.9, 1, 1.15].map((rate) => (
              <button
                key={rate}
                type="button"
                onClick={() => setPlaybackRate(rate)}
                className={`rounded px-2 py-1 font-mono-tabular text-[11px] font-medium transition-colors ${
                  playbackRate === rate
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {rate}x
              </button>
            ))}
          </div>
        </div>

        {/* Timestamp quick markers & capture CTA */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-slate-500 mr-1">Segmentos:</span>
            {vignette.transcript.map((seg) => {
              const isCurrent = currentTime >= seg.startSec && currentTime <= seg.endSec;
              return (
                <button
                  key={seg.id}
                  type="button"
                  onClick={() => seekTo(seg.startSec)}
                  className={`rounded-md border px-2 py-1 font-mono-tabular text-xs transition-colors ${
                    isCurrent
                      ? 'border-sky-700 bg-sky-50 text-sky-800 font-medium'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {seg.timestampLabel}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleCaptureCurrent}
            className="inline-flex items-center gap-1.5 rounded-lg border border-sky-700 bg-white px-3 py-1.5 text-xs font-semibold text-sky-800 transition-colors hover:bg-sky-50 whitespace-nowrap shrink-0"
          >
            <BookmarkPlus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Capturar timestamp ({formatSecToMMSS(currentTime)})</span>
          </button>
        </div>

        {/* Methodological caution bar */}
        <div className="border-t border-slate-100 pt-2.5">
          <button
            type="button"
            onClick={() => setShowCaution((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
          >
            <AlertTriangle className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
            <span>
              {showCaution
                ? 'Ocultar nota de cautela multimodal'
                : 'Límites de validez paralingüística y no verbal'}
            </span>
          </button>
          {showCaution && (
            <p className="mt-2 rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">
              Las pausas, variaciones de ritmo vocal, risas breves o cambios de postura observables en el
              material audiovisual son <strong>indicadores orientativos</strong>, nunca pruebas diagnósticas
              unívocas. Evita inferencias absolutas por acento, estilo expresivo personal o ansiedad natural de
              entrevista; contrasta siempre con el contenido verbal explícito y los registros escritos.
            </p>
          )}
        </div>
      </div>
    </section>
  );
};
