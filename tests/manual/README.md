# Manual Tests

This directory contains manual testing pages for the vue-edit-form-inputs component.

## 📁 Files

### Form.vue
Comprehensive test form that demonstrates all input types and features:
- **Flatten mode** vs **Structured mode**
- All input types (text, number, select, checkbox, etc.)
- Structure components (tabs, sections, lists, repeater)
- Real-time data visualization

### Form.stories.js
Storybook story for the manual test form.

### index.html
Standalone HTML page (requires dev server setup).

## 🚀 Running Manual Tests

### Option 1: Using Storybook (Recommended)

#### Vue 3
```bash
npm run storybook:vue3
```
Then navigate to: **Manual Tests → Form Test**

#### Vue 2
```bash
npm run storybook:vue2
```
Then navigate to: **Manual Tests → Form Test**

### Option 2: Standalone Dev Server

```bash
# From component root
npm run serve
```

Then open the test page in your browser.

## 🧪 What to Test

### Data Modes

#### Flatten Mode (Left Panel)
- Data is stored in a flat structure
- All keys are at the root level
- Example:
  ```json
  {
    "text": "value",
    "number": 42,
    "checkbox": true
  }
  ```

#### Structured Mode (Right Panel)
- Data is stored in a nested structure
- Keys are grouped by tabs/sections
- Example:
  ```json
  {
    "main": {
      "text": "value",
      "number": 42
    }
  }
  ```

### Input Types to Test

#### Basic Inputs
- ✅ Text input
- ✅ Number input (with min/max validation)
- ✅ Color picker
- ✅ Checkbox
- ✅ Select (single)

#### Advanced Inputs
- ✅ Textarea
- ✅ Email
- ✅ Password
- ✅ Date picker

## 📝 Test Checklist

### Basic Functionality
- [ ] All input types render correctly
- [ ] Data updates in real-time
- [ ] Both flatten and structured modes work

### Data Binding
- [ ] v-model works correctly
- [ ] Data structure is correct for flatten mode
- [ ] Data structure is correct for structured mode
- [ ] Updates trigger events correctly

### Validation
- [ ] Required fields show validation
- [ ] Number min/max works
- [ ] Email validation works

### UI/UX
- [ ] Bootstrap styling applied correctly
- [ ] Responsive layout works
- [ ] Form is user-friendly
- [ ] No console errors

## 🐛 Reporting Issues

If you find any issues during manual testing:

1. Note the input type and configuration
2. Describe the expected vs actual behavior
3. Include the data structure (flatten vs structured)
4. Check browser console for errors
5. Take screenshots if visual issue

## 💡 Tips

- **Open Browser Console**: Press F12 to see data update logs
- **Clear Data**: Refresh page to reset form
- **Test Both Modes**: Always test both flatten and structured modes
- **Try Edge Cases**: Empty values, max lengths, special characters
- **Mobile Testing**: Resize browser window to test responsiveness

## 📚 Related Documentation

- [Complete Documentation](../../docs/DOCS.md)
- [Testing Guide](../../docs/DOCS.md#testing-guide)
- [Component API](../../README.md)

---

**Last Updated**: 2026-02-03  
**Purpose**: Manual visual and functional testing
