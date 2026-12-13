'use client';

import { useEffect, useEffectEvent } from 'react';
import { withEitaa } from '../core/load.js';
import { retain } from '../core/retain.js';

function useHeaderButton(
  name: 'BackButton' | 'SettingsButton',
  onClick: (() => void) | undefined,
  isVisible: boolean,
): void {
  const handleClick = useEffectEvent(() => onClick?.());

  useEffect(() => {
    if (!isVisible) return;
    return withEitaa((webApp) => {
      const button = webApp[name];
      const listener = (): void => handleClick();
      button.onClick(listener);
      const release = retain(
        button,
        () => button.show(),
        () => button.hide(),
      );
      return () => {
        button.offClick(listener);
        release();
      };
    });
  }, [name, isVisible]);
}

/** Shows the header back button while mounted. Do not use it on the home screen. */
export const useEitaaBackButton = (onClick?: () => void, isVisible = true): void =>
  useHeaderButton('BackButton', onClick, isVisible);

/** Shows the settings menu item while mounted. */
export const useEitaaSettingsButton = (onClick?: () => void, isVisible = true): void =>
  useHeaderButton('SettingsButton', onClick, isVisible);
