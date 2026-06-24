export const formatEta = (milliseconds: number): string => {
  const totalSeconds = Math.max(0, Math.floor(milliseconds / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  
  if (minutes > 0) {
    return `≈ ${minutes} мин ${seconds} сек`;
  }
  return `≈ ${seconds} сек`;
};

export const formatCredits = (credits: number): string => {
  return `${credits} 🪙`; // Replace with actual token/icon if needed
};
