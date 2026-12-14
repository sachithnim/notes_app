// On SIGTERM (every deploy): stop new connections, let requests finish, close the DB, exit.

let shuttingDown = false;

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

      const timer = setTimeout(() => {
        logger.warn({ timeoutMs }, 'Requests did not finish in time; closing them');
        code = code || 1;
        server.closeAllConnections();
      }, timeoutMs);
      timer.unref();

      // Idle keep-alive connections would hold close() open, so close those now.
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
