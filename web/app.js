const output = document.querySelector('#output');

function write(value) {
  output.textContent = JSON.stringify(value, null, 2);
}

async function request(url, options = {}) {
  const response = await fetch(url, options);
  const data = await response.json();
  if (!response.ok) throw new Error(data.error ?? 'Request failed');
  return data;
}

document.querySelector('#seed-channel').addEventListener('click', async () => {
  try {
    const channel = await request('/api/admin/channels', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-id': 'admin-1' },
      body: JSON.stringify({
        name: 'RMTV Main',
        streamUrl: 'https://cdn.example/rmtv/master.m3u8',
        streamType: 'hls',
      }),
    });
    write(channel);
  } catch (error) {
    write({ error: error.message });
  }
});

document.querySelector('#load-channels').addEventListener('click', async () => {
  try {
    const channels = await request('/api/channels', {
      headers: { 'x-user-id': 'user-1' },
    });
    write(channels);
  } catch (error) {
    write({ error: error.message });
  }
});

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/web/service-worker.js').catch(() => {});
}
