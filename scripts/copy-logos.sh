#!/bin/bash


# Script to copy bank logo files to the correct location
# Run this script from the project root directory

echo "Setting up bank logos for Ledgrly..."

# Create logos directory if it doesn't exist
mkdir -p public/logos

echo "Please copy your logo files to the following locations:"
echo ""
echo "Copy these files to public/logos/:"
echo "  - @504-5040818_td-ameritrade-logo-td-bank-logo-small-hd.png → public/logos/td.png"
echo "  - @BMO-20802943.png → public/logos/bmo.png"
echo "  - @BNS-e404bd8e.png → public/logos/bns.png"
echo "  - @CM-20af2e8c.png → public/logos/cibc.png"
echo "  - @NA.TO-724270dc.png → public/logos/nbc.png"
echo "  - @tangerine-bank.png → public/logos/cwb.png"
echo "  - @unnamed (1).png → public/logos/rbc.png"
echo "  - v-logo.png → public/logos/v-logo.png"
echo ""
echo "You can copy them manually or use these commands:"
echo ""
echo "# Example commands (adjust paths as needed):"
echo "cp '/path/to/@504-5040818_td-ameritrade-logo-td-bank-logo-small-hd.png' public/logos/td.png"
echo "cp '/path/to/@BMO-20802943.png' public/logos/bmo.png"
echo "cp '/path/to/@BNS-e404bd8e.png' public/logos/bns.png"
echo "cp '/path/to/@CM-20af2e8c.png' public/logos/cibc.png"
echo "cp '/path/to/@NA.TO-724270dc.png' public/logos/nbc.png"
echo "cp '/path/to/@tangerine-bank.png' public/logos/cwb.png"
echo "cp '/path/to/@unnamed (1).png' public/logos/rbc.png"
echo "cp '/path/to/v-logo.png' public/logos/v-logo.png"
echo ""
echo "After copying the files, restart your development server:"
echo "npm run dev" 