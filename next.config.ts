import type { NextConfig } from "next";

// Suppress Node.js deprecation warnings for development
if (process.env.NODE_ENV === 'development') {
  // Filter out the url.parse() deprecation warning (DEP0169)
  const originalConsoleWarn = console.warn;
  console.warn = function(...args: any[]) {
    const message = args[0];
    if (typeof message === 'string' && (message.includes('DEP0169') || message.includes('@import'))) {
      return; // Suppress this specific warning
    }
    return originalConsoleWarn.apply(console, args);
  };
}

const nextConfig: NextConfig = {
  /* config options here */
  typescript: {
    // Warning: This allows production builds to successfully complete even if
    // your project has TypeScript errors.
    ignoreBuildErrors: false,
  },
  eslint: {
    // Warning: This allows production builds to successfully complete even if
    // your project has ESLint errors.
    ignoreDuringBuilds: true,
  },
  // output: 'standalone', // Commented out for development - causes static asset issues
  // Skip static generation for error pages to avoid context issues
  generateBuildId: async () => {
            return 'accrued-2.0-build'
  },
  // Configure server external packages
  serverExternalPackages: ['@supabase/supabase-js'],
  
  // Configure images for local and external sources
  images: {
    unoptimized: true, // Allow unoptimized images for development
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
  
  experimental: {
    // Optimize CSS handling
    optimizeCss: true,
  },

  // Webpack configuration for better stability
  webpack: (config, { dev, isServer }) => {
    // Development-specific optimizations
    if (dev && !isServer) {
      // Ensure HMR works properly
      config.optimization.runtimeChunk = 'single';
      
      // Use Next.js recommended devtool for development
      // This avoids the performance warnings
      
      // Ensure WebSocket connections work
      config.infrastructureLogging = {
        level: 'error',
      };
    }

    // Optimize for better chunk loading
    config.optimization.splitChunks = {
      ...config.optimization.splitChunks,
      cacheGroups: {
        default: {
          minChunks: 2,
          priority: -20,
          reuseExistingChunk: true
        },
        vendor: {
          test: /[\\/]node_modules[\\/]/,
          name: 'vendors',
          priority: -10,
          chunks: 'all'
        }
      }
    };
    
    return config;
  }
};

export default nextConfig;
