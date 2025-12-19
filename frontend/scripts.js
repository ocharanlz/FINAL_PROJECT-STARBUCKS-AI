const SERVER_URL = 'http://localhost:3000';
let currentModel = 'Starbucks_Assistant:latest';
let chatHistory = [];
let isWaitingForReply = false;
let currentChatKey = null;
let abortController = null;

const chatContainer = document.getElementById('messages-container');
const textInput = document.getElementById('message-input');
const sendButton = document.getElementById('send-btn');
const cancelButton = document.getElementById('cancel-btn');
const statusDot = document.getElementById('status-dot');
const statusText = document.getElementById('status-text');
const modelDropdown = document.getElementById('model-select');
const historySelect = document.getElementById('history-select');
const newChatBtn = document.getElementById('new-chat-btn');
const deleteChatBtn = document.getElementById('delete-chat-btn');

document.addEventListener('DOMContentLoaded', async () => {
    await checkServerStatus();
    await loadModels();
    loadHistoryDropdown();
    textInput.focus();
});

async function checkServerStatus() {
    try {
        const res = await fetch(SERVER_URL);
        if (!res.ok) throw new Error('Server down');
        statusDot.className = 'status-dot connected';
        statusText.textContent = 'Connected';
    } catch {
        statusDot.className = 'status-dot error';
        statusText.textContent = 'Not connected';
    }
}

async function loadModels() {
    try {
        const res = await fetch(`${SERVER_URL}/api/models`);
        const data = await res.json();
        const models = data.models || [];
        modelDropdown.innerHTML = '';
        models.forEach(model => {
            const option = document.createElement('option');
            option.value = model.name || model.model || model;
            option.textContent = model.name || model.model || model;
            modelDropdown.appendChild(option);
        });
        if (modelDropdown.options.length > 0) currentModel = modelDropdown.value;
    } catch {
        modelDropdown.innerHTML = '<option value="llama2">llama3.2</option>';
        currentModel = 'llama2';
    }
    modelDropdown.onchange = () => currentModel = modelDropdown.value;
}

function loadHistoryDropdown() {
    historySelect.innerHTML = '<option value="">Select Chat History</option>';
    const chats = [];
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key?.startsWith('chat_')) {
            try {
                const data = JSON.parse(localStorage.getItem(key));
                chats.push({ key, data });
            } catch { }
        }
    }
    chats.sort((a, b) => new Date(b.data.timestamp) - new Date(a.data.timestamp));
    chats.forEach(c => {
        const option = document.createElement('option');
        option.value = c.key;
        option.textContent = c.data.name || `Chat: ${c.key.replace('chat_', '')}`;
        historySelect.appendChild(option);
    });
    updateChatButtons();
}

function autosaveChat() {
    if (!chatHistory.length) return;
    const key = currentChatKey || `chat_${Date.now()}`;
    const chatData = {
        name: currentChatKey ? JSON.parse(localStorage.getItem(currentChatKey)).name : `Chat ${new Date().toLocaleString()}`,
        timestamp: new Date().toISOString(),
        messages: chatHistory
    };
    localStorage.setItem(key, JSON.stringify(chatData));
    currentChatKey = key;
    loadHistoryDropdown();
    historySelect.value = key;
}

function loadChatHistory(key) {
    if (!key) {
        currentChatKey = null;
        chatHistory = [];
        chatContainer.innerHTML = '<div id="welcome-message" style="text-align:center;color:#00ff7faa;padding:20px;">Welcome! Start chatting with Starbucks Assistant ☕</div>';
        updateChatButtons();
        return;
    }

    if (chatHistory.length > 0) autosaveChat();

    const saved = localStorage.getItem(key);
    if (!saved) return;
    const chatData = JSON.parse(saved);
    chatHistory = chatData.messages || [];
    currentChatKey = key;

    chatContainer.innerHTML = '';
    chatHistory.forEach(m => addMessageToChat(m.role, m.content));
    updateChatButtons();
}

function deleteChat() {
    if (!currentChatKey) return;
    const chatData = JSON.parse(localStorage.getItem(currentChatKey));
    if (!confirm(`Delete chat "${chatData.name}"?`)) return;
    localStorage.removeItem(currentChatKey);
    currentChatKey = null;
    startNewChat(false);
    loadHistoryDropdown();
}

function updateChatButtons() {
    const hasSelected = !!currentChatKey;
    deleteChatBtn.disabled = !hasSelected;
}

function handleKeyDown(e) { 
    if (e.key === 'Enter' && !e.shiftKey) { 
        e.preventDefault(); 
        sendMessage(); 
    } 
}

function autoResize(t) { 
    t.style.height = 'auto'; 
    t.style.height = t.scrollHeight + 'px'; 
}

