
import app from './app.js';
import { pool } from './db/pool.js';

const PORT = process.env.PORT || 3001;

// Validate required production environment variables
if (process.env.NODE_ENV === 'production') {
  const missing = ['DATABASE_URL', 'JWT_SECRET'].filter(
    (name) => !process.env[name]
  );

  if (missing.length > 0) {
    console.error(
      `Missing environment variables: ${missing.join(', ')}`
    );
    process.exit(1);
  }
}

// Start server
const server = app.listen(PORT, () => {
  console.log(`API running on port ${PORT}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down');

  server.close(async () => {
    try {
      await pool.end();
      console.log('Database connections closed');
      process.exit(0);
    } catch (error) {
      console.error('Error closing database connections:', error);
      process.exit(1);
    }
  });
});
