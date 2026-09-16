import { useCallback, useEffect, useState } from 'react';

import type {
  EventDictionaries,
  EventMeta,
  EventTeamView,
} from '../services/eventApi';
import {
  fetchDictionaries,
  fetchEventMeta,
  fetchEventTeam,
} from '../services/eventApi';

/**
 * 赛事报名模块组合 hook：
 * - useEventMeta：当前 OPEN 赛事元信息（CTA 横幅）
 * - useEventTeam：按 6 位 ID 加载/刷新报名单（乐观锁 version 随数据返回）
 */
export const useEventMeta = () => {
  const [meta, setMeta] = useState<EventMeta | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetchEventMeta()
      .then((data) => !cancelled && setMeta(data))
      .catch(() => !cancelled && setMeta(null))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  return { meta, loading };
};

export const useEventDictionaries = () => {
  const [dict, setDict] = useState<EventDictionaries | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchDictionaries()
      .then((data) => !cancelled && setDict(data))
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  return dict;
};

export const useEventTeam = (code?: string) => {
  const [team, setTeam] = useState<EventTeamView | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!code) return;
    setLoading(true);
    setError(null);
    try {
      setTeam(await fetchEventTeam(code));
    } catch (err: any) {
      setError(err?.message || '加载失败');
      setTeam(null);
    } finally {
      setLoading(false);
    }
  }, [code]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { team, loading, error, reload, setTeam };
};
