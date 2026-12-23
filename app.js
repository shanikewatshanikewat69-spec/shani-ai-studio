const picker=document.getElementById('video');
const preview=document.getElementById('preview');
const fileInfo=document.getElementById('fileInfo');
let currentUrl=null;
picker.addEventListener('change',()=>{
  const file=picker.files && picker.files[0];
  if(!file){fileInfo.textContent='अभी कोई वीडियो नहीं चुना गया।';preview.hidden=true;return;}
  fileInfo.textContent=`चुना गया: ${file.name} · ${(file.size/1024/1024).toFixed(1)} MB`;
  if(currentUrl) URL.revokeObjectURL(currentUrl);
  currentUrl=URL.createObjectURL(file);
  preview.src=currentUrl;preview.hidden=false;
});
document.querySelectorAll('.chip').forEach(btn=>btn.addEventListener('click',()=>{
  document.getElementById('prompt').value=btn.dataset.prompt;
}));
document.getElementById('submit').addEventListener('click',()=>{
  const file=picker.files && picker.files[0];
  const prompt=document.getElementById('prompt').value.trim();
  const format=document.querySelector('input[name="format"]:checked').value;
  const status=document.getElementById('status');
  if(!file){status.textContent='पहले अपना वीडियो चुनें।';return;}
  if(!prompt){status.textContent='पहले AI को बताएं कि कैसा एडिट चाहिए।';return;}
  status.textContent=`डेमो तैयार: ${file.name} · फॉर्मेट ${format} · निर्देश सेव करने के लिए तैयार। असली AI एडिटिंग अभी उपलब्ध नहीं है क्योंकि सुरक्षित AI सर्वर कनेक्ट नहीं किया गया है।`;
});
if('serviceWorker' in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));}
