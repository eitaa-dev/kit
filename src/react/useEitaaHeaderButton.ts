'use client';

import { useEffect, useEffectEvent } from 'react';
import { createHandlerStack } from '../core/buttonState.js';
import { withEitaa } from '../core/load.js';

type HeaderButtonName = 'BackButton' | 'SettingsButton';

// Only the last mounted owner handles a click; unmounting it restores the previous one.
const stacks = {
  BackButton: createHandlerStack(),
  SettingsButton: createHandlerStack(),
};
// Visibility is reference-counted: the button stays up while any owner wants it.
const owners = { BackButton: 0, SettingsButton: 0 };
// One permanent SDK dispatcher per button object; it always reads the stack top.
const wired = new WeakSet<object>();

function useHeaderButton(
  name: HeaderButtonName,
  onClick: (() => void) | undefined,
  isVisible: boolean,
): void {
  const handleClick = useEffectEvent(() => onClick?.());

  useEffect(() => {
    if (!isVisible) return;
    const stack = stacks[name];
    const pop = stack.push(() => handleClick());

    const dispose = withEitaa((webApp) => {
      const button = webApp[name];
      if (!button?.onClick) return; // old client without this button
      if (!wired.has(button)) {
        wired.add(button);
        button.onClick(() => stack.dispatch());
      }
      owners[name] += 1;
      if (owners[name] === 1) button.show();
      return () => {
        owners[name] -= 1;
        if (owners[name] === 0) button.hide();
      };
    });

    return () => {
      pop();
      dispose();
    };
  }, [name, isVisible]);
}

/** Shows the header back button while mounted. Do not use it on the home screen. */
export const useEitaaBackButton = (onClick?: () => void, isVisible = true): void =>
  useHeaderButton('BackButton', onClick, isVisible);

/** Shows the settings menu item while mounted. */
export const useEitaaSettingsButton = (onClick?: () => void, isVisible = true): void =>
  useHeaderButton('SettingsButton', onClick, isVisible);