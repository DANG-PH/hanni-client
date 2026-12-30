/**
 * BẢN ĐỒ TRANG — TỪ BẠN ĐÃ BIẾT SẴN (/tu-da-biet) — từ có âm Hán Việt trùng nghĩa tiếng Việt
 * Trang này gọi API nào (← file client gọi) và code server ở đâu (→ đường dẫn trong hanni-server/src/). Sinh từ mã
 * nguồn ngày 27/10/2026; sửa luồng gọi API thì sửa khối này cho khớp. Bảng đủ: tài liệu tra cứu kỹ thuật (tab Tra cứu).
 *
 *   GET /words/familiar  ← chính trang này
 *                          → server: modules/vocabulary/vocabulary.controller.ts → WordsService.familiarWords()
 *
 * Khung quanh trang (menu, thanh trên, chuông, trợ lý AI) gọi API riêng — xem khối BẢN ĐỒ ở app/(site)/layout.tsx.
 */

/**
 * "Từ tiếng Trung bạn đã biết sẵn" — hook thu hút NGƯỜI CHƯA HỌC tiếng Trung.
 *
 * Khác mọi trang khác ở chỗ nhắm vào người chưa từng học: thay vì mời họ bắt
 * đầu từ số 0 (nghe rất nản), cho thấy họ ĐÃ biết sẵn hàng trăm từ nhờ tiếng
 * Việt — 电话 đọc Hán Việt là "điện thoại", 世界 là "thế giới", 机会 là "cơ
 * hội". Tất cả đều là từ dùng hàng ngày.
 *
 * Đây là nội dung không từ điển Trung-Việt nào khác dựng được (cần cùng lúc
 * âm Hán Việt + nghĩa tiếng Việt + phép so khớp), nên vừa là hook chia sẻ
 * vừa là trang SEO nhắm truy vấn "từ tiếng Trung giống tiếng Việt".
 */
import { SceneArt } from "@/components/learning-scenes";
import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icon";
import { LinkButton } from "@/components/ui";
import { SERVER_API_BASE } from "@/lib/api";

interface FamiliarWord {
  simplified: string;
  pinyin: string;
  hanViet: string;
  meaningVi: string;
  hskLevel: number;
}

interface FamiliarResult {
  total: number;
  byLevel: { hskLevel: number; count: number }[];
  items: FamiliarWord[];
}

export const revalidate = 86400;

