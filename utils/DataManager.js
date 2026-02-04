import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');

// Veri dizinini oluştur
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

export class DataManager {
  /**
   * Guild yapılandırmasını yükle
   */
  static loadGuildConfig(guildId) {
    const filePath = path.join(DATA_DIR, `config-${guildId}.json`);
    try {
      if (fs.existsSync(filePath)) {
        return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
      }
    } catch (error) {
      console.error(`Config yükleme hatası (${guildId}):`, error);
    }
    return null;
  }

  /**
   * Guild yapılandırmasını kaydet
   */
  static saveGuildConfig(guildId, config) {
    const filePath = path.join(DATA_DIR, `config-${guildId}.json`);
    try {
      fs.writeFileSync(filePath, JSON.stringify(config, null, 2));
      return true;
    } catch (error) {
      console.error(`Config kaydetme hatası (${guildId}):`, error);
      return false;
    }
  }

  /**
   * Tüm siparişleri yükle
   */
  static loadOrders(guildId) {
    const filePath = path.join(DATA_DIR, `orders-${guildId}.json`);
    try {
      if (fs.existsSync(filePath)) {
        return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
      }
    } catch (error) {
      console.error(`Siparişler yükleme hatası (${guildId}):`, error);
    }
    return [];
  }

  /**
   * Siparişleri kaydet
   */
  static saveOrders(guildId, orders) {
    const filePath = path.join(DATA_DIR, `orders-${guildId}.json`);
    try {
      fs.writeFileSync(filePath, JSON.stringify(orders, null, 2));
      return true;
    } catch (error) {
      console.error(`Siparişler kaydetme hatası (${guildId}):`, error);
      return false;
    }
  }

  /**
   * Yeni sipariş oluştur
   */
  static createOrder(guildId, userId, orderData) {
    const orders = this.loadOrders(guildId);
    const newOrder = {
      id: `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      guildId,
      userId,
      username: orderData.username,
      createdAt: new Date().toISOString(),
      status: 'pending',
      orderType: orderData.orderType,
      details: orderData.details,
      paymentMethod: orderData.paymentMethod,
      deliveryTime: orderData.deliveryTime,
      ticketChannelId: null,
      feedback: null,
      messages: {
        creation: orderData.messageId || null,
        approval: null,
      },
    };
    orders.push(newOrder);
    this.saveOrders(guildId, orders);
    return newOrder;
  }

  /**
   * Siparişi güncelle
   */
  static updateOrder(guildId, orderId, updates) {
    const orders = this.loadOrders(guildId);
    const order = orders.find((o) => o.id === orderId);
    if (!order) return null;
    
    // Nested property'leri destekle (messages.approval gibi)
    for (const key in updates) {
      if (key.includes('.')) {
        const parts = key.split('.');
        let obj = order;
        for (let i = 0; i < parts.length - 1; i++) {
          if (!obj[parts[i]]) obj[parts[i]] = {};
          obj = obj[parts[i]];
        }
        obj[parts[parts.length - 1]] = updates[key];
      } else {
        order[key] = updates[key];
      }
    }
    
    this.saveOrders(guildId, orders);
    return order;
  }

  /**
   * Sipariş bul
   */
  static getOrder(guildId, orderId) {
    const orders = this.loadOrders(guildId);
    return orders.find((o) => o.id === orderId);
  }

  /**
   * Kullanıcı siparişlerini getir
   */
  static getUserOrders(guildId, userId) {
    const orders = this.loadOrders(guildId);
    return orders.filter((o) => o.userId === userId);
  }

  /**
   * Geri bildirimleri yükle
   */
  static loadFeedback(guildId) {
    const filePath = path.join(DATA_DIR, `feedback-${guildId}.json`);
    try {
      if (fs.existsSync(filePath)) {
        return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
      }
    } catch (error) {
      console.error(`Geri bildirim yükleme hatası (${guildId}):`, error);
    }
    return [];
  }

  /**
   * Geri bildirim kaydet
   */
  static saveFeedback(guildId, feedback) {
    const filePath = path.join(DATA_DIR, `feedback-${guildId}.json`);
    try {
      fs.writeFileSync(filePath, JSON.stringify(feedback, null, 2));
      return true;
    } catch (error) {
      console.error(`Geri bildirim kaydetme hatası (${guildId}):`, error);
      return false;
    }
  }

  /**
   * Geri bildirim ekle
   */
  static addFeedback(guildId, orderId, userId, rating, comment) {
    const feedbacks = this.loadFeedback(guildId);
    const newFeedback = {
      id: `FB-${Date.now()}`,
      orderId,
      userId,
      rating,
      comment,
      createdAt: new Date().toISOString(),
    };
    feedbacks.push(newFeedback);
    this.saveFeedback(guildId, feedbacks);
    return newFeedback;
  }

  /**
   * Siparişi ID'ye göre bul (tüm guild dosyalarında arar)
   * Döner: { guildId, order } veya null
   */
  static findOrderById(orderId) {
    try {
      const files = fs.readdirSync(DATA_DIR);
      for (const file of files) {
        if (!file.startsWith('orders-') || !file.endsWith('.json')) continue;
        const guildId = file.substring('orders-'.length, file.length - 5);
        const filePath = path.join(DATA_DIR, file);
        try {
          const orders = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
          const order = orders.find((o) => o.id === orderId);
          if (order) return { guildId, order };
        } catch (e) {
          // dosya okunamadı, pas geç
          continue;
        }
      }
    } catch (error) {
      console.error('findOrderById hata:', error);
    }
    return null;
  }

  /**
   * Logları yükle
   */
  static loadLogs(guildId) {
    const filePath = path.join(DATA_DIR, `logs-${guildId}.json`);
    try {
      if (fs.existsSync(filePath)) {
        return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
      }
    } catch (error) {
      console.error(`Loglar yükleme hatası (${guildId}):`, error);
    }
    return [];
  }

  /**
   * Logları kaydet
   */
  static saveLogs(guildId, logs) {
    const filePath = path.join(DATA_DIR, `logs-${guildId}.json`);
    try {
      fs.writeFileSync(filePath, JSON.stringify(logs, null, 2));
      return true;
    } catch (error) {
      console.error(`Loglar kaydetme hatası (${guildId}):`, error);
      return false;
    }
  }

  /**
   * Log ekle
   */
  static addLog(guildId, action, details = {}) {
    const logs = this.loadLogs(guildId);
    const logEntry = {
      id: `LOG-${Date.now()}`,
      action,
      details,
      timestamp: new Date().toISOString(),
    };
    logs.push(logEntry);
    this.saveLogs(guildId, logs);
    return logEntry;
  }
}
