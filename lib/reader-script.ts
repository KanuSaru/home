// Kept apart from lib/reader.ts, a client module, so the server layout can import it.
export const READER_KEY = "reader";

/** Runs in <head> before the page is drawn, so a light note doesn't flash dark. */
export const READER_SCRIPT = `try{var r=JSON.parse(localStorage.getItem("${READER_KEY}")||"{}"),d=document.documentElement;if(r.theme==="paper"||r.theme==="light")d.dataset.theme=r.theme;if(r.font==="serif"||r.font==="mono")d.dataset.font=r.font}catch(e){}`;
