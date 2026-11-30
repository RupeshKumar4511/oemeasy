
export function timeLeft(end?: Date | string) {
  const ms = end ? +new Date(end) - Date.now() : 0;
  if (ms <= 0) return "Ended";
  const h = Math.floor(ms / 36e5);
  return h >= 24 ? `${Math.floor(h / 24)}d ${h % 24}h left` : `${h}h ${Math.floor((ms % 36e5) / 6e4)}m left`;
}
