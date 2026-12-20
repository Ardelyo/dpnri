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
import { UsulanList } from './usulan/UsulanList';
import { UsulanTulis } from './usulan/UsulanTulis';
import { Aku } from './aku/Aku';
import { JejakList } from './jejak/JejakList';
import { JejakDetail } from './jejak/JejakDetail';
import { TagihKartu } from './jejak/TagihKartu';
import { WakilDetail } from './jejak/WakilDetail';

export interface ScreenDef { C: FC; tab?: TabId; head: string }

export const SCREENS: Record<ScreenId, ScreenDef> = {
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
  'usulan-list': { C: UsulanList, tab: 'usulan', head: 'Usulan' },
  'usulan-tulis': { C: UsulanTulis, head: 'Usulan baru' },
  'jejak-list': { C: JejakList, tab: 'jejak', head: 'Jejak' },
  'jejak-detail': { C: JejakDetail, tab: 'jejak', head: 'Risalah' },
  'tagih-kartu': { C: TagihKartu, head: 'Kartu tagih' },
  'wakil-detail': { C: WakilDetail, tab: 'jejak', head: 'Wakil' },
  aku: { C: Aku, tab: 'aku', head: 'Aku' },
};
