export interface NeighborhoodSeedItem {
  orderNumber: number;
  code: string;
  areaName: string;
  displayName: string;
}

export const XUAN_PHUONG_TENANT = {
  slug: 'xuan-phuong',
  name: 'UBND Phường Xuân Phương',
  shortName: 'Phường Xuân Phương',
  subtitle: 'Chính quyền số - Phục vụ Nhân dân',
  hotlineUbnd: '02437632189',
  hotlinePolice: '02437632113',
  address: 'Số 1 đường Xuân Phương, Phường Xuân Phương, TP. Hà Nội',
  primaryColor: '#1A73E8',
  zaloOaId: 'ubnd-phuong-xuan-phuong',
} as const;

export const XUAN_PHUONG_NEIGHBORHOODS: NeighborhoodSeedItem[] = [
  { orderNumber: 1, code: 'TDP-01', areaName: 'Thị Cấm', displayName: 'Tổ dân phố số 1 - Thị Cấm' },
  { orderNumber: 2, code: 'TDP-02', areaName: 'Thị Cấm', displayName: 'Tổ dân phố số 2 - Thị Cấm' },
  { orderNumber: 3, code: 'TDP-03', areaName: 'Ngọc Mạch', displayName: 'Tổ dân phố số 3 - Ngọc Mạch' },
  { orderNumber: 4, code: 'TDP-04', areaName: 'Ngọc Mạch', displayName: 'Tổ dân phố số 4 - Ngọc Mạch' },
  { orderNumber: 5, code: 'TDP-05', areaName: 'Ngọc Mạch', displayName: 'Tổ dân phố số 5 - Ngọc Mạch' },
  { orderNumber: 6, code: 'TDP-06', areaName: 'Hòe Thị', displayName: 'Tổ dân phố số 6 - Hòe Thị' },
  { orderNumber: 7, code: 'TDP-07', areaName: 'Hòe Thị', displayName: 'Tổ dân phố số 7 - Hòe Thị' },
  { orderNumber: 8, code: 'TDP-08', areaName: 'Hòe Thị', displayName: 'Tổ dân phố số 8 - Hòe Thị' },
  { orderNumber: 9, code: 'TDP-09', areaName: 'Hòe Thị', displayName: 'Tổ dân phố số 9 - Hòe Thị' },
  { orderNumber: 10, code: 'TDP-10', areaName: 'Tu Hoàng', displayName: 'Tổ dân phố số 10 - Tu Hoàng' },
  { orderNumber: 11, code: 'TDP-11', areaName: 'Tu Hoàng', displayName: 'Tổ dân phố số 11 - Tu Hoàng' },
  { orderNumber: 12, code: 'TDP-12', areaName: 'Tu Hoàng', displayName: 'Tổ dân phố số 12 - Tu Hoàng' },
  { orderNumber: 13, code: 'TDP-13', areaName: 'Kiều Mai', displayName: 'Tổ dân phố số 13 - Kiều Mai' },
  { orderNumber: 14, code: 'TDP-14', areaName: 'Kiều Mai', displayName: 'Tổ dân phố số 14 - Kiều Mai' },
  { orderNumber: 15, code: 'TDP-15', areaName: 'Phúc Diễn', displayName: 'Tổ dân phố số 15 - Phúc Diễn' },
  { orderNumber: 16, code: 'TDP-16', areaName: 'Phúc Diễn', displayName: 'Tổ dân phố số 16 - Phúc Diễn' },
  { orderNumber: 17, code: 'TDP-17', areaName: 'Phúc Diễn', displayName: 'Tổ dân phố số 17 - Phúc Diễn' },
  { orderNumber: 18, code: 'TDP-18', areaName: 'Tổ dân phố số 18', displayName: 'Tổ dân phố số 18' },
  { orderNumber: 19, code: 'TDP-19', areaName: 'Miêu Nha', displayName: 'Tổ dân phố số 19 - Miêu Nha' },
  { orderNumber: 20, code: 'TDP-20', areaName: 'Miếu Nha', displayName: 'Tổ dân phố số 20 - Miếu Nha' },
];
