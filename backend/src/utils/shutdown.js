// Graceful shutdown: on SIGTERM (sent by Docker, Render and others on every
// deploy) stop taking new connections, let requests in progress finish,
// close the database, then exit. Without it, a deploy cuts off whatever a
// user was saving at that moment.

let shuttingDown = false;

// /health uses this to report 503, so a load balancer stops sending traffic.
const isShuttingDown = () => shuttingDown;

// Only for tests, which start and stop many servers in one process.
const resetShutdownState = () => {
  shuttingDown = false;
};

function createShutdown({ server, logger, timeoutMs, closeDatabase, exit = process.exit }) {
  let pending = null;

  return function shutdown(reason, exitCode = 0) {
    // A second signal (or a crash during shutdown) joins the first one.
    if (pending) return pending;
    shuttingDown = true;
    logger.info({ reason, timeoutMs }, 'Shutting down');

    pending = (async () => {
      let code = exitCode;

      // If requests are still running when time is up, cut them off.
      const timer = setTimeout(() => {
        logger.warn({ timeoutMs }, 'Requests did not finish in time; closing them');
        code = code || 1;
        server.closeAllConnections();
      }, timeoutMs);
      timer.unref();

      // close() stops new connections and calls back once the open ones end.
      // Idle keep-alive connections would hold it open, so close those now;
      // busy ones close after their response is sent.
      await new Promise((resolve) => {
        server.close(() => resolve());
        server.closeIdleConnections();
      });
      clearTimeout(timer);

      try {
        await closeDatabase();
      } catch (err) {
        logger.error({ err }, 'Could not close the database connection');
        code = code || 1;
      }

      logger.info({ exitCode: code }, 'Shutdown complete');
      logger.flush?.();
      exit(code);
    })();

    return pending;
  };
}

module.exports = { createShutdown, isShuttingDown, resetShutdownState };
