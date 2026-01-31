#!/bin/bash

# Email Authentication Setup Script for Meridian
# This script helps you configure email confirmation and password reset

echo "🚀 Setting up Email Authentication for Meridian"
echo "=================================================="

# Check if .env.local exists
if [ ! -f ".env.local" ]; then
    echo "❌ .env.local file not found!"
    echo "Please create .env.local with your Supabase credentials first."
    exit 1
fi

# Extract Supabase URL from .env.local
SUPABASE_URL=$(grep "NEXT_PUBLIC_SUPABASE_URL" .env.local | cut -d'=' -f2)

if [ -z "$SUPABASE_URL" ]; then
    echo "❌ NEXT_PUBLIC_SUPABASE_URL not found in .env.local"
    exit 1
fi

# Extract project ID from URL
PROJECT_ID=$(echo $SUPABASE_URL | sed 's/https:\/\/\([^.]*\).*/\1/')

echo "✅ Found Supabase project: $PROJECT_ID"
echo ""

echo "📧 Next Steps to Configure Email Authentication:"
echo "================================================"
echo ""

echo "1. Go to your Supabase Dashboard:"
echo "   🔗 https://supabase.com/dashboard/project/$PROJECT_ID"
echo ""

echo "2. Configure Email Settings:"
echo "   📍 Navigate to: Authentication → Settings → Auth"
echo "   🌐 Set Site URL: http://localhost:3011"
echo "   🔗 Add Redirect URLs:"
echo "      - http://localhost:3011"
echo "      - http://localhost:3011/auth/callback"
echo ""

echo "3. Set up Email Templates:"
echo "   📍 Navigate to: Authentication → Email Templates"
echo "   📄 Configure templates for:"
echo "      - Confirm Signup"
echo "      - Reset Password" 
echo "      - Magic Link"
echo ""
echo "   📋 Use the templates from: docs/development/EMAIL_SETUP_GUIDE.md"
echo ""

echo "4. Test Email Functionality:"
echo "   🧪 Sign up with a new email"
echo "   📬 Check for confirmation email"
echo "   🔒 Test password reset"
echo "   ✨ Test magic link login"
echo ""

echo "📖 For detailed setup instructions with email templates:"
echo "   📄 Read: docs/development/EMAIL_SETUP_GUIDE.md"
echo ""

echo "🎯 Quick Test:"
echo "   1. Start the dev server: npm run dev"
echo "   2. Visit: http://localhost:3011"
echo "   3. Try signing up with your email"
echo "   4. Check your email for confirmation"
echo ""

echo "✅ Setup script completed!"
echo "Follow the steps above to enable email authentication." 