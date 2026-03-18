let isLoading = false;

async function sendMessage() {
  if (isLoading) return;

  const input   = document.getElementById('user-input');
  const chatBox = document.getElementById('chat-box');
  const btn     = document.querySelector('.input-row button');
  const message = input.value.trim();
  if (!message) return;

  // Show user bubble with animation
  addMessage(message, 'user');
  input.value = '';

  // Show typing animation
  isLoading = true;
  btn.classList.add('loading');
  btn.innerHTML = '⏳';

  const typingEl = document.createElement('div');
  typingEl.className = 'typing-bubble';
  typingEl.id = 'typing';
  typingEl.innerHTML = `
    <div class="typing-dot"></div>
    <div class="typing-dot"></div>
    <div class="typing-dot"></div>
  `;
  chatBox.appendChild(typingEl);
  chatBox.scrollTop = chatBox.scrollHeight;

  try {
    const res  = await fetch('/api/chat', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ message })
    });
    const data = await res.json();

    // Remove typing bubble
    const typing = document.getElementById('typing');
    if (typing) typing.remove();

    // Add bot reply with animation
    addMessage(data.reply, 'bot');

  } catch (err) {
    const typing = document.getElementById('typing');
    if (typing) typing.remove();
    addMessage('Sorry, something went wrong. Please try again!', 'bot');
  }

  // Reset button
  isLoading = false;
  btn.classList.remove('loading');
  btn.innerHTML = '<span>Send</span>';
}

function addMessage(text, who) {
  const chatBox = document.getElementById('chat-box');
  const div = document.createElement('div');
  div.className = `msg ${who}`;

  // Convert URLs to clickable links
  const linkedText = text
    .replace(/\n/g, '<br>')
    .replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" class="chat-link">$1</a>');

  div.innerHTML = linkedText;
  chatBox.appendChild(div);
  chatBox.scrollTop = chatBox.scrollHeight;
}

function askQ(q) {
  if (isLoading) return;
  document.getElementById('user-input').value = q;
  sendMessage();
}

// Press Enter to send
document.getElementById('user-input').addEventListener('keydown', function(e) {
  if (e.key === 'Enter' && !isLoading) sendMessage();
});