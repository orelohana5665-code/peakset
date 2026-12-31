// Dialog stack: "back" closes the top dialog. No browser history, which is unreliable inside the Claude frame.
let peaksetDialogStack = [];
function openPeaksetDialog(dialog){
  if(!dialog || dialog.open)return;
  dialog.showModal();
  peaksetDialogStack.push(dialog.id);
}
function closePeaksetTo(length){
  const removed=peaksetDialogStack.splice(length);
  removed.reverse().forEach(id=>{const d=document.getElementById(id);if(d?.open)d.close();});
}
function closePeaksetDialog(dialog){
  if(!dialog?.open)return;
  const i=peaksetDialogStack.lastIndexOf(dialog.id);
  if(i<0)dialog.close();else closePeaksetTo(i);
}
for(const dialog of document.querySelectorAll('dialog')){
  dialog.addEventListener('cancel',event=>{event.preventDefault();closePeaksetDialog(dialog);});
  dialog.addEventListener('close',()=>{const i=peaksetDialogStack.lastIndexOf(dialog.id);if(i>=0&&!dialog.open)closePeaksetTo(i);});
}
document.addEventListener('click',event=>{
  const button=event.target.closest('.dialog-close');
  const dialog=button?.closest('dialog');
  if(!dialog)return;
  event.preventDefault();event.stopImmediatePropagation();closePeaksetDialog(dialog);
},true);
