export class ValidationManager {
  /**
   * Sipariş türünü valide et
   */
  static validateOrderType(type) {
    const validTypes = [
      'Discord Botu',
      'Web Sitesi',
      'Otomasyon',
      'Bot Komutu',
      'Diğer',
    ];
    return validTypes.includes(type);
  }

  /**
   * Proje detaylarını valide et
   */
  static validateOrderDetails(details) {
    return (
      details &&
      typeof details === 'string' &&
      details.length >= 20 &&
      details.length <= 4000
    );
  }

  /**
   * Ödeme yöntemini valide et
   */
  static validatePaymentMethod(method) {
    return method && typeof method === 'string' && method.length > 0;
  }

  /**
   * Teslim süresini valide et
   */
  static validateDeliveryTime(time) {
    return time && typeof time === 'string' && time.length > 0;
  }

  /**
   * Puanı valide et
   */
  static validateRating(rating) {
    return rating >= 1 && rating <= 5;
  }

  /**
   * Kanal ID'sini valide et
   */
  static validateChannelId(id) {
    return /^\d{17,19}$/.test(id);
  }

  /**
   * Rol ID'sini valide et
   */
  static validateRoleId(id) {
    return /^\d{17,19}$/.test(id);
  }

  /**
   * Guild ID'sini valide et
   */
  static validateGuildId(id) {
    return /^\d{17,19}$/.test(id);
  }

  /**
   * Kullanıcı ID'sini valide et
   */
  static validateUserId(id) {
    return /^\d{17,19}$/.test(id);
  }

  /**
   * Tüm gerekli alanları kontrol et
   */
  static validateOrderSetup(config) {
    return (
      config &&
      this.validateChannelId(config.orderChannelId) &&
      this.validateChannelId(config.approvalChannelId) &&
      (this.validateRoleId(config.orderResponsibleId) ||
        this.validateUserId(config.orderResponsibleId))
    );
  }
}
