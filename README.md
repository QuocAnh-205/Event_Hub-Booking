# EventHub – Ứng dụng đặt vé sự kiện

Ứng dụng di động đặt vé sự kiện cho người dùng Việt Nam, code theo thiết kế Figma
[Event Booking App – EventHub (Community)](https://www.figma.com/design/DSlYLncWUR6Va3Wg2eDGl8/Event-Booking-App--EventHub--Community---Community-).

## Công nghệ

| Thành phần | Công nghệ |
|---|---|
| Ngôn ngữ | **TypeScript** (strict mode) |
| Framework | **React Native 0.88** + **Expo SDK 58** |
| Điều hướng | Expo Router (file-based routing) |
| Trạng thái | React Context (`AppStore`, `ChatStore`) gọi API backend (`src/services/api.ts`) + Socket.IO (`src/services/socket.ts`) |
| Backend | **NestJS + Prisma + PostgreSQL + Socket.IO** trong [`server/`](server/README.md) |
| Đa ngôn ngữ | Tự xây dựng (`src/i18n`): **Tiếng Anh mặc định**, đổi sang Tiếng Việt trong Cài đặt — đổi cả giao diện lẫn toàn bộ nội dung (sự kiện, địa điểm, thông báo, tin nhắn…) |
| Đồ họa | react-native-svg (icon/logo vector cắt từ Figma), expo-image, expo-linear-gradient, expo-blur |
| Nhắn tin & gọi | expo-audio (ghi âm/phát), expo-camera (gọi video), expo-image-picker, expo-document-picker, expo-sharing |
| Kiểm thử | Jest (jest-expo), ESLint, `tsc --noEmit` |

Thiết kế được tái tạo chính xác: kích thước, khoảng cách, màu, cỡ chữ, line-height, bo góc, đổ bóng lấy từ
**Figma → Copy as code → CSS (all layers)**; icon/logo (EventHub, Google, Facebook, mạng xã hội…) là
**vector gốc cắt từ SVG Figma**; ảnh minh họa, avatar là **ảnh gốc trong file Figma**.

## Chạy dự án

App cần backend đang chạy. Lần đầu (cần Docker Desktop):

```bash
cd server
npm install
cp .env.example .env
npm run db:up && npm run db:deploy && npm run db:seed
npm run start:dev           # API + Socket.IO ở cổng 4000
```

Rồi ở cửa sổ terminal khác, tại thư mục gốc:

```bash
npm install
npx expo start              # quét QR bằng Expo Go (Android/iOS)
npx expo start --web        # chạy trên trình duyệt (khung 375x812 như Figma)
npm test                    # 18 unit test
npm run typecheck           # kiểm tra kiểu TypeScript
npm run lint                # ESLint
```

Tài khoản demo (seed trong `server/prisma/seed.ts`): **demo@eventhub.com / eventhub123**.

App tự gọi API ở IP của máy đang chạy Metro, cổng 4000: điện thoại và máy tính phải **chung Wi-Fi**
(nếu không được, cho Node.js qua Windows Firewall hoặc đặt `EXPO_PUBLIC_API_URL` trong `.env`, xem `.env.example`).

## 24/24 màn hình Figma

| # | Figma | File |
|---|---|---|
| 1 | Splash Screen | `src/app/index.tsx` |
| 2–4 | Onboarding 1, 2, 3 | `src/app/onboarding.tsx` |
| 5 | Sign in | `src/app/sign-in.tsx` |
| 6 | Sign up | `src/app/sign-up.tsx` |
| 7 | Verification | `src/app/verification.tsx` |
| 8 | Resset Password | `src/app/reset-password.tsx` |
| 9 | Menu White (drawer) | `src/components/layout/Drawer.tsx` |
| 10 | Home | `src/app/(tabs)/index.tsx` |
| 11 | Event Details | `src/app/event/[id].tsx` |
| 12 | Map View | `src/app/(tabs)/map.tsx` |
| 13 | Search – White Bar | `src/app/search.tsx` |
| 14 | Empty Events | `src/app/(tabs)/events.tsx` |
| 15 | See All Events | `src/app/events-all.tsx` |
| 16 | Filter | `src/components/sheets/FilterSheet.tsx` |
| 17 | My Profile | `src/app/(tabs)/profile.tsx` |
| 18–20 | Organizer Profile – About / Event / Review | `src/app/organizer/[id].tsx` |
| 21–22 | Empty Notification / Notification | `src/app/notifications.tsx` |
| 23 | Invite Friend | `src/components/sheets/InviteSheet.tsx` |
| 24 | Share | `src/components/sheets/ShareSheet.tsx` |

**Bổ sung ngoài Figma:** nhắn tin (`messages.tsx`, `chat/[id].tsx`), gọi thoại/video (`call/[id].tsx`),
mua vé (`BookingSheet`), tạo sự kiện (`create-event.tsx`), Đã lưu, Lịch, Liên hệ, Cài đặt (đổi ngôn ngữ), Trợ giúp.

## Nhắn tin & gọi

- Danh sách hội thoại: tìm kiếm, trạng thái hoạt động, tin chưa đọc, xem trước tin cuối.
- Phòng chat: tin nhắn văn bản, **ảnh** (thư viện/chụp), **tệp** (mở bằng ứng dụng khác), **tin nhắn thoại**
  (ghi âm, phát, sóng âm theo tiến độ), trả lời trích dẫn, sao chép/xóa (nhấn giữ), đã gửi/đã xem,
  "đang soạn tin…", vạch chia theo ngày, xem ảnh toàn màn hình.
- Gọi thoại/video: đổ chuông → kết nối → đếm giờ, tắt tiếng, loa ngoài, bật/tắt và đổi camera (camera thật),
  lưu nhật ký cuộc gọi vào khung chat.
- Tin nhắn, ảnh, tệp, ghi âm đi qua server (Socket.IO realtime). Tài khoản mẫu tự trả lời để demo khi chỉ có một người.
- Cuộc gọi: server đã có signaling, app vẫn **mô phỏng** kết nối. Gọi thật cần WebRTC + development build: xem `server/README.md`.

## Cấu trúc thư mục

```
src/
├── app/            # Màn hình (Expo Router — mỗi file là một route)
│   └── (tabs)/     # 4 tab: Khám phá, Sự kiện, Bản đồ, Cá nhân
├── components/
│   ├── ui/         # Nút, ô nhập, toggle, toast, hộp thoại…
│   ├── layout/     # Drawer, TabBar, khung màn xác thực
│   ├── event/      # Thẻ sự kiện
│   ├── sheets/     # Bottom sheet: Filter, Invite, Share, mua vé, chọn ngày
│   ├── profile/    # Header hồ sơ
│   └── chat/       # Bong bóng tin nhắn, ô soạn tin, tin nhắn thoại
├── i18n/           # en.ts (mặc định), vi.ts, Provider, pick() cho nội dung song ngữ
├── store/          # AppStore (tài khoản, sự kiện, vé…), ChatStore (tin nhắn)
├── icons/          # Icon vector từ Figma + bộ icon chat
├── theme/          # Màu, Text Styles, Shadow Styles của Figma; font
├── types/          # Kiểu dữ liệu dùng chung
├── services/       # api.ts (REST + token), socket.ts (Socket.IO)
├── mocks/          # Hằng số dùng chung + dữ liệu mẫu cho unit test
├── constants/      # Danh sách ảnh
└── utils/          # Định dạng ngày/giờ/VNĐ, bộ lọc, validate, layout
plugins/            # Config plugin: tần số quét cao (120Hz) cho bản build Android
server/             # Backend NestJS (xem server/README.md)
docs/BACKEND.md     # Kiến trúc backend
```

## Hiệu năng & 120Hz

- Icon SVG được **parse một lần và cache**; các tab được dựng sẵn (`lazy: false`) và **đóng băng khi ẩn**
  (`freezeOnBlur`); tab đổi ngay khi chạm (`onPressIn`); animation drawer/sheet chạy trên native driver.
- **Expo Go chạy ở chế độ development** (JS chưa tối ưu) nên chậm hơn bản thật. Để đo độ mượt sát thực tế:
  `npx expo start --no-dev --minify`.
- **120Hz:** Expo Go dùng Activity của chính nó, app không thể ép tần số quét. Trên iQOO: *Cài đặt → Màn hình &
  độ sáng → Tần số làm mới màn hình → Cao/Tùy chỉnh → bật 120Hz cho Expo Go*. Với bản build riêng
  (`npx expo run:android` hoặc EAS Build), plugin `plugins/withHighRefreshRate.js` tự yêu cầu tần số quét cao nhất
  màn hình hỗ trợ.

## Font Airbnb Cereal App

Font gốc của thiết kế là **Airbnb Cereal App** (độc quyền, không phân phối công khai). Mặc định app dùng **DM Sans**.
Nếu có file font hợp lệ: chép `AirbnbCereal_W_Lt/Bk/Md/Bd.otf` vào `assets/fonts/`, mở `src/theme/fonts.ts`,
bỏ comment khối `require` và đặt `USE_CEREAL = true`.

## Backend

**NestJS + Prisma + PostgreSQL + Socket.IO** trong [`server/`](server/README.md): xác thực (OTP, JWT + refresh token),
sự kiện (tìm kiếm không dấu, lọc), vé, lưu, theo dõi, mời bạn, đánh giá, thông báo realtime, chat realtime
(đã xem, đang soạn, trực tuyến, tải tệp), signaling cuộc gọi. Danh sách API đầy đủ: [`server/README.md`](server/README.md).
Thanh toán, gửi email OTP, đăng nhập Google/Facebook và gọi WebRTC vẫn **mô phỏng**, xem phần cuối README của server.
