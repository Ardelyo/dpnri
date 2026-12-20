import type { Stance } from '../domain/types';
import { Icon } from './Icon';
import { STANCE_LABEL } from './stance';

export function StancePill({ k }: { k: Stance | 'none' }) {
  return <span className={`pill ${k}`}><Icon name={k} />{STANCE_LABEL[k]}</span>;
}
export function Legend({ none = false }: { none?: boolean }) {
  return <div className="legend"><StancePill k="s" /><StancePill k="c" /><StancePill k="t" />{none && <StancePill k="none" />}</div>;
}
