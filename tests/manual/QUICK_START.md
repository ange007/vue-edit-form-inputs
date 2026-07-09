# Quick Start - Manual Testing

## 🚀 Start Testing in 3 Steps

### 1. Start Storybook
```bash
cd D:\Domains\kontrl\resources\js\src\@base\components\vue-edit-form-inputs
npm run storybook:vue3
```

### 2. Open in Browser
Browser will automatically open to: `http://localhost:6007`

### 3. Navigate to Test
Click: **Manual Tests** → **Form Test** or **Simple Form**

---

## 📋 Quick Test Scenarios

### Scenario 1: Basic Input Test (2 minutes)
1. Open **Simple Form** story
2. Type in "Name" field
3. Change "Age" number
4. Watch JSON data update below

✅ **Expected**: Real-time data updates as you type

### Scenario 2: All Input Types (5 minutes)
1. Open **Form Test** story
2. Test left panel (Flatten mode):
   - Fill text, number, color
   - Toggle checkbox
   - Select from dropdown
   - Fill email, password
   - Pick a date
3. Watch data structure update

✅ **Expected**: All inputs work, data updates correctly

### Scenario 3: Flatten vs Structured (5 minutes)
1. Open **Form Test** story
2. Fill same data in both panels
3. Compare JSON output below each panel

✅ **Expected**: Both modes store data (structure may be similar)

---

## 🐛 If You See Errors

### Error: "Module not found"
```bash
npm install
```

### Error: "Port already in use"
```bash
# Stop existing Storybook, then:
npm run storybook:vue3
```

### Error: Component not rendering
- Check browser console (F12)
- Look for red error messages
- Report to developer with screenshot

---

## ✅ What Should Work

- ✅ Text input
- ✅ Number input (with min/max)
- ✅ Color picker
- ✅ Checkbox
- ✅ Select dropdown
- ✅ Textarea
- ✅ Email input
- ✅ Password input
- ✅ Date picker

## ❓ Questions?

See:
- `README.md` - Full testing guide
- `FIXES_APPLIED.md` - List of fixes
- `SETUP_SUMMARY.md` - Setup details

---

**Total Time**: 10-15 minutes  
**Difficulty**: Easy  
**Status**: ✅ Ready to test
