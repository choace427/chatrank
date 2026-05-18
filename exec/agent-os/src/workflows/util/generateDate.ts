export const generateDate = () => {
  const year = `${new Date().getFullYear()}`
  const month = `${new Date().getMonth() + 1}`.padStart(2, '0')
  const day = `${new Date().getDate()}`.padStart(2, '0')
  return `${year}-${month}-${day}`
}
