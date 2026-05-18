export const sendNewEmailNotifications = async (email: string, brand: string, link: string, geoString: string, isSleeping: boolean) => {
  await fetch('https://hooks.slack.com/triggers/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', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, brand, link, geoString, isSleeping }),
  })
}
