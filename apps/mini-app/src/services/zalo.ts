import {
  followOA,
  getLocation,
  getPhoneNumber,
  getUserInfo,
  openPhone,
  openWebview,
} from 'zmp-sdk/apis';

const isZaloEnv = (): boolean => {
  if (typeof window === 'undefined') return false;
  return Boolean((window as unknown as Record<string, unknown>).ZJSBridge);
};

export async function getZaloUserSafe(): Promise<{
  zaloUserId: string;
  fullName: string;
  avatarUrl?: string;
}> {
  if (isZaloEnv()) {
    try {
      const { userInfo } = await getUserInfo({});
      return {
        zaloUserId: userInfo.id,
        fullName: userInfo.name || 'Công dân Phường Xuân Phương',
        avatarUrl: userInfo.avatar,
      };
    } catch {
      // Fallback below
    }
  }
  return {
    zaloUserId: 'zalo-demo-xuan-phuong-01',
    fullName: 'Nguyễn Thị Lan Anh',
  };
}

export async function requestZaloPhoneSafe(): Promise<string> {
  if (isZaloEnv()) {
    try {
      const res = await getPhoneNumber({});
      if (res.number) return res.number;
    } catch {
      // Fallback for dev / token exchange flow
    }
  }
  return '0987654321';
}

export async function requestZaloLocationSafe(): Promise<{ lat: number; lng: number }> {
  if (isZaloEnv()) {
    try {
      const res = await getLocation({});
      if (res.latitude && res.longitude) {
        return { lat: Number(res.latitude), lng: Number(res.longitude) };
      }
    } catch {
      // Fallback below
    }
  }
  if (typeof navigator !== 'undefined' && navigator.geolocation) {
    try {
      const pos = await new Promise<GeolocationPosition>((resolve, reject) =>
        navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 4000 }),
      );
      return { lat: Number(pos.coords.latitude.toFixed(6)), lng: Number(pos.coords.longitude.toFixed(6)) };
    } catch {
      // Fallback to Xuan Phuong Ward center coordinates
    }
  }
  return { lat: 21.0389, lng: 105.7405 };
}

export async function followWardOaSafe(oaId: string): Promise<boolean> {
  if (isZaloEnv()) {
    try {
      await followOA({ id: oaId });
      return true;
    } catch {
      return false;
    }
  }
  return true;
}

export function callHotlineSafe(phoneNumber: string) {
  if (isZaloEnv()) {
    openPhone({ phoneNumber }).catch(() => {
      window.location.href = `tel:${phoneNumber}`;
    });
  } else {
    window.location.href = `tel:${phoneNumber}`;
  }
}

export function openExternalPortalSafe(url: string) {
  if (isZaloEnv()) {
    openWebview({ url }).catch(() => window.open(url, '_blank'));
  } else {
    window.open(url, '_blank');
  }
}
