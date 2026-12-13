'use client';

import { useEffect, useEffectEvent } from 'react';
import { type BottomButtonName, eitaaSetButton, eitaaSetButtonLoading } from '../core/buttons.js';
import { withEitaa } from '../core/load.js';
import type { BottomButtonParams } from '../core/types.js';

export interface BottomButtonOptions extends BottomButtonParams {
  /** Shows a spinner and blocks clicks. @default false */
  isLoading?: boolean;
  onClick?: () => void;
}

function useBottomButton(name: BottomButtonName, options: BottomButtonOptions): void {
  const {
    text,
    color,
    textColor,
    isActive = true,
    isVisible = true,
    position,
    hasShineEffect,
    isLoading = false,
    onClick,
  } = options;
  const handleClick = useEffectEvent(() => onClick?.());

  // Lifetime: listen while mounted, hide on unmount.
  useEffect(
    () =>
      withEitaa((webApp) => {
        const button = webApp[name];
        const listener = (): void => handleClick();
        button.onClick(listener);
        return () => {
          button.offClick(listener).hideProgress().hide();
        };
      }),
    [name],
  );

  // Updates: apply changed params in place, without hide/show flicker.
  useEffect(
    () =>
      withEitaa(() => {
        eitaaSetButton(name, {
          text,
          color,
          textColor,
          isActive,
          isVisible,
          position,
          hasShineEffect,
        });
        eitaaSetButtonLoading(name, isLoading);
      }),
    [name, text, color, textColor, isActive, isVisible, position, hasShineEffect, isLoading],
  );
}

/**
 * Declaratively controls the MainButton while mounted. Use one owner per screen.
 * @example useEitaaMainButton({ text: 'Pay', isLoading: isPending, onClick: pay });
 */
export const useEitaaMainButton = (options: BottomButtonOptions = {}): void =>
  useBottomButton('MainButton', options);

/** Declaratively controls the SecondaryButton while mounted. */
export const useEitaaSecondaryButton = (options: BottomButtonOptions = {}): void =>
  useBottomButton('SecondaryButton', options);
