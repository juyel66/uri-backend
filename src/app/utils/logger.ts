export const logger = {
  info: (message: string, meta?: unknown): void => {
    if (meta) {
      console.info(message, meta);
      return;
    }

    console.info(message);
  },
  error: (message: string, meta?: unknown): void => {
    if (meta) {
      console.error(message, meta);
      return;
    }

    console.error(message);
  },
};
