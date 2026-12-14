// Takes the process as an argument so tests can pass a stand-in.
function registerProcessHandlers({ proc = process, logger, shutdown }) {
  // SIGTERM: hosts on stop or deploy. SIGINT: Ctrl+C.
  for (const signal of ['SIGTERM', 'SIGINT']) {
    proc.once(signal, () => shutdown(signal));
  }

  // After an unexpected error the process may be broken: log, stop, and let the host restart it.
  proc.on('unhandledRejection', (reason) => {
    logger.fatal({ err: reason }, 'Unhandled promise rejection');
    shutdown('unhandledRejection', 1);
  });
  proc.on('uncaughtException', (err) => {
    logger.fatal({ err }, 'Uncaught exception');
    shutdown('uncaughtException', 1);
  });
}

module.exports = { registerProcessHandlers };
