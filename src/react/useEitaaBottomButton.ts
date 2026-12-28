'use client';

import type { BottomButton, BottomButtonParams } from '@eitaa/webapp-types';
import { useEffect, useEffectEvent, useRef } from 'react';
import { createButtonOwners } from '../core/owners.js';

export interface BottomButtonOptions {
  /** 1-64 characters (longer text is cut). Empty hides the button. */
  text: string;
  /** `false` uses the theme color. */
  color?: string | false | null;
  textColor?: string | false | null;
  /** @default true */
  isActive?: boolean;
  /** @default true */
  isVisible?: boolean;
  /** Shows a spinner and blocks clicks. @default false */
  isLoading?: boolean;
  /** Ignored by MainButton. @default 'left' */
  position?: 'left' | 'right' | 'top' | 'bottom';
  hasShineEffect?: boolean;
  onClick?: () => void;
}

interface Owner {
  isLoading: boolean;
  params: BottomButtonParams;
  click(): void;
}

/**
 * Applies one complete state in the only safe order: the SDK re-enables the button inside
 * `hideProgress()`, so progress comes first and is hidden only when a spinner is visible.
 */
function render(button: BottomButton, owner?: Owner): void {
  if (owner?.isLoading) button.showProgress(false);
  else if (button.isProgressVisible) button.hideProgress();
  button.setParams(
    owner?.params ?? {
      color: false,
      text_color: false,
      is_active: false,
      is_visible: false,
      has_shine_effect: false,
      position: 'left',
    },
  );
}

const main = /* @__PURE__ */ createButtonOwners<BottomButton, Owner>((w) => w.MainButton, render);
const secondary = /* @__PURE__ */ createButtonOwners<BottomButton, Owner>(
  (w) => w.SecondaryButton,
  render,
);

function useBottomButton(owners: typeof main, options: BottomButtonOptions): void {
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
  const ref = useRef<Owner>({ isLoading: false, params: {}, click: () => {} });

  // A disabled or loading button never runs the handler, whatever the SDK does.
  const handleClick = useEffectEvent(() => {
    if (isActive && !isLoading) onClick?.();
  });

  useEffect(() => {
    const owner = ref.current;
    owner.click = () => handleClick();
    return owners.claim(owner);
  }, [owners]);

  // Both effects run before the batched render, so the first one is already complete.
  useEffect(() => {
    const label = text.trim().slice(0, 64);
    const owner = ref.current;
    owner.isLoading = isLoading;
    owner.params = {
      // The SDK throws on empty text, so omit it and hide instead.
      ...(label && { text: label }),
      color: color ?? false,
      text_color: textColor ?? false,
      is_active: isActive && !isLoading,
      is_visible: isVisible && label !== '',
      has_shine_effect: hasShineEffect ?? false,
      position: position ?? 'left',
    };
    owners.update();
  }, [owners, text, color, textColor, isActive, isVisible, isLoading, position, hasShineEffect]);
}

/**
 * Declaratively controls the MainButton while mounted. The last mounted owner wins and
 * unmounting it restores the previous one.
 * @example useEitaaMainButton({ text: 'Pay', isLoading: isPending, onClick: pay });
 */
export const useEitaaMainButton = (options: BottomButtonOptions): void =>
  useBottomButton(main, options);

/** Declaratively controls the SecondaryButton while mounted. */
export const useEitaaSecondaryButton = (options: BottomButtonOptions): void =>
  useBottomButton(secondary, options);
