# Client Selector Debug Guide 🔍

## Issue Description
The client selector dropdown is not working when users log into localhost.

## Debug Steps

### 1. **Test the Debug Page**
Navigate to: **http://localhost:3013/test-client-selector**

This page will show:
- Current client state (ID, name, selected status)
- Client selector component with visual debugging
- Debug information and console logs

### 2. **Check Browser Console**
Open Developer Tools (F12) and look for these debug logs:

```
🔍 ClientSelector: Current state: { clientId, clientName, isClientSelected, isOpen }
🔍 ClientSelector: handleToggle called, current isOpen: false
🔍 ClientSelector: handleClientSelect called with: { clientId, clientName }
🔍 ClientContext: setClient called with: { id, name }
🔍 ClientContext: client state updated, new clientId: id
```

### 3. **Visual Debug Indicators**

#### Client Selector Button:
- **Blue border**: No client selected
- **Purple border**: Client is selected
- **Clickable**: Should respond to clicks

#### Dropdown Menu:
- **Red border**: When dropdown is open (high z-index)
- **Visible**: Should appear below the button
- **Clickable options**: Should respond to clicks

### 4. **Common Issues & Solutions**

#### Issue 1: Dropdown not opening
**Symptoms**: Clicking the button does nothing
**Debug**: Check console for `handleToggle` logs
**Solution**: Check z-index conflicts or event propagation

#### Issue 2: Dropdown not visible
**Symptoms**: Dropdown opens but can't see it
**Debug**: Look for red border around dropdown
**Solution**: Check positioning or z-index issues

#### Issue 3: Client selection not working
**Symptoms**: Can click options but state doesn't update
**Debug**: Check console for `handleClientSelect` and `setClient` logs
**Solution**: Check ClientContext provider setup

#### Issue 4: State not persisting
**Symptoms**: Client selection resets on page refresh
**Debug**: Check localStorage in DevTools
**Solution**: Check localStorage implementation

### 5. **Technical Implementation**

#### ClientSelector Component:
```tsx
// Debug logging added
console.log('🔍 ClientSelector: Current state:', { clientId, clientName, isClientSelected, isOpen });

// Visual debugging
border-2 border-blue-500 // No client selected
border-2 border-purple-500 // Client selected
border-2 border-red-500 // Dropdown open
```

#### ClientContext:
```tsx
// Debug logging added
console.log('🔍 ClientContext: setClient called with:', { id, name });
console.log('🔍 ClientContext: client state updated, new clientId:', id);
```

### 6. **Testing Checklist**

- [ ] **Page loads**: Test page loads without errors
- [ ] **Button visible**: Client selector button is visible with colored border
- [ ] **Button clickable**: Clicking the button shows debug logs
- [ ] **Dropdown opens**: Dropdown appears with red border
- [ ] **Options clickable**: Can click on client options
- [ ] **State updates**: Client state changes when option selected
- [ ] **Persistence**: Selection persists after page refresh
- [ ] **Console logs**: All debug logs appear in console

### 7. **Expected Behavior**

1. **Initial State**: Button shows "Select Client" with blue border
2. **Click Button**: Dropdown opens with red border, console shows toggle log
3. **Select Client**: Click option, dropdown closes, state updates, console shows selection logs
4. **Updated State**: Button shows "Client: [Name]" with purple border
5. **Persistence**: Selection remains after page refresh

### 8. **Troubleshooting Commands**

```bash
# Check if server is running
curl -s -o /dev/null -w "%{http_code}" http://localhost:3013

# Check build status
npm run build

# Restart server if needed
pkill -f "next dev"
npm run dev -- -p 3013
```

### 9. **Next Steps**

After debugging:
1. **Remove debug code**: Clean up console logs and visual indicators
2. **Fix identified issues**: Address any problems found during debugging
3. **Test in main app**: Verify client selector works in the main application
4. **Document solution**: Update this guide with the final solution

## Current Status
- ✅ Debug page created at `/test-client-selector`
- ✅ Visual debugging indicators added
- ✅ Console logging implemented
- ✅ Server running on port 3013
- 🔄 Ready for user testing and debugging 