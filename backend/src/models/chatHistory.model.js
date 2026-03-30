export class ChatHistory {
  constructor() {
    this.items = [];
  }

  add(entry) {
    this.items.push({ ...entry, createdAt: new Date().toISOString() });
  }

  list() {
    return this.items;
  }
}
