(function () {
  'use strict';

  const API_URL = window.FAVORAD_CHATBOT_URL || 'https://your-server.com';

  // --- Styles ---
  const styles = document.createElement('style');
  styles.textContent = `
    #fav-chat-toggle {
      position: fixed;
      bottom: 24px;
      right: 24px;
      width: 60px;
      height: 60px;
      border-radius: 50%;
      background: #2563eb;
      color: #fff;
      border: none;
      cursor: pointer;
      box-shadow: 0 4px 16px rgba(37,99,235,0.4);
      z-index: 99999;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform 0.2s, background 0.2s;
    }
    #fav-chat-toggle:hover { transform: scale(1.08); background: #1d4ed8; }
    #fav-chat-toggle svg { width: 28px; height: 28px; }

    #fav-chat-window {
      position: fixed;
      bottom: 96px;
      right: 24px;
      width: 380px;
      max-width: calc(100vw - 32px);
      height: 520px;
      max-height: calc(100vh - 120px);
      background: #fff;
      border-radius: 16px;
      box-shadow: 0 8px 32px rgba(0,0,0,0.18);
      z-index: 99998;
      display: none;
      flex-direction: column;
      overflow: hidden;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }
    #fav-chat-window.open { display: flex; }

    #fav-chat-header {
      background: #2563eb;
      color: #fff;
      padding: 16px 20px;
      font-size: 16px;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    #fav-chat-header span { flex: 1; }
    #fav-chat-close {
      background: none;
      border: none;
      color: #fff;
      cursor: pointer;
      font-size: 20px;
      line-height: 1;
      padding: 0 4px;
      opacity: 0.8;
    }
    #fav-chat-close:hover { opacity: 1; }

    #fav-chat-messages {
      flex: 1;
      overflow-y: auto;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .fav-msg {
      max-width: 85%;
      padding: 10px 14px;
      border-radius: 12px;
      font-size: 14px;
      line-height: 1.5;
      word-wrap: break-word;
    }
    .fav-msg.bot {
      align-self: flex-start;
      background: #f1f5f9;
      color: #1e293b;
      border-bottom-left-radius: 4px;
    }
    .fav-msg.user {
      align-self: flex-end;
      background: #2563eb;
      color: #fff;
      border-bottom-right-radius: 4px;
    }
    .fav-msg.typing {
      align-self: flex-start;
      background: #f1f5f9;
      color: #94a3b8;
      font-style: italic;
    }

    #fav-chat-form {
      display: flex;
      padding: 12px;
      gap: 8px;
      border-top: 1px solid #e2e8f0;
      background: #fff;
    }
    #fav-chat-input {
      flex: 1;
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      padding: 10px 12px;
      font-size: 14px;
      outline: none;
      font-family: inherit;
      resize: none;
    }
    #fav-chat-input:focus { border-color: #2563eb; box-shadow: 0 0 0 2px rgba(37,99,235,0.15); }
    #fav-chat-send {
      background: #2563eb;
      color: #fff;
      border: none;
      border-radius: 8px;
      padding: 10px 16px;
      cursor: pointer;
      font-size: 14px;
      font-weight: 600;
      white-space: nowrap;
    }
    #fav-chat-send:hover { background: #1d4ed8; }
    #fav-chat-send:disabled { opacity: 0.5; cursor: not-allowed; }

    @media (max-width: 480px) {
      #fav-chat-window {
        bottom: 0; right: 0;
        width: 100vw; height: 100vh;
        max-width: 100vw; max-height: 100vh;
        border-radius: 0;
      }
      #fav-chat-toggle { bottom: 16px; right: 16px; }
    }
  `;
  document.head.appendChild(styles);

  // --- Chat bubble toggle ---
  const toggle = document.createElement('button');
  toggle.id = 'fav-chat-toggle';
  toggle.setAttribute('aria-label', 'Open chat');
  toggle.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`;
  document.body.appendChild(toggle);

  // --- Chat window ---
  const win = document.createElement('div');
  win.id = 'fav-chat-window';
  win.innerHTML = `
    <div id="fav-chat-header">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg>
      <span>FavorAd Assistant</span>
      <button id="fav-chat-close" aria-label="Close chat">&times;</button>
    </div>
    <div id="fav-chat-messages"></div>
    <form id="fav-chat-form" autocomplete="off">
      <input id="fav-chat-input" type="text" placeholder="Type a message..." maxlength="2000" required />
      <button id="fav-chat-send" type="submit">Send</button>
    </form>
  `;
  document.body.appendChild(win);

  // --- Refs ---
  const messagesEl = document.getElementById('fav-chat-messages');
  const form = document.getElementById('fav-chat-form');
  const input = document.getElementById('fav-chat-input');
  const sendBtn = document.getElementById('fav-chat-send');
  const closeBtn = document.getElementById('fav-chat-close');

  let history = [];
  let isOpen = false;

  // --- Functions ---
  function addMessage(text, role) {
    const div = document.createElement('div');
    div.className = `fav-msg ${role}`;
    div.textContent = text;
    messagesEl.appendChild(div);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return div;
  }

  function openChat() {
    isOpen = true;
    win.classList.add('open');
    toggle.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;
    if (history.length === 0) {
      addMessage("Hi! 👋 I'm the FavorAd assistant. How can I help you today?", 'bot');
    }
    input.focus();
  }

  function closeChat() {
    isOpen = false;
    win.classList.remove('open');
    toggle.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`;
  }

  toggle.addEventListener('click', () => isOpen ? closeChat() : openChat());
  closeBtn.addEventListener('click', closeChat);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;

    input.value = '';
    addMessage(text, 'user');
    history.push({ role: 'user', content: text });

    sendBtn.disabled = true;
    const typing = addMessage('Thinking...', 'typing');

    try {
      const res = await fetch(`${API_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history })
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Server error');
      }

      const data = await res.json();
      typing.remove();
      addMessage(data.reply, 'bot');
      history.push({ role: 'assistant', content: data.reply });
    } catch (err) {
      typing.remove();
      addMessage(err.message || 'Something went wrong. Please try again.', 'bot');
    } finally {
      sendBtn.disabled = false;
      input.focus();
    }
  });
})();
