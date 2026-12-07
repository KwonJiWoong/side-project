/* 번역 문장 안의 **굵게** 표시를 <strong>으로 (어순이 언어마다 달라서 문장째 번역) */
export default function Rich({ text }) {
  return text.split('**').map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part));
}
