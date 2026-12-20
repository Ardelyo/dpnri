import type { FC } from 'react';
import type { ScreenId, TabId } from '../domain/types';
import { Peta } from './peta/Peta';
import { PetaProv } from './peta/PetaProv';
import { MasukHp } from './masuk/MasukHp';
import { MasukOtp } from './masuk/MasukOtp';
import { MasukDomisili } from './masuk/MasukDomisili';
import { MasukNama } from './masuk/MasukNama';
import { SidangList } from './sidang/SidangList';
import { SidangDengar } from './sidang/SidangDengar';
import { SidangRumusan } from './sidang/SidangRumusan';
import { SidangPutusan } from './sidang/SidangPutusan';
import { SidangLapor } from './sidang/SidangLapor';

export interface ScreenDef { C: FC; tab?: TabId; head: string }

export const SCREENS: Partial<Record<ScreenId, ScreenDef>> = {
  peta: { C: Peta, tab: 'peta', head: 'Situasi hari ini' },
  'peta-prov': { C: PetaProv, head: 'Provinsi' },
  'masuk-hp': { C: MasukHp, head: 'Masuk' },
  'masuk-otp': { C: MasukOtp, head: 'Masuk' },
  'masuk-domisili': { C: MasukDomisili, head: 'Masuk' },
  'masuk-nama': { C: MasukNama, head: 'Masuk' },
  'sidang-list': { C: SidangList, tab: 'sidang', head: 'Sidang' },
  'sidang-dengar': { C: SidangDengar, tab: 'sidang', head: 'Sidang' },
  'sidang-rumusan': { C: SidangRumusan, tab: 'sidang', head: 'Sidang' },
  'sidang-putusan': { C: SidangPutusan, tab: 'sidang', head: 'Sidang' },
  'sidang-lapor': { C: SidangLapor, head: 'Lapor' },
};
