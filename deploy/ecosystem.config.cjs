// pm2 chạy web Hanni trên VPS (thay Vercel từ 30/12/2026).
// Nginx chung (repo MICROSERVICE_NGINX_SERVICE) chuyển https://hanni.dangpham.id.vn → 127.0.0.1:3000.
// Workflow .github/workflows/deploy.yml giải nén bản build vào /root/hanni-client/app rồi `pm2 restart hanni-client`.
module.exports = {
  apps: [
    {
      name: "hanni-client",
      cwd: "/root/hanni-client/app",
      script: "server.js",
      env: {
        NODE_ENV: "production",
        PORT: "3000",
        // Chỉ nghe trong máy: ra ngoài phải qua Nginx (HTTPS).
        HOSTNAME: "127.0.0.1",
        NEXT_TELEMETRY_DISABLED: "1",
        // Trang công khai dựng trên server gọi thẳng API cùng máy (lib/api.ts `SERVER_API_BASE`), không vòng
        // qua tên miền + Nginx. API không giới hạn lượt gọi từ 127.0.0.1 (hanni-server app.module.ts).
        API_INTERNAL_URL: "http://127.0.0.1:8000/api",
      },
      // VPS dùng chung nhiều dịch vụ: rò bộ nhớ thì tự khởi động lại thay vì ăn hết RAM.
      max_memory_restart: "700M",
    },
  ],
};
