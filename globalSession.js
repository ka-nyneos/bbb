const sessions = [];

const globalSession = {
  addSession(sessionData) {
    sessions.unshift(sessionData); // latest session at index 0
    return sessions[0];
  },
  getCurrentSession(userId) {
    return sessions[0] || null; // only one user per instance
  },
  getUserSessions(userId) {
    return sessions;
  },
  clearSession() {
    sessions.length = 0;
  },
};

module.exports = globalSession;
