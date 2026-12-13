// Run the Next.js CLI with third-party telemetry switched off, on every platform.
process.env.NEXT_TELEMETRY_DISABLED = '1';
process.env.COPILOTKIT_TELEMETRY_DISABLED = 'true';
process.env.DO_NOT_TRACK = '1';
await import('next/dist/bin/next');
