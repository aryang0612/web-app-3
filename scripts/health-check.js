#!/usr/bin/env node

// Health Check Script for Honeybadger Monitoring
// 
// This script pings the Honeybadger check-in URL to monitor server health.
// It should be run every 5 minutes via cron job.
// 
// Usage:
// - Direct: node scripts/health-check.js
// - Cron: Run "crontab -e" and add:
//   "*/5 * * * * cd /path/to/meridian && node scripts/health-check.js"

// Load environment variables from .env.local
require('dotenv').config({ path: '.env.local' });

const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');

// Configuration
const HONEYBADGER_URL = process.env.HONEYBADGER_URL;
const LOG_FILE = path.join(__dirname, 'health-check.log');
const MAX_LOG_SIZE = 1024 * 1024; // 1MB

/**
 * Log a message with timestamp
 */
function log(message) {
  const timestamp = new Date().toISOString();
  const logMessage = `[${timestamp}] ${message}\n`;
  
  console.log(logMessage.trim());
  
  // Append to log file
  fs.appendFileSync(LOG_FILE, logMessage);
  
  // Rotate log if it gets too large
  try {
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
 * Main function
 */
async function main() {
  try {
    log('🚀 Starting health check...');
    
    // Ensure log directory exists
    const logDir = path.dirname(LOG_FILE);
    if (!fs.existsSync(logDir)) {
      fs.mkdirSync(logDir, { recursive: true });
    }
    
    // Perform health check
    const result = await pingHoneybadger();
    
    log(`✅ Health check completed successfully`);
    process.exit(0);
    
  } catch (error) {
    log(`❌ Health check failed: ${error.message}`);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  main();
}

module.exports = { pingHoneybadger, log }; 