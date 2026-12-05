import sources from './photo-sources.json'

export const collections = { all: 'Tất cả', landscape: 'Thiên nhiên', architecture: 'Kiến trúc', wildlife: 'Muông thú', details: 'Cận cảnh' }
const descriptions = [
  { id: '1015', title: 'Một khoảng xanh xa', collection: 'landscape', alt: 'Vách đá xám nhìn xuống vùng nước xanh, phía xa là dãy núi dưới trời nhiều mây.', description: 'Những đường nét của đá, nước và bầu trời tạo nên một khoảng nhìn rộng mở.', tags: ['Núi', 'Mặt nước', 'Xanh'] },
  { id: '1016', title: 'Miền đá rực nắng', collection: 'landscape', alt: 'Địa hình đá màu cam đỏ với những bụi cây thấp dưới bầu trời có mây.', description: 'Sắc cam ấm trải trên những lớp đá, đối lập với khoảng trời lạnh phía trên.', tags: ['Đá', 'Ánh sáng', 'Ấm'] },
  { id: '1018', title: 'Con đường trong mây', collection: 'landscape', alt: 'Con đường nhỏ uốn quanh sườn đồi phủ cỏ xanh dưới lớp sương mù.', description: 'Một con đường mảnh chạy giữa những triền cỏ và màn sương dịu.', tags: ['Đồi', 'Sương', 'Đường'] },
  { id: '1039', title: 'Tiếng nước giữa rừng', collection: 'landscape', alt: 'Thác nước trắng đổ xuống vách đá cạnh rừng cây và thảm cỏ xanh sáng.', description: 'Dòng nước chuyển động giữa những tầng cây xanh và đá tối.', tags: ['Thác', 'Rừng', 'Chuyển động'] },
  { id: '1040', title: 'Lâu đài trên đồi', collection: 'architecture', alt: 'Lâu đài tường sáng với các tháp cao nằm giữa rừng cây và sườn đồi.', description: 'Những đường thẳng của kiến trúc nổi lên giữa tán cây và cảnh quan xa.', tags: ['Lâu đài', 'Tháp', 'Rừng'] },
  { id: '1067', title: 'Thành phố thức giấc', collection: 'architecture', alt: 'Những tòa nhà cao tầng nhìn từ trên cao, chân trời ngập ánh nắng vàng nhạt.', description: 'Các khối nhà tạo nên nhịp điệu dày đặc dưới lớp ánh sáng mềm.', tags: ['Thành phố', 'Đường nét', 'Ánh sáng'] },
  { id: '1074', title: 'Ánh nhìn tĩnh lặng', collection: 'wildlife', alt: 'Chân dung cận cảnh một con sư tử cái nhìn thẳng về phía máy ảnh trên nền tối.', description: 'Một ánh nhìn trực diện, rõ từng chi tiết trên nền hậu cảnh trầm.', tags: ['Sư tử', 'Chân dung', 'Tĩnh'] },
  { id: '1080', title: 'Một chút đỏ tươi', collection: 'details', alt: 'Những quả dâu tây đỏ xếp sát nhau, nhìn rõ hạt trên bề mặt quả.', description: 'Những chi tiết nhỏ và sắc đỏ đầy sức sống trong một khung hình gần.', tags: ['Dâu tây', 'Màu sắc', 'Chi tiết'] },
]
export const photos = descriptions.map(photo => ({ ...sources.find(source => source.id === photo.id), ...photo }))
