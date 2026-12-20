import type { FC } from 'react';
import type { ScreenId, TabId } from '../domain/types';
import { Placeholder } from './Placeholder';

export interface ScreenDef { C: FC; tab?: TabId; head: string }

export const SCREENS: Partial<Record<ScreenId, ScreenDef>> = {
  peta: { C: Placeholder, tab: 'peta', head: 'Situasi hari ini' },
};
