export const ROOMS = [
  { id: 'community-appeal', label: 'Community Appeal Hub', detail: '#JusticeForHimassTanVuu verification' },
  { id: 'hen-ho-nhung-khong-yeu', label: 'Hen Ho Nhung Khong Yeu', detail: 'Khiem & Huong Giang tactical debate' },
];

export function mergeMessages(history, live) {
  const byId = new Map([...history, ...live].map(message => [message._id, message]));
  return [...byId.values()].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
}
