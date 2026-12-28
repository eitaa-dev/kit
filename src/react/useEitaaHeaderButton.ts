'use client';

import type { BackButton, SettingsButton } from '@eitaa/webapp-types';
import { useEffect, useEffectEvent } from 'react';
import { createButtonOwners } from '../core/owners.js';

type Owner = { click(): void };

const render = (button: BackButton | SettingsButton, owner?: Owner): void => {
  if (owner) button.show();
  else button.hide();
};

const back = /* @__PURE__ */ createButtonOwners<BackButton, Owner>((w) => w.BackButton, render);
const settings = /* @__PURE__ */ createButtonOwners<SettingsButton, Owner>(
  (w) => w.SettingsButton,
  render,
);

function useHeaderButton(
  owners: typeof back | typeof settings,
  onClick: (() => void) | undefined,
  isVisible: boolean,
): void {
  const handleClick = useEffectEvent(() => onClick?.());

  useEffect(() => {
    if (isVisible) return owners.claim({ click: () => handleClick() });
  }, [owners, isVisible]);
}

/**
 * Shows the header back button while mounted; the last mounted owner handles the click.
 * Do not use it on the home screen.
 */
export const useEitaaBackButton = (onClick?: () => void, isVisible = true): void =>
  useHeaderButton(back, onClick, isVisible);

/** Shows the settings menu item while mounted; the last mounted owner handles the click. */
export const useEitaaSettingsButton = (onClick?: () => void, isVisible = true): void =>
  useHeaderButton(settings, onClick, isVisible);
