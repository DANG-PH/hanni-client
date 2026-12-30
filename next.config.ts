import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /** Chạy trên VPS bằng pm2 (từ 30/12/2026, thay Vercel): `next build` gom server + đúng các gói cần
   * vào `.next/standalone`, VPS chỉ cần `node server.js`, không phải `npm install` (VPS dùng chung, từng
   * hết RAM khi cài gói). Xem `.github/workflows/deploy.yml`. */
  output: "standalone",

  /** `/vocabulary` đã gộp vào `/tu-dien` (2 trang trước đó hiển thị cùng dữ
   * liệu). Khai ở đây thay vì dùng `redirect()` trong page component: page
   * nằm trong nhóm `(app)` nên request trực tiếp trả 200 kèm HTML app-shell
   * rồi mới chuyển hướng phía client — kiểm chứng bằng curl thấy status 200,
   * không có Location. Redirect cấp cấu hình trả 308 thật, đúng cho cả bot,
   * trình duyệt lẫn link cũ. */
  async redirects() {
    return [
      { source: "/vocabulary", destination: "/tu-dien", permanent: true },
      // `/grammar` gộp vào `/ngu-phap` cùng lý do: 2 trang cùng dữ liệu,
      // chỉ khác chỗ một cái cần đăng nhập nên Google không đọc được.
      { source: "/grammar", destination: "/ngu-phap", permanent: true },
      // Dashboard gộp vào lộ trình (2026-10-05): trang chủ sau đăng nhập chỉ
      // còn MỘT nơi — lộ trình + chuỗi ngày/ôn tập/nhiệm vụ/giải đấu ở cạnh.
      // Giữ redirect vì link /dashboard còn nằm trong email, thông báo đẩy,
      // PWA đã cài và trợ lý AI.
      { source: "/dashboard", destination: "/learn", permanent: true },
      // Trắc nghiệm từ vựng cũ "Kiểm tra HSK" (2026-10-17): trùng thi thử + luyện
      // từng dạng bài + quiz cuối buổi ôn, tên lại dễ nhầm với đề HSK thật.
      { source: "/exams", destination: "/thi-thu-hsk", permanent: true },
      { source: "/exams/results", destination: "/thi-thu-hsk", permanent: true },
      // Nhắn tin 1-1 + kết nối đã ẩn (2026-10-19 — app học khác không có nhắn tin, ít người dùng nên hộp thư
      // trống). TẠM THỜI (307) để mở lại được: 308 bị trình duyệt nhớ luôn. Code trang + dữ liệu giữ nguyên.
      { source: "/messages", destination: "/learn", permanent: false },
      { source: "/connections", destination: "/learn", permanent: false },
      // Đường dẫn ngắn khai ở Play Console (mục an toàn dữ liệu): trang yêu cầu xoá tài khoản.
      { source: "/xoa-tai-khoan", destination: "/chinh-sach-bao-mat#xoa-tai-khoan", permanent: false },
      // Tự thêm video đã bỏ (2026-10-17); không có dòng này thì /watch/add rơi vào /watch/[id].
      { source: "/watch/add", destination: "/watch", permanent: true },
      // Bộ thẻ "học thử 8 từ" cũ (2026-10-28): trùng với học thử bài 1 (`/bat-dau` → phiên học thật, có luyện + chấm).
      { source: "/hoc-thu", destination: "/bat-dau", permanent: true },
    ];
  },

  async headers() {
    return [
      {
        /** Mã commit đang chạy thật trên production, để verify được "bản vừa
         * push đã lên chưa" chỉ bằng `curl -I`. Trước đó không có cách nào
         * biết, phải đoán qua hành vi trang — mất thời gian mỗi lần sửa lỗi
         * chỉ tái hiện trên production. Workflow deploy đặt GIT_COMMIT_SHA lúc
         * build (Vercel cũ đặt VERCEL_GIT_COMMIT_SHA); chạy local thì là "dev". */
        source: "/:path*",
        headers: [
          {
            key: "x-hanni-commit",
            value: (process.env.GIT_COMMIT_SHA ?? process.env.VERCEL_GIT_COMMIT_SHA ?? "dev").slice(0, 7),
          },
        ],
      },
      {
        source: "/sw.js",
        headers: [
          {
            key: "Content-Type",
            value: "application/javascript; charset=utf-8",
          },
          {
            key: "Cache-Control",
            value: "no-cache, no-store, must-revalidate",
          },
          { key: "Service-Worker-Allowed", value: "/" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          {
            key: "Content-Security-Policy",
            value: "default-src 'self'; script-src 'self'; connect-src 'self'",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
