const KARACHI = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Karachi",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

// "21:40": the time where Shameer is, for the clock in the site's chrome.
export const karachiTime = (date) => KARACHI.format(date);
