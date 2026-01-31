#!/usr/bin/env node

// Health Check Daemon
// 
// This script runs health checks continuously in the background
// without blocking the main process

// Load environment variables from .env.local
require('dotenv').config({ path: '.env.local' });

const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');

// Configuration
const HONEYBADGER_URL = process.env.HONEYBADGER_URL;
const LOG_FILE = path.join(__dirname, 'health-check.log');
const MAX_LOG_SIZE = 1024 * 1024; // 1MB
const CHECK_INTERVAL = 5 * 60 * 1000; // 5 minutes in milliseconds

/**
 * Log a message with timestamp
 */
function log(message) {
  const timestamp = new Date().toISOString();
  const logMessage = `[${timestamp}] ${message}\n`;
  
  console.log(logMessage.trim());
  
  // Append to log file
  try {
    fs.appendFileSync(LOG_FILE, logMessage);
    
    // Rotate log if it gets too large
    const stats = fs.statSync(LOG_FILE);
    if (stats.size > MAX_LOG_SIZE) {
      const backupLog = LOG_FILE.replace('.log', '.log.backup');
      fs.renameSync(LOG_FILE, backupLog);
      console.log(`[${timestamp}] Log rotated: ${LOG_FILE} -> ${backupLog}`);
    }
  } catch (error) {
    // Log file doesn't exist or other error, ignore
  }
}

/**
 * Ping the Honeybadger URL using curl
 */
function pingHoneybadger() {
  return new Promise((resolve, reject) => {
    const curlCommand = `curl -s -w "HTTP_CODE:%{http_code},TIME:%{time_total}s" -o /dev/null "${HONEYBADGER_URL}"`;
    
    log(`🔍 Pinging Honeybadger: ${HONEYBADGER_URL}`);
    
    exec(curlCommand, { timeout: 30000 }, (error, stdout, stderr) => {
      if (error) {
        log(`❌ Health check failed: ${error.message}`);
        reject(error);
        return;
      }
      
      if (stderr) {
        log(`⚠️ Health check warning: ${stderr}`);
      }
      
      // Parse curl output
      const output = stdout.trim();
      const httpCodeMatch = output.match(/HTTP_CODE:(\d+)/);
      const timeMatch = output.match(/TIME:([\d.]+)/);
      
      const httpCode = httpCodeMatch ? parseInt(httpCodeMatch[1]) : null;
      const responseTime = timeMatch ? parseFloat(timeMatch[1]) : null;
      
      if (httpCode === 200) {
        log(`✅ Health check successful - HTTP ${httpCode} (${responseTime}s)`);
        resolve({ success: true, httpCode, responseTime });
      } else {
        log(`❌ Health check failed - HTTP ${httpCode} (${responseTime}s)`);
        reject(new Error(`HTTP ${httpCode}`));
      }
    });
  });
}

/**
 * Main daemon function
 */
async function runDaemon() {
  log('🚀 Starting health check daemon...');
  
  // Ensure log directory exists
  const logDir = path.dirname(LOG_FILE);
  if (!fs.existsSync(logDir)) {
    fs.mkdirSync(logDir, { recursive: true });
  }
  
  // Run initial health check
  try {
    await pingHoneybadger();
    log('✅ Initial health check completed successfully');
  } catch (error) {
    log(`❌ Initial health check failed: ${error.message}`);
  }
  
  // Set up interval for continuous health checks
  setInterval(async () => {
    try {
      await pingHoneybadger();
    } catch (error) {
      log(`❌ Health check failed: ${error.message}`);
    }
  }, CHECK_INTERVAL);
  
  log(`⏰ Health check daemon running - checking every ${CHECK_INTERVAL / 1000 / 60} minutes`);
  
  // Keep the process alive
  process.on('SIGINT', () => {
    log('🛑 Health check daemon stopped by user');
    process.exit(0);
  });
  
  process.on('SIGTERM', () => {
    log('🛑 Health check daemon stopped by system');
    process.exit(0);
  });
}

// Run if called directly
if (require.main === module) {
  runDaemon();
}

module.exports = { runDaemon, pingHoneybadger, log }; 