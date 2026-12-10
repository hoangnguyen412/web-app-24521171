export const ROOMS = [
  { id: 'community-appeal', label: 'Community Appeal Hub', description: '#JusticeForHimassTanVuu verification' },
  { id: 'hen-ho-nhung-khong-yeu', label: 'Hen Ho Nhung Khong Yeu', description: 'Khiem & Huong Giang tactical debate' },
];
export const roomExists = id => ROOMS.some(room => room.id === id);
export const channelFor = id => `private-room-${id}`;
