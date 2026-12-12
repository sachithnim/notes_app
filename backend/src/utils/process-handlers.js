// Wires process signals and crashes to the shutdown routine. Takes the
// process as an argument so tests can pass a stand-in.
function registerProcessHandlers({ proc = process, logger, shutdown }) {
  // SIGTERM: Docker, Render and most hosts on stop or deploy. SIGINT: Ctrl+C.
  for (const signal of ['SIGTERM', 'SIGINT']) {
    proc.once(signal, () => shutdown(signal));
  }

  // After an unexpected error the process may be in a broken state, so log it
  // and stop. The host restarts the API; exit code 1 marks it as a crash.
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
