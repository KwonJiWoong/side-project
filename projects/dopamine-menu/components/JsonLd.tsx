/* 구조화 데이터 (검색 · AI 검색용). 코드가 아니라 데이터라서 그대로 넣는다 */
export default function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}
