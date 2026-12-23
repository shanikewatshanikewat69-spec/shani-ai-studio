
const picker = document.getElementById('video');
const preview = document.getElementById('preview');
const fileInfo = document.getElementById('fileInfo');
const startInput = document.getElementById('startTime');
const endInput = document.getElementById('endTime');
const status = document.getElementById('status');
const submit = document.getElementById('submit');

let currentUrl = null;
let selectedFile = null;
let videoDuration = 0;

// वीडियो चुनना और प्रीव्यू दिखाना
picker.addEventListener('change', () => {
  const file = picker.files && picker.files[0];

  if (!file) return;

  if (currentUrl) {
    URL.revokeObjectURL(currentUrl);
  }

  selectedFile = file;
  currentUrl = URL.createObjectURL(file);

  preview.src = currentUrl;
  preview.hidden = false;

  fileInfo.textContent =
    `चुना गया: ${file.name} · ${(file.size / 1024 / 1024).toFixed(1)} MB`;

  status.textContent = 'वीडियो लोड हो रहा है...';
});

// वीडियो की लंबाई पता करना
preview.addEventListener('loadedmetadata', () => {
  videoDuration = preview.duration;

  endInput.value = videoDuration.toFixed(1);

  status.textContent =
    `वीडियो तैयार है। लंबाई: ${videoDuration.toFixed(1)} सेकंड`;
});

// प्रीसेट बटन
document.querySelectorAll('.chip').forEach(button => {
  button.addEventListener('click', () => {
    document.getElementById('prompt').value =
      button.dataset.prompt || '';
  });
});

// वीडियो कटिंग सेटिंग की जाँच
function validateSettings() {
  if (!selectedFile) {
    return 'पहले अपना वीडियो चुनें।';
  }

  const start = Number(startInput.value);
  const end = Number(endInput.value);

  if (!Number.isFinite(start) || !Number.isFinite(end)) {
    return 'Start और End का सही समय लिखें।';
  }

  if (start < 0 || end <= start) {
    return 'End का समय Start से ज्यादा होना चाहिए।';
  }

  if (end > videoDuration) {
    return 'End का समय वीडियो की लंबाई से ज्यादा है।';
  }

  return '';
}

// एडिटिंग रिक्वेस्ट तैयार करना
submit.addEventListener('click', () => {
  const error = validateSettings();

  if (error) {
    status.textContent = error;
    return;
  }

  const prompt = document.getElementById('prompt').value.trim();

  const format = document.querySelector(
    'input[name="format"]:checked'
  )?.value || '9:16';

  const start = Number(startInput.value);
  const end = Number(endInput.value);

  status.textContent =
    `सेटिंग तैयार! वीडियो: ${selectedFile.name} | ` +
    `Start: ${start}s | End: ${end}s | Format: ${format}. ` +
    `असली MP4 Export अभी जोड़ना बाकी है।`;
});

// PWA Service Worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js')
      .catch(error => {
        console.log('Service Worker:', error);
      });
  });
}
