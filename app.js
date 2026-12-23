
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
let exporting = false;

picker.addEventListener('change', () => {
  const file = picker.files && picker.files[0];
  if (!file) return;

  if (currentUrl) URL.revokeObjectURL(currentUrl);

  selectedFile = file;
  currentUrl = URL.createObjectURL(file);

  preview.src = currentUrl;
  preview.hidden = false;
  preview.load();

  fileInfo.textContent =
    `वीडियो: ${file.name} · ${(file.size / 1024 / 1024).toFixed(1)} MB`;

  status.textContent = 'वीडियो लोड हो रहा है...';
});

preview.addEventListener('loadedmetadata', () => {
  videoDuration = preview.duration;
  endInput.value = videoDuration.toFixed(1);
  status.textContent =
    `वीडियो तैयार है। लंबाई ${videoDuration.toFixed(1)} सेकंड`;
});

document.querySelectorAll('.chip').forEach(button => {
  button.addEventListener('click', () => {
    document.getElementById('prompt').value =
      button.dataset.prompt || '';
  });
});

function validateSettings() {
  if (!selectedFile) return 'पहले वीडियो चुनें।';

  const start = Number(startInput.value);
  const end = Number(endInput.value);

  if (!Number.isFinite(start) || !Number.isFinite(end)) {
    return 'Start और End का समय सही लिखें।';
  }

  if (start < 0 || end <= start) {
    return 'End का समय Start से ज्यादा होना चाहिए।';
  }

  if (end > videoDuration) {
    return 'End का समय वीडियो की लंबाई से ज्यादा है।';
  }

  return '';
}

function waitForSeek() {
  return new Promise((resolve, reject) => {
    if (Math.abs(preview.currentTime - Number(startInput.value)) < 0.05) {
      resolve();
      return;
    }

    preview.addEventListener('seeked', resolve, { once: true });
    preview.addEventListener('error', reject, { once: true });
  });
}

submit.addEventListener('click', async () => {
  if (exporting) return;

  const error = validateSettings();
  if (error) {
    status.textContent = error;
    return;
  }

  if (!window.MediaRecorder || !preview.captureStream) {
    status.textContent =
      'तुम्हारे ब्राउज़र में वीडियो Export का यह तरीका उपलब्ध नहीं है।';
    return;
  }

  const start = Number(startInput.value);
  const end = Number(endInput.value);
  const chunks = [];

  exporting = true;
  submit.disabled = true;
  status.textContent = 'वीडियो तैयार हो रहा है...';

  let recorder;
  let stream;

  try {
    preview.pause();
    preview.currentTime = start;
    await waitForSeek();

    stream = preview.captureStream();

    const mimeTypes = [
      'video/webm;codecs=vp9,opus',
      'video/webm;codecs=vp8,opus',
      'video/webm'
    ];

    const mimeType = mimeTypes.find(type =>
      MediaRecorder.isTypeSupported(type)
    );

    recorder = mimeType
      ? new MediaRecorder(stream, { mimeType })
      : new MediaRecorder(stream);

    recorder.ondataavailable = event => {
      if (event.data && event.data.size > 0) {
        chunks.push(event.data);
      }
    };

    recorder.onerror = () => {
      status.textContent = 'Export में समस्या आई। छोटा वीडियो आजमाएँ।';
      exporting = false;
      submit.disabled = false;
      stream.getTracks().forEach(track => track.stop());
    };

    recorder.onstop = () => {
      const type = recorder.mimeType || 'video/webm';
      const blob = new Blob(chunks, { type });

      if (!blob.size) {
        status.textContent = 'वीडियो नहीं बन पाया। दोबारा कोशिश करें।';
      } else {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');

        link.href = url;
        link.download = 'Shani-AI-Studio-Edited.webm';
        document.body.appendChild(link);
        link.click();
        link.remove();

        status.textContent =
          'वीडियो तैयार है! डाउनलोड शुरू हो गया है। फाइल WebM फॉर्मेट में है।';

        setTimeout(() => URL.revokeObjectURL(url), 60000);
      }

      stream.getTracks().forEach(track => track.stop());
      exporting = false;
      submit.disabled = false;
    };

    preview.onended = () => {
      if (recorder.state === 'recording') recorder.stop();
    };

    preview.ontimeupdate = () => {
      if (
        preview.currentTime >= end &&
        recorder.state === 'recording'
      ) {
        preview.pause();
        recorder.stop();
      }
    };

    recorder.start(500);
    await preview.play();

    status.textContent = 'वीडियो Export हो रहा है...';

  } catch (err) {
    if (recorder && recorder.state === 'recording') {
      recorder.stop();
    } else {
      if (stream) stream.getTracks().forEach(track => track.stop());
      exporting = false;
      submit.disabled = false;
      status.textContent =
        'Export शुरू नहीं हो पाया। Chrome में दोबारा कोशिश करें।';
    }
  }
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
