const PORT = /^[1-9][0-9]{0,4}$/;

export interface ListenAddress {
  host: '127.0.0.1';
  port: number;
}

/** Reads the loopback listen address from `PORT`, which defaults to 3000. */
export function listenAddress(env: NodeJS.ProcessEnv): ListenAddress {
  const value = env.PORT;
  if (value === undefined) {
    return { host: '127.0.0.1', port: 3000 };
  }
  const port = Number(value);
  if (!PORT.test(value) || port > 65535) {
    const shown = JSON.stringify(value.slice(0, 16));
    throw new Error(`PORT must be a whole number from 1 to 65535, not ${shown}.`);
  }
  return { host: '127.0.0.1', port };
}
