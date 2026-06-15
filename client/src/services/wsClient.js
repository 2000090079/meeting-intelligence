class WSClient {
  constructor() {
    this.ws = null;
    this.listeners = new Map();
    this.reconnectTimer = null;
    this.shouldReconnect = false;
  }

  connect(token) {
    this.shouldReconnect = true;
    const apiUrl = import.meta.env.VITE_API_URL;
    let wsBase;
    if (apiUrl) {
      wsBase = apiUrl.replace('https://', 'wss://').replace('http://', 'ws://');
    } else {
      const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
      wsBase = `${protocol}://${window.location.host}`;
    }
    this.ws = new WebSocket(`${wsBase}/ws?token=${token}`);

    this.ws.onopen = () => {
      this.emit('open');
      clearTimeout(this.reconnectTimer);
    };

    this.ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        this.emit(data.type, data);
        this.emit('*', data);
      } catch {}
    };

    this.ws.onclose = () => {
      this.emit('close');
      if (this.shouldReconnect) {
        this.reconnectTimer = setTimeout(() => this.connect(token), 3000);
      }
    };

    this.ws.onerror = (err) => this.emit('error', err);
  }

  send(data) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data));
    }
  }

  on(event, callback) {
    if (!this.listeners.has(event)) this.listeners.set(event, new Set());
    this.listeners.get(event).add(callback);
    return () => this.listeners.get(event)?.delete(callback);
  }

  emit(event, data) {
    this.listeners.get(event)?.forEach((cb) => cb(data));
  }

  disconnect() {
    this.shouldReconnect = false;
    clearTimeout(this.reconnectTimer);
    this.ws?.close();
    this.ws = null;
  }
}

export const wsClient = new WSClient();
