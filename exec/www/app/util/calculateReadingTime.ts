export const calculateReadingTime = (text: string, wordsPerMinute = 200) => {
  // Count the words in the text
  const wordCount = text.trim().split(/\s+/).length;

  // Calculate reading time in minutes
  const readingTimeMinutes = wordCount / wordsPerMinute;

  // Convert to minutes and seconds
  const minutes = Math.floor(readingTimeMinutes);
  const seconds = Math.round((readingTimeMinutes - minutes) * 60);

  return { minutes, seconds, wordCount };
}