async function fetchFamiliar(): Promise<FamiliarResult | null> {
  // try/catch: fetch THROW khi API không phản hồi, không chỉ !res.ok
  try {
    // API → GET /words/familiar · server: modules/vocabulary/vocabulary.controller.ts → WordsService.familiarWords()
    const res = await fetch(`${SERVER_API_BASE}/words/familiar`, {
      next: { revalidate },
    });
    if (!res.ok) return null;
    return (await res.json()) as FamiliarResult;
  } catch {
    return null;
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const data = await fetchFamiliar();
  const n = data?.total ?? 700;
  return {
    title: `${n}+ từ tiếng Trung người Việt đã biết sẵn (nhờ âm Hán Việt) | Hanni`,
    description: `电话 là "điện thoại", 世界 là "thế giới", 机会 là "cơ hội" — ${n} từ tiếng Trung có âm Hán Việt trùng khớp luôn nghĩa tiếng Việt. Danh sách đầy đủ, miễn phí.`,
    alternates: { canonical: "/tu-da-biet" },
  };
}

export default async function TuDaBietPage() {
  const data = await fetchFamiliar();

  return (
    <div className="page-wrap max-w-4xl! space-y-8 py-10!">
      <section className="cultural-intro feature-intro">
        <div className="cultural-intro-copy">
          <span className="eyebrow">LỢI THẾ CỦA NGƯỜI VIỆT</span>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            {data ? `${data.total} từ tiếng Trung` : "Những từ tiếng Trung"}
            <br className="hidden sm:block" /> bạn đã biết sẵn
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-muted">
            Hơn 60% từ vựng tiếng Việt vay mượn từ tiếng Hán. Với những từ dưới
            đây, <strong className="text-foreground">âm Hán Việt trùng khớp
            luôn với nghĩa tiếng Việt</strong> — bạn chỉ cần biết mặt chữ, nghĩa
            thì đã nằm sẵn trong đầu rồi.
          </p>
        </div>
        <SceneArt kind="hanviet" className="cultural-intro-art" sizes="(max-width: 639px) 88px, 240px" />
      </section>

      {!data ? (
        <p className="panel p-6 text-center text-sm text-muted">
          Chưa tải được danh sách. Vui lòng thử lại sau.
        </p>
      ) : (
        <>
          <section className="panel tint-primary p-6">
            <div className="grid gap-4 sm:grid-cols-3">
              {data.items.slice(0, 3).map((w) => (
                <div key={w.simplified} className="text-center">
                  <p lang="zh" className="hanzi text-4xl text-primary">
                    {w.simplified}
                  </p>
                  <p className="mt-1 text-xs text-muted">{w.pinyin}</p>
                  <p className="mt-2 text-sm font-bold text-hanviet">{w.hanViet}</p>
                  <p className="text-xs text-muted">
                    = đúng nghĩa tiếng Việt
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Phân bố theo cấp nói lên một điều quan trọng và ngược trực giác:
           * lợi thế Hán Việt CÀNG LÊN CAO CÀNG RÕ (từ trừu tượng/học thuật
           * hay là từ Hán Việt), nên đừng nản ở giai đoạn đầu. */}
          <section className="panel p-6">
            <h2 className="text-base font-bold">
              Càng học lên cao, càng dễ
            </h2>
            <p className="mt-2 text-sm leading-7 text-muted">
              Ngược với cảm giác thông thường: ở HSK 1 chỉ có{" "}
              {data.byLevel.find((b) => b.hskLevel === 1)?.count ?? 0} từ trùng
              khớp, nhưng lên HSK 5–7 thì có tới{" "}
              {data.byLevel
                .filter((b) => b.hskLevel >= 5)
                .reduce((s, b) => s + b.count, 0)}{" "}
              từ. Lý do: từ vựng nâng cao phần lớn là từ trừu tượng, học thuật
              — mà đó chính là nhóm tiếng Việt vay mượn nhiều nhất từ tiếng
              Hán. Qua được giai đoạn đầu thì mọi thứ nhẹ dần.
            </p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {data.byLevel.map((b) => (
                <li
                  key={b.hskLevel}
                  className="rounded-lg bg-surface-2 px-3 py-1.5 text-xs"
                >
                  HSK {b.hskLevel === 7 ? "7–9" : b.hskLevel}:{" "}
                  <strong className="text-primary">{b.count}</strong> từ
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-sm font-semibold">
              Danh sách đầy đủ ({data.total} từ)
            </h2>
            <p className="mt-1 text-xs text-muted">
              Bấm vào từ để nghe phát âm và xem chi tiết. Mỗi cấp gập gọn lại — bấm tên cấp để mở.
            </p>
            {/* Gom theo cấp bằng <details>: cả 969 từ vẫn nằm trong HTML cho Google, nhưng trang
             * điện thoại không còn dài 66.000px (đo 2026-10-19). */}
            <div className="mt-4 space-y-3">
              {[...new Set(data.items.map((w) => w.hskLevel))]
                .sort((a, b) => a - b)
                .map((level, i) => {
                  const words = data.items.filter((w) => w.hskLevel === level);
                  return (
                    <details key={level} open={i === 0} className="group rounded-2xl border border-border bg-surface">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 font-semibold">
                        <span>
                          HSK {level >= 7 ? "7–9" : level}{" "}
                          <span className="text-sm font-normal text-muted">· {words.length} từ</span>
                        </span>
                        <Icon name="chevron" size={16} className="shrink-0 text-muted transition-transform group-open:rotate-90" />
                      </summary>
                      <ul className="grid gap-2 px-3 pb-3 sm:grid-cols-2 lg:grid-cols-3">
                        {words.map((w) => (
                          <li key={`${w.simplified}-${w.pinyin}`}>
                            <Link
                              href={`/tu-dien/${encodeURIComponent(w.simplified)}`}
                              className="panel hover-card flex items-center gap-3 px-3.5 py-2.5"
                            >
                              <span lang="zh" className="hanzi text-2xl text-primary">
                                {w.simplified}
                              </span>
                              <span className="min-w-0">
                                <span className="block text-sm font-semibold text-hanviet">{w.hanViet}</span>
                                <span className="block text-xs text-muted">
                                  {w.pinyin} · HSK {w.hskLevel}
                                </span>
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </details>
                  );
                })}
            </div>
          </section>

          <section className="panel tint-primary p-6 text-center">
            <h2 className="text-lg font-bold tracking-tight">
              Đã biết {data.total} từ rồi, học tiếp thôi
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
              Đây mới là những từ trùng khớp hoàn toàn. Còn hàng nghìn từ khác
              mà âm Hán Việt giúp bạn đoán được nghĩa — lợi thế mà người học
              nước khác không có.
            </p>
            <LinkButton href="/bat-dau" className="mt-4">
              Học bài đầu tiên — không cần đăng ký
              <Icon name="arrow" size={16} />
            </LinkButton>
          </section>
        </>
      )}
    </div>
  );
}
