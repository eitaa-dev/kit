'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import type {
  BottomButtonParams,
  EitaaWebApp,
  ThemeParams,
  WebAppEventMap,
  WebAppEventType,
} from '@eitaa/webapp-types';
import { loadEitaaScript } from '../core/loader.js';
import {
  availableStore,
  colorSchemeStore,
  eitaaStore,
  initDataStore,
  startParamStore,
  themeStore,
  viewportStore,
  type EitaaInitData,
  type EitaaViewport,
} from './stores.js';

/**
 * The Eitaa WebApp singleton; `undefined` on the server / until loaded.
 * Re-renders exactly once when the SDK becomes available. Also boots the loader.
 */
export function useEitaa(): EitaaWebApp | undefined {
  return useSyncExternalStore(
    eitaaStore.subscribe,
    eitaaStore.getSnapshot,
    eitaaStore.getServerSnapshot,
  );
}

/** Launch data (`start_param`); `undefined` until the SDK loads. Static per session. */
export function useEitaaStartParam(): string | undefined {
  return useSyncExternalStore(
    startParamStore.subscribe,
    startParamStore.getSnapshot,
    startParamStore.getServerSnapshot,
  );
}

/** Whether the app runs inside a real Eitaa client. */
export function useEitaaAvailable(): boolean {
  return useSyncExternalStore(
    availableStore.subscribe,
    availableStore.getSnapshot,
    availableStore.getServerSnapshot,
  );
}

/** Reactive `'light' | 'dark'`. SSR snapshot: `'light'`. */
export function useEitaaColorScheme(): 'light' | 'dark' {
  return useSyncExternalStore(
    colorSchemeStore.subscribe,
    colorSchemeStore.getSnapshot,
    colorSchemeStore.getServerSnapshot,
  );
}

/** Reactive theme params. Re-renders only when a color actually changes. */
export function useEitaaTheme(): ThemeParams {
  return useSyncExternalStore(
    themeStore.subscribe,
    themeStore.getSnapshot,
    themeStore.getServerSnapshot,
  );
}

/** Reactive viewport. Use `stableHeight` (not `height`) to pin bottom UI. */
export function useEitaaViewport(): EitaaViewport {
  return useSyncExternalStore(
    viewportStore.subscribe,
    viewportStore.getSnapshot,
    viewportStore.getServerSnapshot,
  );
}

/**
 * Init data snapshot.
 * @remarks ALWAYS validate `initData` on your SERVER. Never trust `initDataUnsafe` for auth.
 */
export function useEitaaInitData(): EitaaInitData | undefined {
  return useSyncExternalStore(
    initDataStore.subscribe,
    initDataStore.getSnapshot,
    initDataStore.getServerSnapshot,
  );
}

/**
 * Subscribe to an SDK event for the component's lifetime.
 * Zero re-renders: handler identity changes never resubscribe (kept in a ref).
 */
export function useEitaaEvent<K extends WebAppEventType>(type: K, handler: WebAppEventMap[K]): void {
  const handlerRef = useRef(handler);
  useEffect(() => {
    handlerRef.current = handler;
  }, [handler]);

  useEffect(() => {
    let active = true;
    let off: (() => void) | undefined;
    void loadEitaaScript().then((eitaa) => {
      if (!active) return;
      const listener = ((params?: unknown) =>
        (handlerRef.current as (p?: unknown) => void)(params)) as WebAppEventMap[K];
      eitaa.onEvent(type, listener);
      off = (): void => {
        eitaa.offEvent(type, listener);
      };
    }, () => {});
    return (): void => {
      active = false;
      off?.();
    };
  }, [type]);
}

/** Internal: manages a bottom button (main/secondary) imperatively — zero re-renders. */
function useEitaaBottomButton(
  which: 'MainButton' | 'SecondaryButton',
  params: BottomButtonParams,
  onClick?: () => void,
): void {
  const onClickRef = useRef(onClick);
  useEffect(() => {
    onClickRef.current = onClick;
  }, [onClick]);

  const key = JSON.stringify(params); // stable dep for the params object
  useEffect(() => {
    let active = true;
    let cleanup: (() => void) | undefined;
    void loadEitaaScript().then((eitaa) => {
      if (!active) return;
      const button = eitaa[which];
      const config = JSON.parse(key) as BottomButtonParams;
      const handler = (): void => {
        onClickRef.current?.();
      };
      button.setParams(config);
      if (config.is_visible !== false) button.show();
      button.onClick(handler);
      cleanup = (): void => {
        button.offClick(handler);
        button.hide();
      };
    }, () => {});
    return (): void => {
      active = false;
      cleanup?.();
    };
  }, [which, key]);
}

/**
 * Configure & show the MainButton while mounted; hides it on unmount.
 * @param params Button params (`text`, `color`, `is_active`, `is_visible`, ...).
 * @param onClick Click handler (identity-stable, no resubscribe).
 */
export function useEitaaMainButton(params: BottomButtonParams = {}, onClick?: () => void): void {
  useEitaaBottomButton('MainButton', params, onClick);
}

/** Configure & show the SecondaryButton while mounted; hides it on unmount. */
export function useEitaaSecondaryButton(params: BottomButtonParams = {}, onClick?: () => void): void {
  useEitaaBottomButton('SecondaryButton', params, onClick);
}

/** Show the BackButton while mounted; hides it on unmount. Zero re-renders. */
export function useEitaaBackButton(onClick?: () => void): void {
  const onClickRef = useRef(onClick);
  useEffect(() => {
    onClickRef.current = onClick;
  }, [onClick]);

  useEffect(() => {
    let active = true;
    let cleanup: (() => void) | undefined;
    void loadEitaaScript().then((eitaa) => {
      if (!active) return;
      const button = eitaa.BackButton;
      const handler = (): void => {
        onClickRef.current?.();
      };
      button.onClick(handler).show();
      cleanup = (): void => {
        button.offClick(handler).hide();
      };
    }, () => {});
    return (): void => {
      active = false;
      cleanup?.();
    };
  }, []);
}

/** Show the SettingsButton (context menu) while mounted; hides it on unmount. */
export function useEitaaSettingsButton(onClick?: () => void): void {
  const onClickRef = useRef(onClick);
  useEffect(() => {
    onClickRef.current = onClick;
  }, [onClick]);

  useEffect(() => {
    let active = true;
    let cleanup: (() => void) | undefined;
    void loadEitaaScript().then((eitaa) => {
      if (!active) return;
      const button = eitaa.SettingsButton;
      const handler = (): void => {
        onClickRef.current?.();
      };
      button.onClick(handler).show();
      cleanup = (): void => {
        button.offClick(handler).hide();
      };
    }, () => {});
    return (): void => {
      active = false;
      cleanup?.();
    };
  }, []);
}
