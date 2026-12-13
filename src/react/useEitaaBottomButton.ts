'use client';

import { useEffect, useEffectEvent } from 'react';
import {
  applyBottomButton,
  type BottomButtonState,
  resetBottomButton,
} from '../core/buttonState.js';
import { withEitaa } from '../core/load.js';

export interface BottomButtonOptions
  extends Omit<BottomButtonState, 'isActive' | 'isVisible' | 'isLoading'> {
  /** @default true */
  isActive?: boolean;
  /** @default true */
  isVisible?: boolean;
  /** Shows a spinner and blocks clicks. @default false */
  isLoading?: boolean;
  onClick?: () => void;
}

type ButtonName = 'MainButton' | 'SecondaryButton';

function useBottomButton(name: ButtonName, options: BottomButtonOptions): void {
  const {
    text,
    color,
    textColor,
    isActive = true,
    isVisible = true,
    isLoading = false,
    position,
    hasShineEffect,
    onClick,
  } = options;

  // A disabled or loading button never runs the caller's handler, whatever the SDK does.
  const handleClick = useEffectEvent(() => {
    if (isActive && !isLoading) onClick?.();
  });

  // Lifetime: listen while mounted, reset on unmount so nothing leaks to the next screen.
  useEffect(
    () =>
      withEitaa((webApp) => {
        const button = webApp[name];
        if (!button?.setParams) return; // old client without this button
        const listener = (): void => handleClick();
        button.onClick(listener);
        return () => {
          button.offClick(listener);
          resetBottomButton(button);
        };
      }),
    [name],
  );

  // Updates: one complete, reset-safe apply in the safe order.
  useEffect(
    () =>
      withEitaa((webApp) => {
        const button = webApp[name];
        if (!button?.setParams) return;
        applyBottomButton(button, {
          text,
          color,
          textColor,
          isActive,
          isVisible,
          isLoading,
          position,
          hasShineEffect,
        });
      }),
    [name, text, color, textColor, isActive, isVisible, isLoading, position, hasShineEffect],
  );
}

/**
 * Declaratively controls the MainButton while mounted. One owner per screen.
 * @example useEitaaMainButton({ text: 'Pay', isLoading: isPending, onClick: pay });
 */
export const useEitaaMainButton = (options: BottomButtonOptions): void =>
  useBottomButton('MainButton', options);

/** Declaratively controls the SecondaryButton while mounted. */
export const useEitaaSecondaryButton = (options: BottomButtonOptions): void =>
  useBottomButton('SecondaryButton', options);