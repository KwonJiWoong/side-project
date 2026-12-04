import { Fragment } from 'react';

/* **굵게** 표시만 <strong>으로 바꿔 주는 작은 변환기 (글 데이터에 HTML을 넣지 않으려고) */
export default function RichText({ text }: { text: string }) {
  const parts = text.split('**');
  return (
    <>
      {parts.map((part, i) => (i % 2 === 1 ? <strong key={i}>{part}</strong> : <Fragment key={i}>{part}</Fragment>))}
    </>
  );
}
