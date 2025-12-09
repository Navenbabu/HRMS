// Placeholder adapter for future email / push channels.
// For now, these are safe no-ops that should never throw.

export const notificationChannelAdapter = {
  async sendEmailNotification(_payload) {
    // TODO: Implement email notifications in a future sprint.
    return;
  },

  async sendPushNotification(_payload) {
    // TODO: Implement push notifications in a future sprint.
    return;
  }
};