function startNewChat(confirmSave = true) {
    if (chatHistory.length > 0 && confirmSave) autosaveChat();
    chatHistory = []; 
    currentChatKey = null;
    chatContainer.innerHTML = '<div id="welcome-message" style="text-align:center;color:#00ff7faa;padding:20px;">Welcome! Start chatting with Starbucks Assistant ☕</div>';
    textInput.value = ''; 
    textInput.style.height = 'auto'; 
    historySelect.value = ''; 
    updateChatButtons(); 
    textInput.focus();
}

function escapeHtml(text) { 
    const div = document.createElement('div'); 
    div.textContent = text; 
    return div.innerHTML; 
}

function addMessageToChat(role, text) {
    const bubble = document.createElement('div');
    bubble.className = 'message ' + role;

    const cursorHtml = role === 'assistant' ? '<span class="streaming-cursor">|</span>' : '';

    bubble.innerHTML = `
        <div class="message-avatar">${role === 'user' ? 'You' : '☕'}</div>
        <div class="message-content">
            <div class="message-role">${role === 'user' ? 'Customer' : 'Starbucks'}</div>
            <div class="message-text">${escapeHtml(text)}${cursorHtml}</div>
        </div>
    `;
    chatContainer.appendChild(bubble);
    chatContainer.scrollTop = chatContainer.scrollHeight;
    return bubble.querySelector('.message-text');
}

function cancelRequest() {
    if (abortController) { 
        abortController.abort(); 
        abortController = null; 
        isWaitingForReply = false; 
        sendButton.style.display = 'block'; 
        cancelButton.style.display = 'none'; 
        sendButton.disabled = false; 
        textInput.focus(); 
    }
}

async function sendMessage() {
    const userText = textInput.value.trim();
    if (!userText || isWaitingForReply) return;
    document.getElementById('welcome-message')?.remove();
    chatHistory.push({ role: 'user', content: userText });
    addMessageToChat('user', userText);
    textInput.value = '';

    const assistantBubble = addMessageToChat('assistant', 'TYPING...');
    const cursor = assistantBubble.querySelector('.streaming-cursor');

    let blinkInterval;
    if (cursor) {
        let cursorVisible = true;
        blinkInterval = setInterval(() => {
            cursor.style.visibility = cursorVisible ? 'visible' : 'hidden';
            cursorVisible = !cursorVisible;
        }, 500);
    }

    isWaitingForReply = true;
    sendButton.disabled = true; 
    sendButton.style.display = 'none'; 
    cancelButton.style.display = 'block';
    abortController = new AbortController();

    try {
        const response = await fetch(`${SERVER_URL}/api/chat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ model: currentModel, messages: chatHistory }),
            signal: abortController.signal
        });
        if (!response.ok) throw new Error(`Server error: ${response.status}`);

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let assistantText = '', buffer = '';

        while (true) {
            const { done, value } = await reader.read();
            if (done || abortController.signal.aborted) break;
            buffer += decoder.decode(value, { stream: true });
            let lines = buffer.split('\n'); 
            buffer = lines.pop() || '';
            for (const line of lines) {
                if (!line.trim() || !line.startsWith('data:')) continue;
                try {
                    const jsonStr = line.replace(/^data:\s*/, '').trim();
                    if (!jsonStr) continue;
                    const json = JSON.parse(jsonStr);
                    const part = json.message?.content || '';
                    if (part && !abortController.signal.aborted) {
                        for (let i = 0; i < part.length; i++) {
                            if (abortController.signal.aborted) break;
                            assistantText += part[i];
                            assistantBubble.innerHTML = escapeHtml(assistantText) + (cursor ? '<span class="streaming-cursor">|</span>' : '');
                            chatContainer.scrollTop = chatContainer.scrollHeight;
                            await new Promise(r => setTimeout(r, Math.random() * 90 + 30));
                        }
                    }
                } catch (e) { console.error('Parse error', e, line); }
            }
        }

        if (buffer.trim() && !abortController.signal.aborted) { 
            assistantText += buffer; 
            assistantBubble.innerHTML = escapeHtml(assistantText); 
        }
        if (!abortController.signal.aborted) chatHistory.push({ role: 'assistant', content: assistantText });
        else if (abortController.signal.aborted && assistantText) chatHistory.pop();

        autosaveChat();
    } catch (err) {
        if (err.name === 'AbortError') assistantBubble.innerHTML = '<div style="color:#ffaa00;">Response cancelled</div>';
        else assistantBubble.innerHTML = '<div style="color:#ff4444;">Error: Could not get response</div>';
    }

    if (blinkInterval) clearInterval(blinkInterval);
    isWaitingForReply = false; 
    sendButton.disabled = false; 
    sendButton.style.display = 'block'; 
    cancelButton.style.display = 'none'; 
    abortController = null; 
    textInput.focus();
}

// Event listeners
newChatBtn.addEventListener('click', () => startNewChat(true));
deleteChatBtn.addEventListener('click', deleteChat);
historySelect.addEventListener('change', () => loadChatHistory(historySelect.value));
