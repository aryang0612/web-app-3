# 🏦 Bank Logos Setup Guide

## Overview
This guide explains how to set up high-quality bank logos for the Meridian dashboard. The application includes a `BankLogoGrid` component that displays logos for major Canadian banks in a clean, professional grid layout.

## 📁 File Structure
```
public/logos/
├── rbc.png      # Royal Bank of Canada
├── td.png       # TD Canada Trust
├── bmo.png      # Bank of Montreal
├── cibc.png     # Canadian Imperial Bank of Commerce
├── bns.png      # Scotiabank (Bank of Nova Scotia)
├── nbc.png      # National Bank of Canada
├── cwb.png      # Canadian Western Bank
└── v-logo.png   # V Placeholder Bank Icon
```

## 🎯 Logo Requirements

### Technical Specifications
- **Format**: PNG with transparency
- **Size**: 80x80 pixels minimum (160x160 recommended)
- **Background**: Transparent preferred
- **Quality**: High resolution, crisp edges
- **File Size**: Under 100KB per logo

### Design Guidelines
- **Consistency**: All logos should have similar visual weight
- **Contrast**: High contrast for visibility on light/dark backgrounds
- **Branding**: Use official bank logos when possible
- **Fallbacks**: Component includes colored fallbacks if images fail to load

## 🔧 Implementation

### Component Usage
```jsx
import BankLogoGrid from '../components/BankLogoGrid';

// Basic usage
<BankLogoGrid />

// With custom options
<BankLogoGrid 
  showLabels={true} 
  className="custom-styling" 
/>
```

### Current Implementation
The `BankLogoGrid` component is integrated into the `FileUpload` component and displays:
- 8 bank logos in a responsive grid
- Labels with bank names and descriptions
- Hover effects and animations
- Fallback colored backgrounds if images fail to load

## 📋 Logo Sources

### Required Logos
1. **RBC** - Royal Bank of Canada
   - Official logo: Blue and white design
   - Source: RBC official branding

2. **TD** - TD Canada Trust
   - Official logo: White "TD" on green background
   - Source: TD Bank official branding

3. **BMO** - Bank of Montreal
   - Official logo: Blue design
   - Source: BMO official branding

4. **CIBC** - Canadian Imperial Bank of Commerce
   - Official logo: Red and white design
   - Source: CIBC official branding

5. **Scotiabank** - Bank of Nova Scotia
   - Official logo: Red design with stylized elements
   - Source: Scotiabank official branding

6. **National Bank** - National Bank of Canada
   - Official logo: Professional banking design
   - Source: National Bank official branding

7. **CWB** - Canadian Western Bank
   - Official logo: Professional banking design
   - Source: CWB official branding

8. **V** - Placeholder Bank Icon
   - Design: White "V" shape on red background
   - Purpose: Generic placeholder for other banks

## 🚀 Setup Instructions

### Step 1: Prepare Logo Files
1. Obtain official logos from each bank's branding resources
2. Resize to 80x80 pixels minimum
3. Ensure transparent backgrounds
4. Optimize file sizes

### Step 2: Add to Project
1. Place logo files in `public/logos/` directory
2. Ensure filenames match exactly:
   - `rbc.png`
   - `td.png`
   - `bmo.png`
   - `cibc.png`
   - `bns.png`
   - `nbc.png`
   - `cwb.png`
   - `v-logo.png`

### Step 3: Test Implementation
1. Start the development server: `npm run dev`
2. Navigate to the file upload page
3. Verify logos display correctly
4. Test fallback behavior by temporarily removing logo files

## 🎨 Styling Details

### Grid Layout
- **Responsive**: 2 columns on mobile, 3 on tablet, 4 on desktop
- **Spacing**: Consistent 1rem gaps between logos
- **Padding**: 1rem padding around the grid

### Logo Containers
- **Size**: 80x80 pixels (w-20 h-20)
- **Background**: White in light mode, gray-800 in dark mode
- **Border**: Subtle gray border with hover effects
- **Shadow**: Light shadow with hover enhancement

### Fallback Styling
Each bank has a unique fallback color:
- RBC: Blue-600
- TD: Green-600
- BMO: Blue-700
- CIBC: Red-600
- Scotiabank: Red-700
- National Bank: Blue-800
- CWB: Indigo-600
- V: Red-500

## 🔍 Troubleshooting

### Common Issues
1. **Logos not displaying**: Check file paths and ensure PNG format
2. **Poor quality**: Use higher resolution source images
3. **Inconsistent sizing**: Ensure all logos are the same dimensions
4. **Fallback showing**: Verify image files exist and are accessible

### Debug Steps
1. Check browser console for image loading errors
2. Verify file permissions and paths
3. Test with different browsers
4. Check network tab for failed requests

## 📱 Responsive Behavior

### Breakpoints
- **Mobile**: 2 columns (grid-cols-2)
- **Tablet**: 3 columns (sm:grid-cols-3)
- **Desktop**: 4 columns (md:grid-cols-4)

### Mobile Optimization
- Logos scale appropriately on small screens
- Labels remain readable
- Touch-friendly hover states

## 🎯 Future Enhancements

### Potential Improvements
1. **Lazy Loading**: Implement lazy loading for better performance
2. **WebP Support**: Add WebP format for smaller file sizes
3. **Animation**: Add subtle loading animations
4. **Accessibility**: Improve screen reader support
5. **Customization**: Allow users to add their own bank logos

### Additional Banks
To add more banks:
1. Add logo file to `public/logos/`
2. Update `bankLogos` array in `BankLogoGrid.tsx`
3. Add appropriate fallback color
4. Test display and responsiveness

## 📄 Legal Considerations

### Logo Usage
- Ensure proper licensing for bank logo usage
- Follow each bank's branding guidelines
- Consider fair use and trademark implications
- Maintain brand integrity and accuracy

### Recommendations
- Use official logos when possible
- Respect brand guidelines and colors
- Ensure logos are current and accurate
- Consider adding disclaimers if needed

## ✅ Checklist

- [ ] All 8 logo files added to `public/logos/`
- [ ] Logos meet size and quality requirements
- [ ] Filenames match component expectations
- [ ] Fallback colors display correctly
- [ ] Responsive grid works on all screen sizes
- [ ] Hover effects and animations function
- [ ] Dark mode compatibility verified
- [ ] Accessibility features tested
- [ ] Performance optimized
- [ ] Legal compliance confirmed

## 🎉 Success Criteria

The bank logo grid is successfully implemented when:
- All logos display clearly and consistently
- Grid layout is responsive and professional
- Fallback system works reliably
- User experience is smooth and intuitive
- Brand representation is accurate and respectful 