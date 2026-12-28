/**
 * @see https://developer.eitaa.com/docs/Develop/JsSDK/buttons
 */
import type { BottomButtonParams as SdkParams } from '@eitaa/webapp-types';
import { snakify } from './case.js';
import type { BottomButtonParams } from './types.js';
import { getEitaa } from './webapp.js';

export type BottomButtonName = 'MainButton' | 'SecondaryButton';

/** Applies camelCase params to a bottom button. `undefined` fields are left untouched. */
export function eitaaSetButton(name: BottomButtonName, params: BottomButtonParams): void {
  getEitaa()?.[name]?.setParams(snakify<SdkParams>(params));
}

/** Shows or hides the loading spinner of a bottom button. */
export function eitaaSetButtonLoading(name: BottomButtonName, isLoading: boolean): void {
  const button = getEitaa()?.[name];
  if (isLoading) button?.showProgress();
  // `hideProgress()` re-enables the button, so never call it without a visible spinner.
  else if (button?.isProgressVisible) button.hideProgress();
}
