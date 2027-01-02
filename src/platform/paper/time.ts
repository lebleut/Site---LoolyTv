/** Night runs from 19:00 to 07:00 local time. The server default stays day. */
export function timeOfDay(date = new Date()): "day" | "night" {
  const hour = date.getHours();
  return hour >= 19 || hour < 7 ? "night" : "day";
}

/** Inline before paint so the first frame already matches the local hour. */
export const TIME_SCRIPT =
  "(function(){try{var h=new Date().getHours();document.documentElement.setAttribute('data-time',(h>=19||h<7)?'night':'day');}catch(e){}})();";
