import { act } from '@testing-library/react';
import { useApp } from '../store/app';

export const S = () => useApp.getState();

/** Masuk lewat store (dipakai tes layar yang bukan tentang alur masuk). */
export function loginAs(prov = 'Jawa Barat', kab = 'Kab. Bekasi', name = 'Rara') {
  act(() => {
    if (S().cur !== 'masuk-hp' && !S().next) S().requireLogin();
    S().setLogin({ phone: '081234567890', otp: '482913' });
    S().verifyOtp();
    S().setLogin({ prov, kab, name });
    S().finishLogin();
  });
}
export const goTo = (id: Parameters<ReturnType<typeof S>['go']>[0], params: Record<string, string> = {}) => act(() => S().go(id, params));
