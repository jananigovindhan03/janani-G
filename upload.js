const uploadInput = document.getElementById('photoInput');
const preview = document.getElementById('preview');
const resultText = document.getElementById('resultText');

uploadInput.addEventListener('change', async function () {
  const file = this.files[0];
  if (!file) return;

  const formData = new FormData();
  formData.append('image', file);

  try {
    const response = await fetch('http://127.0.0.1:5000/predict', {
      method: 'POST',
      body: formData
    });

    const data = await response.json();

    if (data.error) {
      resultText.textContent = data.error;
      resultText.style.color = 'red';
    } else {
      preview.innerHTML = `<img src="http://127.0.0.1:5000/${data.path}" width="200">`;
      resultText.textContent = data.result;
      resultText.style.color = data.result.includes('Fake') ? 'red' : 'green';
    }
  } catch (err) {
    resultText.textContent = "❌ Backend not reachable";
    resultText.style.color = 'red';
  }
});







































