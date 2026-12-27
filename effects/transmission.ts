// Copy is supplied at the texture boundary. The stock terminal samples this
// text again on each caret blink. Typing never recompiles or restarts WebGL.
const incoming = () => document.getElementById("feedbackNote") as HTMLTextAreaElement | null;
const wrap = () => {
  const message=incoming()?.value.trim() || "";
  const rest=Array.from(message.replace(/\s+/g," "));
  const rows:string[]=[];
  while(rest.length && rows.length<6){
    let n=32;
    if(rest.length>n){
      const space=rest.slice(0,n+1).lastIndexOf(" ");
      if(space>=24)n=space+1;
    }
    rows.push(rest.splice(0,n).join("").trim());
  }
  return rows;
};
const note=(i:number): Segment[] => [{
  get t(){
    const lines=wrap();
    return lines[i] || (i===0 && !lines.length ? "Waiting for your message..." : "");
  }, c:"h"
}];
const LOG: Segment[][] = [
  [segment("BENGALURU  /  EARTH  "),segment(" 12.97 N", "d")],
  [segment("--------------------------------","d")],
  [],
  [segment("           .-''''-.       .","p")],
  [segment("      *   /        \\  .-''","p")],
  [segment("       .-|   .---.-'|","p")],
  [segment("    .-'  \\.-'      /     +","p")],
  [segment("   '------'-.___.-'","p")],
  [],
  [segment("TO    "),segment("KARTHIK SAMAK","h")],
  [segment("TRIP  "),{get t(){ const rating=document.querySelector<HTMLInputElement>('#booth input:checked')?.value;return rating?rating+" / 5 stars":"Unrated"; },c:"a"}],
  [],
  note(0),note(1),note(2),note(3),note(4),note(5),
  [segment("> ")]
];
