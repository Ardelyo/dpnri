import type { FC } from 'react';
import type { ScreenId, TabId } from '../domain/types';
import { Peta } from './peta/Peta';
import { PetaProv } from './peta/PetaProv';

export interface ScreenDef { C: FC; tab?: TabId; head: string }

export const SCREENS: Partial<Record<ScreenId, ScreenDef>> = {
  peta: { C: Peta, tab: 'peta', head: 'Situasi hari ini' },
  'peta-prov': { C: PetaProv, head: 'Provinsi' },
};
