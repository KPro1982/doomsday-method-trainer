# 🗓️ Doomsday Method Trainer

An interactive web application to learn and master the **Doomsday Rule** - a mental algorithm for calculating the day of the week for any date. Created by John Conway in 1973, this method allows you to determine weekdays mentally in under two seconds with practice!

## 🎯 Features

### 🎮 **Doomsday Game** (NEW!)
Fast-paced arcade game to test your doomsday recognition skills:
- **Two Difficulty Modes:**
  - **Easy Mode:** Only the 12 basic doomsdays (4/4, 6/6, 8/8, 10/10, 12/12, 5/9, 9/5, 7/11, 11/7, 3/14, 1/3, 2/28)
  - **Hard Mode:** All dates on the same weekday (every 7 days from basic doomsdays) - for 2025, every Friday!
- **2025 Specific:** Uses correct dates for 2025 (2/28, not 2/29 since 2025 is not a leap year)
- **Progressive difficulty** - Speed increases with each level
- **Lives system** - 3 hearts, lose one for each mistake or missed date
- **Toggle mode during gameplay** - Switch between Easy/Hard on the fly
- **Quick reference** - Toggle doomsday list while playing
- **Arrow key controls** - ← for NOT doomsday, → for IS doomsday

### 📅 Doomsdays Training
Learn the memorable dates that fall on the same weekday each year:
- **Even months**: 4/4, 6/6, 8/8, 10/10, 12/12 (double dates)
- **Odd months**: 5/9, 9/5, 7/11, 11/7, 3/14 (with mnemonics)
- **Special cases**: Last day of February, January 3/4

Interactive quiz with:
- Multiple question types
- Real-time feedback
- Progress tracking (score, streak)
- Built-in reference guide

### ➗ 7 Math Training
Master modular arithmetic (mod 7) essential for the algorithm:
- Simple mod 7 calculations
- Addition/subtraction with mod 7
- Complex operations (simulating year calculations)
- Day-of-week number mapping

Features:
- Adaptive difficulty (adjusts based on your streak)
- Instant feedback
- Progress statistics
- Comprehensive reference guide

## 🚀 Getting Started

1. **Open the app**: Simply open `index.html` in any modern web browser
2. **Choose a module**: Select "Doomsday Game", "Doomsdays", or "7 Math" training
3. **Start learning**: Answer questions, play the game, and track your progress!

No installation or build process required - it's pure HTML, CSS, and JavaScript!

## 📚 How the Doomsday Rule Works

The algorithm involves three main steps:

1. **Find Century Anchor**: Determine the anchor day for the century
2. **Calculate Year's Doomsday**: Use the century anchor to find the year's doomsday
3. **Use Reference Dates**: Find a nearby doomsday and count days

### Example: What day was July 4, 1776?

1. Century anchor for 1700s = Friday
2. Year 76: (76 ÷ 12 + 76 mod 12 + 19 ÷ 4) mod 7 = (6 + 4 + 1) mod 7 = 4 (Thursday)
3. July 11 is a doomsday (Thursday), so July 4 is 7 days earlier = Thursday!

## 🎨 Design Features

- **Modern, Dark UI**: Beautiful gradient-based design with smooth animations
- **Responsive**: Works on desktop, tablet, and mobile
- **Accessible**: Clear typography and high contrast
- **Intuitive**: Easy navigation and instant feedback

## 📖 Learn More

- [Doomsday Rule - Wikipedia](https://en.wikipedia.org/wiki/Doomsday_rule)
- Original algorithm by John Horton Conway (1973)
- Inspired by Lewis Carroll's perpetual calendar algorithm

## 🛠️ Technical Details

### Built With
- Pure HTML5, CSS3, and JavaScript (ES6+)
- No frameworks or dependencies
- Works offline once loaded

### Git Workflow
This project uses a **development branch workflow**:

1. **Development Branch**: All new changes should be made on the `development` branch
2. **Master Branch**: Production-ready code only
3. **Merge Process**: When ready to release, use the merge script to:
   - Merge development into master
   - Automatically increment version by 0.1
   - Update the release date

**To merge and bump version:**
```powershell
# Make sure you're on development branch with all changes committed
git checkout development

# Run the merge script
.\merge-to-master.ps1

# Push the changes
git push origin master

# Switch back to development for next iteration
git checkout development
```

### File Structure
```
├── index.html          # Main landing page (compact design)
├── game.html           # Doomsday arcade game
├── game.js             # Game logic with falling dates
├── game.css            # Game-specific styles
├── doomsdays.html      # Doomsdays training module
├── doomsdays.js        # Doomsdays quiz logic
├── 7math.html          # 7 Math training module
├── 7math.js            # 7 Math logic with adaptive difficulty
├── styles.css          # Shared styles (compact layout)
└── README.md           # This file
```

## 🎯 Learning Tips

1. **Start with Doomsdays**: Master the reference dates first
2. **Practice 7 Math**: Build confidence with modular arithmetic
3. **Use Mnemonics**: "9-to-5 at 7-Eleven" for odd months
4. **Daily Practice**: Spend 5-10 minutes daily for best results
5. **Real-world Practice**: Try calculating dates you encounter

## 🏆 Goals

- **Beginner**: Correctly identify all doomsday dates
- **Intermediate**: Calculate any date within 30 seconds
- **Advanced**: Calculate any date within 10 seconds
- **Expert**: Calculate any date within 2 seconds (like Conway!)

## 📝 Credits

- **Algorithm**: John Horton Conway
- **App Development**: Daniel Cravens
- **Inspiration**: [Doomsday Rule Wikipedia Article](https://en.wikipedia.org/wiki/Doomsday_rule)

## 📄 License

This project is open source and available for educational purposes.

---

**Happy Learning! 🎉**

Practice daily and you'll be calculating dates mentally in no time!

