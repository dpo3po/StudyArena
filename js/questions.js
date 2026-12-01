/* Original Accuplacer-style items for StudyArena. Not official test questions. */
(function (root) {
  "use strict";
  const SA = (root.StudyArena = root.StudyArena || {});

  const arithmetic = [
    { prompt: "What is 3/4 + 1/6?", choices: ["11/12", "4/10", "5/12", "1"], answer: 0, hint: "The least common denominator of 4 and 6 is 12.", explain: "3/4 = 9/12 and 1/6 = 2/12. Adding gives 11/12." },
    { prompt: "What is 2.5 × 0.4?", choices: ["0.1", "1", "10", "0.01"], answer: 1, hint: "2.5 times 4 tenths is the same as 25 tenths times 4 tenths.", explain: "2.5 × 0.4 = 1.0." },
    { prompt: "What is 15% of 80?", choices: ["8", "12", "15", "18"], answer: 1, hint: "10% of 80 is 8, and 5% is half of that.", explain: "0.15 × 80 = 12." },
    { prompt: "What is 7/8 − 1/2?", choices: ["6/6", "3/8", "6/8", "1/8"], answer: 1, hint: "Write 1/2 as eighths before you subtract.", explain: "1/2 = 4/8, and 7/8 − 4/8 = 3/8." },
    { prompt: "What is 4.8 ÷ 0.6?", choices: ["0.8", "2.88", "8", "80"], answer: 2, hint: "Multiply the dividend and the divisor by 10 to clear the decimal.", explain: "4.8 ÷ 0.6 = 48 ÷ 6 = 8." },
    { prompt: "A map uses the ratio 3 cm : 5 km. How many kilometers do 18 cm stand for?", choices: ["15", "20", "30", "54"], answer: 2, hint: "18 is 3 × 6, so scale the kilometers by the same factor.", explain: "3/5 = 18/x, so x = 18 × 5 / 3 = 30." },
    { prompt: "What is 6 + 4 × 3?", choices: ["30", "18", "13", "22"], answer: 1, hint: "Multiplication happens before addition.", explain: "4 × 3 = 12, then 6 + 12 = 18." },
    { prompt: "What is 5/6 of 42?", choices: ["30", "35", "36", "40"], answer: 1, hint: "Find 1/6 of 42 first, then multiply by 5.", explain: "42 ÷ 6 = 7, and 7 × 5 = 35." },
    { prompt: "Which fraction equals 0.75?", choices: ["7/5", "3/4", "5/7", "2/3"], answer: 1, hint: "0.75 means 75 hundredths. Reduce 75/100.", explain: "0.75 = 75/100 = 3/4." },
    { prompt: "Which fraction is 40% in lowest terms?", choices: ["4/5", "2/5", "1/4", "4/10"], answer: 1, hint: "Percent means out of 100. Then reduce.", explain: "40% = 40/100 = 2/5." },
    { prompt: "Which statement is true?", choices: ["5/8 < 0.6", "5/8 = 0.6", "5/8 > 0.6", "5/8 = 0.58"], answer: 2, hint: "Convert 5/8 to a decimal.", explain: "5 ÷ 8 = 0.625, which is greater than 0.6." },
    { prompt: "What is 3 1/2 + 2 2/3?", choices: ["5 3/5", "6 1/6", "5 5/6", "6 5/6"], answer: 1, hint: "Turn the mixed numbers into improper fractions with denominator 6.", explain: "7/2 + 8/3 = 21/6 + 16/6 = 37/6 = 6 1/6." },
    { prompt: "What is 12.60 − 7.85?", choices: ["4.75", "5.25", "4.85", "5.75"], answer: 0, hint: "Line up the decimal points. 60 hundredths minus 85 hundredths needs a regroup.", explain: "12.60 − 7.85 = 4.75." },
    { prompt: "A $40 jacket is discounted 25%. What is the sale price?", choices: ["$10", "$15", "$30", "$35"], answer: 2, hint: "A 25% discount leaves 75% of the price.", explain: "0.25 × 40 = 10 off, so the price is 40 − 10 = 30." },
    { prompt: "What is 8/12 in lowest terms?", choices: ["4/6", "2/3", "3/4", "1/2"], answer: 1, hint: "Divide the numerator and the denominator by their greatest common factor.", explain: "The GCF of 8 and 12 is 4, so 8/12 = 2/3." },
    { prompt: "What is 0.2 × 0.2?", choices: ["0.4", "0.04", "4", "0.02"], answer: 1, hint: "The product of two tenths is hundredths.", explain: "0.2 × 0.2 = 0.04." },
    { prompt: "What is 9 ÷ 1/3?", choices: ["3", "9/3", "27", "1/27"], answer: 2, hint: "Dividing by a fraction means multiplying by its reciprocal.", explain: "9 × 3/1 = 27." },
    { prompt: "Which number is largest?", choices: ["2/3", "3/5", "0.62", "7/10"], answer: 3, hint: "Write every value as a decimal to the hundredths.", explain: "2/3 ≈ 0.67, 3/5 = 0.60, 0.62 = 0.62, and 7/10 = 0.70. The largest is 0.70." },
    { prompt: "15 is what percent of 60?", choices: ["15%", "25%", "40%", "45%"], answer: 1, hint: "Compare 15 to 60, then rewrite the ratio as a percent.", explain: "15/60 = 1/4 = 25%." },
    { prompt: "What is 2/5 + 1/4?", choices: ["3/9", "3/20", "13/20", "11/20"], answer: 2, hint: "A common denominator is 20.", explain: "8/20 + 5/20 = 13/20." },
    { prompt: "What is 6.4 + 0.07 + 1.3?", choices: ["7.47", "7.77", "8.11", "6.47"], answer: 1, hint: "Align the ones, tenths, and hundredths.", explain: "6.40 + 0.07 + 1.30 = 7.77." },
    { prompt: "A recipe calls for 3/4 cup of rice. Tripled, how much rice is that?", choices: ["1 1/2 cups", "2 cups", "2 1/4 cups", "9/8 cups"], answer: 2, hint: "Multiply the fraction by 3.", explain: "3 × 3/4 = 9/4 = 2 1/4 cups." },
    { prompt: "18 is 30% of what number?", choices: ["48", "54", "60", "6"], answer: 2, hint: "30% of the unknown equals 18, so divide 18 by 0.30.", explain: "18 ÷ 0.30 = 60." },
    { prompt: "What is 5 − 2 3/4?", choices: ["2 1/4", "3 1/4", "2 3/4", "3 3/4"], answer: 0, hint: "Rewrite 5 as 4 and 4/4, then subtract.", explain: "5 − 2 3/4 = 4 4/4 − 2 3/4 = 2 1/4." },
    { prompt: "What is 0.045 × 100?", choices: ["0.45", "4.5", "45", "0.0045"], answer: 1, hint: "Multiplying by 100 moves the decimal point two places right.", explain: "0.045 × 100 = 4.5." },
    { prompt: "What is 7/10 − 0.25?", choices: ["0.45", "0.95", "0.25", "0.55"], answer: 0, hint: "Write 7/10 as a decimal first.", explain: "0.70 − 0.25 = 0.45." },
    { prompt: "Which value is NOT equivalent to 4/5?", choices: ["0.8", "16/20", "80%", "0.45"], answer: 3, hint: "Check each choice against 0.8.", explain: "4/5 = 0.8 = 16/20 = 80%. The value 0.45 is not equivalent." },
    { prompt: "What is 14 × 1/7?", choices: ["14/7", "2", "7", "98"], answer: 1, hint: "Multiplying by 1/7 is the same as dividing by 7.", explain: "14 × 1/7 = 14/7 = 2." },
    { prompt: "What is 3.6 ÷ 0.12?", choices: ["3", "30", "0.3", "300"], answer: 1, hint: "Multiply the dividend and the divisor by 100.", explain: "360 ÷ 12 = 30." },
    { prompt: "What is 5/9 of 81?", choices: ["36", "40", "45", "50"], answer: 2, hint: "Divide 81 by 9, then multiply by 5.", explain: "81 ÷ 9 = 9, and 9 × 5 = 45." },
    { prompt: "A price of $50 increases by 20%. What is the new price?", choices: ["$60", "$70", "$52", "$10"], answer: 0, hint: "Add 20% of 50 to 50.", explain: "0.20 × 50 = 10, and 50 + 10 = 60." },
    { prompt: "What is 11/12 − 1/3?", choices: ["10/9", "7/12", "8/12", "4/12"], answer: 1, hint: "Rewrite 1/3 as twelfths.", explain: "1/3 = 4/12, and 11/12 − 4/12 = 7/12." },
    { prompt: "Which value is smallest?", choices: ["0.4", "3/8", "0.35", "2/5"], answer: 2, hint: "Convert the fractions to decimals.", explain: "0.4 = 0.40, 3/8 = 0.375, 0.35 = 0.35, and 2/5 = 0.40. The smallest is 0.35." },
    { prompt: "A student answered 27 of 36 questions correctly. What percent is that?", choices: ["67%", "72%", "75%", "80%"], answer: 2, hint: "Reduce 27/36, then write the fraction as a percent.", explain: "27/36 = 3/4 = 75%." },
    { prompt: "What is 4.05 − 0.8?", choices: ["3.25", "3.97", "4.25", "3.15"], answer: 0, hint: "Write 0.8 as 0.80 before subtracting.", explain: "4.05 − 0.80 = 3.25." },
    { prompt: "Three friends split a $27.60 bill evenly. How much does each person pay?", choices: ["$8.20", "$9.20", "$9.60", "$13.80"], answer: 1, hint: "Divide dollars and cents by 3.", explain: "27.60 ÷ 3 = 9.20.", area: "Decimals" },
    { prompt: "What is 1,847 + 956?", choices: ["2,703", "2,803", "2,893", "1,803"], answer: 1, hint: "Add the hundreds first, then check the tens.", explain: "1,847 + 956 = 2,803.", area: "Whole numbers" },
    { prompt: "What is 5,000 − 2,648?", choices: ["2,352", "2,452", "3,352", "2,462"], answer: 0, hint: "Subtract from 5,000 by regrouping across the zeros.", explain: "5,000 − 2,648 = 2,352.", area: "Whole numbers" },
    { prompt: "What is 36 × 24?", choices: ["764", "864", "960", "1,044"], answer: 1, hint: "36 × 20 = 720, and 36 × 4 = 144.", explain: "720 + 144 = 864.", area: "Whole numbers" },
    { prompt: "What is 756 ÷ 12?", choices: ["62", "63", "64", "72"], answer: 1, hint: "12 × 60 = 720. See what is left.", explain: "756 − 720 = 36, and 36 ÷ 12 = 3, so the quotient is 63.", area: "Whole numbers" },
    { prompt: "What is 8 + 6 × 5 − 4?", choices: ["34", "66", "54", "42"], answer: 0, hint: "Multiply before you add or subtract.", explain: "6 × 5 = 30, then 8 + 30 − 4 = 34.", area: "Whole numbers" },
    { prompt: "Which is the closest estimate of 487 × 19?", choices: ["5,000", "8,000", "9,800", "12,000"], answer: 2, hint: "Round 487 to the nearest ten and 19 to the nearest ten.", explain: "490 × 20 = 9,800.", area: "Whole numbers" },
    { prompt: "What is 4,652 rounded to the nearest hundred?", choices: ["4,600", "4,650", "4,700", "5,000"], answer: 2, hint: "Look at the tens digit. 5 or more rounds the hundreds up.", explain: "The tens digit is 5, so 4,652 rounds to 4,700.", area: "Whole numbers" },
    { prompt: "What is the remainder when 842 is divided by 9?", choices: ["2", "4", "5", "8"], answer: 2, hint: "Find the largest multiple of 9 that does not pass 842.", explain: "9 × 93 = 837, and 842 − 837 = 5.", area: "Whole numbers" },
    { prompt: "A shop packs bolts in boxes of 24. How many bolts are in 15 boxes?", choices: ["240", "336", "360", "384"], answer: 2, hint: "15 × 20 = 300, and 15 × 4 = 60.", explain: "15 × 24 = 360.", area: "Whole numbers" },
    { prompt: "Nora works 3 shifts of 8 hours at $16 an hour. How much does she earn?", choices: ["$128", "$256", "$384", "$416"], answer: 2, hint: "Find the hours first, then multiply by the hourly rate.", explain: "3 × 8 = 24 hours, and 24 × 16 = 384.", area: "Whole numbers" },
    { prompt: "What is 5/6 − 1/4?", choices: ["4/2", "1/2", "7/12", "4/12"], answer: 2, hint: "A common denominator is 12.", explain: "10/12 − 3/12 = 7/12.", area: "Fractions" },
    { prompt: "What is 2 1/3 + 1 3/4?", choices: ["3 1/2", "3 4/7", "4 1/12", "4 1/2"], answer: 2, hint: "Change both mixed numbers to twelfths.", explain: "7/3 + 7/4 = 28/12 + 21/12 = 49/12 = 4 1/12.", area: "Fractions" },
    { prompt: "What is 3/5 × 2/3?", choices: ["6/8", "5/8", "2/5", "1/5"], answer: 2, hint: "Multiply numerators and denominators, then simplify.", explain: "3/5 × 2/3 = 6/15 = 2/5.", area: "Fractions" },
    { prompt: "What is 7/8 ÷ 1/2?", choices: ["7/16", "7/4", "8/14", "1/2"], answer: 1, hint: "Dividing by 1/2 is multiplying by 2.", explain: "7/8 × 2/1 = 14/8 = 7/4.", area: "Fractions" },
    { prompt: "A pipe is 4 1/2 feet long. A plumber cuts off 3/4 foot. How much pipe is left?", choices: ["3 1/4 feet", "3 3/4 feet", "4 feet", "5 1/4 feet"], answer: 1, hint: "Write 4 1/2 as fourths.", explain: "9/2 − 3/4 = 18/4 − 3/4 = 15/4 = 3 3/4 feet.", area: "Fractions" },
    { prompt: "What is 5 1/2 − 2 5/6?", choices: ["2 1/3", "2 2/3", "3 1/3", "3 2/3"], answer: 1, hint: "Use sixths as the common denominator.", explain: "11/2 − 17/6 = 33/6 − 17/6 = 16/6 = 2 2/3.", area: "Fractions" },
    { prompt: "Which value is closest to 11/12 + 5/6?", choices: ["1", "1 1/4", "1 3/4", "2 1/2"], answer: 2, hint: "Each fraction is a little less than 1.", explain: "11/12 + 10/12 = 21/12 = 1 3/4 exactly.", area: "Fractions" },
    { prompt: "What is 6.40 + 0.85 + 2.07?", choices: ["8.32", "9.22", "9.32", "9.42"], answer: 2, hint: "Line up the decimal points before adding.", explain: "6.40 + 0.85 = 7.25, and 7.25 + 2.07 = 9.32.", area: "Decimals" },
    { prompt: "What is 10 − 3.275?", choices: ["6.725", "6.825", "7.275", "13.275"], answer: 0, hint: "Write 10 as 10.000 so the thousandths line up.", explain: "10.000 − 3.275 = 6.725.", area: "Decimals" },
    { prompt: "What is 4.6 × 0.25?", choices: ["1.15", "1.5", "11.5", "0.115"], answer: 0, hint: "0.25 is one fourth.", explain: "4.6 ÷ 4 = 1.15.", area: "Decimals" },
    { prompt: "What is 7.2 ÷ 0.08?", choices: ["9", "90", "0.9", "900"], answer: 1, hint: "Multiply both numbers by 100.", explain: "720 ÷ 8 = 90.", area: "Decimals" },
    { prompt: "What is 6.478 rounded to the nearest tenth?", choices: ["6.4", "6.47", "6.5", "6.48"], answer: 2, hint: "The tenths digit is 4. Check the hundredths digit.", explain: "The hundredths digit is 7, so 6.478 rounds to 6.5.", area: "Decimals" },
    { prompt: "A 2.45-meter board is cut into pieces that are 0.35 meter each. How many pieces are there?", choices: ["5", "6", "7", "8"], answer: 2, hint: "Divide the total length by the length of one piece.", explain: "2.45 ÷ 0.35 = 7.", area: "Decimals" },
    { prompt: "What is 15% of 240?", choices: ["24", "30", "36", "48"], answer: 2, hint: "10% of 240 is 24, and 5% is half of that.", explain: "24 + 12 = 36.", area: "Percent" },
    { prompt: "A price of $80 increases by 15%. What is the new price?", choices: ["$92", "$95", "$12", "$68"], answer: 0, hint: "Find 15% of 80 and add it to 80.", explain: "0.15 × 80 = 12, and 80 + 12 = 92.", area: "Percent" },
    { prompt: "A $60 fee is reduced by 25%. What is the new fee?", choices: ["$15", "$35", "$45", "$48"], answer: 2, hint: "A 25% decrease leaves 75% of the fee.", explain: "0.75 × 60 = 45.", area: "Percent" },
    { prompt: "40% of what number is 18?", choices: ["7.2", "45", "58", "72"], answer: 1, hint: "Divide 18 by 0.40.", explain: "18 ÷ 0.40 = 45.", area: "Percent" },
    { prompt: "A $85 wrench is discounted 20%. What is the sale price?", choices: ["$65", "$68", "$17", "$102"], answer: 1, hint: "The buyer pays 80% of the original price.", explain: "0.80 × 85 = 68.", area: "Percent" },
    { prompt: "In a class of 40 students, 35% earned a certificate. How many students is that?", choices: ["12", "14", "16", "35"], answer: 1, hint: "Find 35% of 40.", explain: "0.35 × 40 = 14.", area: "Percent" },
    { prompt: "Which value is greatest?", choices: ["5/8", "0.60", "3/5", "62%"], answer: 0, hint: "Write each value as a decimal.", explain: "5/8 = 0.625, 0.60 = 0.60, 3/5 = 0.60, and 62% = 0.62. The greatest is 0.625.", area: "Comparisons" },
    { prompt: "Which list is ordered from least to greatest?", choices: ["0.40, 3/8, 41%", "3/8, 0.40, 41%", "41%, 0.40, 3/8", "3/8, 41%, 0.40"], answer: 1, hint: "Convert 3/8 and 41% to decimals.", explain: "3/8 = 0.375, 0.40 = 0.400, and 41% = 0.410.", area: "Comparisons" },
    { prompt: "Which value is NOT equivalent to 3/5?", choices: ["0.6", "60%", "6/10", "0.35"], answer: 3, hint: "3/5 is sixty hundredths.", explain: "3/5 = 0.6 = 60% = 6/10. The value 0.35 is not equivalent.", area: "Comparisons" },
    { prompt: "Which inequality is true?", choices: ["2/3 < 5/8", "2/3 > 5/8", "2/3 = 5/8", "5/8 > 0.70"], answer: 1, hint: "Compare 2/3 and 5/8 as decimals.", explain: "2/3 ≈ 0.667 and 5/8 = 0.625, so 2/3 > 5/8. Also 5/8 = 0.625, which is not greater than 0.70.", area: "Comparisons" },
    { prompt: "Which statement is true?", choices: ["0.08 > 8%", "0.08 = 8%", "0.08 = 80%", "8% = 0.8"], answer: 1, hint: "Percent means hundredths.", explain: "8% = 8/100 = 0.08.", area: "Comparisons" },
    { prompt: "Which comparison is correct?", choices: ["7/4 > 1.8", "7/4 = 1.8", "7/4 < 1.8", "1.8 = 9/4"], answer: 2, hint: "Write 7/4 as a decimal or a mixed number.", explain: "7/4 = 1.75, and 1.75 < 1.8. Also 9/4 = 2.25, not 1.8.", area: "Comparisons" },
  ];

  const reading = [
    {
      passage: "The vacant lot behind the clinic had been a shortcut and a dumping spot. Neighbors spent one Saturday clearing bottles and laying raised beds. By July the beds were growing tomatoes that the clinic gave away in the lobby. The lot still floods after a hard rain, but people now cross it to pick basil, not to toss trash.",
      prompt: "The main idea of the passage is that",
      choices: ["tomatoes grow best beside a clinic.", "a neglected lot became a shared garden.", "flooding has ended in the neighborhood.", "the clinic no longer needs donations."],
      answer: 1,
      hint: "Which idea do the clearing, the beds, and the giveaway all support?",
      explain: "Every sentence shows the lot changing from a dump into a garden the neighbors use and share. Flooding is mentioned only as a remaining problem.",
    },
    {
      passage: "At low tide the rocks hold small pools. Anemones close when a shadow passes, then open again. Children are told to look and not to pocket the shells. A sign says the pools empty into the bay twice a day, which is why a crab left in a bucket will not find its way back.",
      prompt: "The sign best supports which inference?",
      choices: ["Crabs prefer buckets to tide pools.", "The pools are not separate from the bay.", "Anemones only open at high tide.", "Shells in the pools have no owners."],
      answer: 1,
      hint: "Focus on what the sign says the pools do twice a day.",
      explain: "If the pools empty into the bay, they connect to it. That is why a removed crab cannot return on its own.",
    },
    {
      passage: "The city could not stop the river from rising, so crews worked to mitigate the damage. They stacked sandbags at doorways, moved files off the floor, and opened the school gym for anyone who needed a dry cot.",
      prompt: "In the passage, “mitigate” most nearly means",
      choices: ["measure exactly", "make less severe", "ignore on purpose", "celebrate in public"],
      answer: 1,
      hint: "Look at the actions that follow the word: sandbags, moving files, offering cots.",
      explain: "Those actions do not stop the flood, but they reduce the harm. That is what mitigate means here.",
    },
    {
      passage: "To the editor: The 6:40 bus stopped running in March, and the night shift at the hospital did not. I now walk twenty minutes along an unlit road or pay for a ride I cannot afford every week. Restore the route, or at least add a late van from the hospital door to the station.",
      prompt: "The author’s main purpose is to",
      choices: ["describe how buses are maintained.", "persuade the city to bring back late service.", "compare walking with driving.", "thank the hospital for night shifts."],
      answer: 1,
      hint: "Notice the request in the final sentence.",
      explain: "The details about cost and the dark road support a direct request: restore the route or add a van.",
    },
    {
      passage: "Students who annotated by hand remembered more of a chapter a day later than students who only highlighted, according to a small campus study. The author of the study guide cites that result, then tells readers to write a question in the margin of every page.",
      prompt: "The author mentions the campus study in order to",
      choices: ["admit that highlighting is faster.", "support the advice to write margin questions.", "argue that all studies are too small.", "compare two textbooks."],
      answer: 1,
      hint: "What does the author tell the reader to do right after citing the study?",
      explain: "The study is evidence for the next instruction: write a question in the margin rather than only highlight.",
    },
    {
      passage: "The reading room is open from noon to eight on weekdays. Saturday hours are shorter, ten to two, and the room is closed Sunday. Laptops are welcome if they stay muted. Printing costs ten cents a page, cash only, at the desk by the door.",
      prompt: "Which detail is stated in the passage?",
      choices: ["The room opens at eight on weekdays.", "Printing can be paid by card.", "Saturday hours are ten to two.", "Laptops are not allowed."],
      answer: 2,
      hint: "Match each choice against one sentence. Watch for reversals.",
      explain: "The passage says Saturday hours are ten to two. The other choices contradict the text.",
    },
    {
      passage: "The new mural on Hale Street is loud in the best way. Oranges argue with blues, and a paper boat the size of a door seems ready to leave the brick. It will not please anyone hoping for a quiet beige wall. It will please anyone who walks home tired and wants the block to wake them up.",
      prompt: "The tone of the passage is best described as",
      choices: ["bored and dismissive", "enthusiastic and playful", "fearful and warning", "formal and neutral"],
      answer: 1,
      hint: "Words like “loud in the best way” and “wake them up” show the author’s attitude.",
      explain: "The writer enjoys the bright, surprising mural and says so with energy. That tone is enthusiastic and playful.",
    },
    {
      passage: "First, rinse the beans. Next, cover them with cold water and leave them overnight. In the morning, drain that water, add fresh water, and simmer until they are tender. Salt too early and the skins can toughen, so wait until the end.",
      prompt: "How is the passage organized?",
      choices: ["As a list of causes and effects", "As a debate between two cooks", "As a sequence of steps", "As a comparison of two recipes"],
      answer: 2,
      hint: "Signal words such as first, next, and in the morning show the pattern.",
      explain: "The paragraph gives the bean method in time order, from rinsing to salting. That is a sequence of steps.",
    },
    {
      passage: "Maya kept the rejected application on her desk for a week. She was not collecting a souvenir. She copied every comment into a notebook, rewrote the opening paragraph, and sent the packet to a second program before the first college had even mailed a formal letter.",
      prompt: "Which inference is best supported?",
      choices: ["Maya planned to ignore the comments.", "Maya treated the rejection as a draft, not an ending.", "The second program had already accepted her.", "She preferred the first college’s campus."],
      answer: 1,
      hint: "What does she do with the comments and the opening paragraph?",
      explain: "Copying comments and rewriting the opening show she used the rejection to revise and try again.",
    },
    {
      passage: "The handbook uses the word “promptly” for lab cleanup. In practice that means glass goes to the gray bin, wipes go to the red bin, and stools are pushed in before anyone leaves the bench. A sink full of beakers at the bell is not prompt.",
      prompt: "The passage defines “promptly” by",
      choices: ["quoting a dictionary", "giving the concrete actions it requires", "listing penalties for lateness", "comparing two handbooks"],
      answer: 1,
      hint: "The second sentence tells what the word means in that lab.",
      explain: "Instead of a dictionary, the passage shows prompt cleanup as specific actions with the bins and the stools.",
    },
    {
      passage: "Some readers want a mystery to end with every clue explained. This novel refuses. The last chapter confirms who opened the gate, then leaves the reason in a sentence that can be read two ways. The pleasure is the argument you have on the walk home.",
      prompt: "The author implies that an ambiguous ending can be",
      choices: ["a sign the writer forgot the plot", "part of the enjoyment", "easier to publish", "required in every mystery"],
      answer: 1,
      hint: "The last sentence names what the unclear ending gives the reader.",
      explain: "The author calls the after-argument “the pleasure,” so the ambiguity is presented as enjoyable.",
    },
    {
      passage: "Before the bridge, the trip took forty minutes in clear traffic. After it opened, the same trip often took twenty-five. Shop owners on the old road say lunch receipts dropped. Owners near the bridge say theirs rose. The town council has the counts and has not published them.",
      prompt: "Which conclusion is supported by the passage?",
      choices: ["Every business in town lost money.", "The new bridge shortened the trip for many drivers.", "The council proved the bridge hurt the old road.", "Traffic disappeared after the bridge opened."],
      answer: 1,
      hint: "Separate what is measured (time) from what is only claimed (receipts).",
      explain: "The passage states the trip went from about forty minutes to about twenty-five. It does not prove the business claims or say traffic vanished.",
    },
    {
      passage: "I used to think a quiet student was a distracted one. Then I watched Luis work a problem set without a word, erasing, retrying, and only then raising his hand with a precise question. Silence, in his case, was concentration.",
      prompt: "The author includes Luis in order to",
      choices: ["show a case that changed the author’s assumption", "argue that students should never speak", "compare two math textbooks", "complain about class size"],
      answer: 0,
      hint: "What did the author “used to think,” and what did Luis do to that idea?",
      explain: "Luis is the example that overturns the idea that quiet means distracted. His silence was concentration.",
    },
    {
      passage: "The leaflet says the park is “unspoiled.” Benches are new, the path is paved, and a speaker on the snack shed plays music until dusk. Herons still hunt the far bank. Whether that mix is unspoiled depends on what a visitor came to find.",
      prompt: "The passage suggests that the word “unspoiled” is",
      choices: ["a legal term with one meaning", "open to interpretation here", "a misspelling on the leaflet", "proof that the herons have left"],
      answer: 1,
      hint: "The last sentence says the word depends on the visitor.",
      explain: "The writer stacks paved paths and music against the herons, then says the label depends on what someone wanted. The word is not settled.",
    },
    {
      area: "Main idea",
      passage: "The night class in the welding lab starts with the same ten minutes. Students check the gas, look at the ground cable, and set the shade on their helmets before anyone strikes an arc. The instructor walks the row once and does not talk about technique until those checks are done. Last month a new student skipped the gas check. The cup popped, nobody was hurt, and the class lost twenty minutes resetting the station. Since then the board by the door lists the checks in order, and the instructor initials the board only after the row is quiet. The welds themselves vary. Some beads are straight and some still wander. What does not vary is the opening routine. The lab treats that routine as the real start of the lesson, not as a delay before the lesson.",
      prompt: "The main idea of the passage is that",
      choices: ["most students in the lab already weld straight beads", "the opening safety checks are the essential start of class", "a popped cup ended the night class for the month", "the instructor refuses to teach technique"],
      answer: 1,
      hint: "What does the last sentence say the routine is?",
      explain: "The details about the gas check, the accident, and the board all support one point: the routine is the real start of the lesson, not a delay before it.",
    },
    {
      area: "Supporting details",
      passage: "The campus tool room lends calipers, micrometers, and tap wrenches to students who show a current ID. Loans last until the next school day at 8 a.m. A tool returned after that time is marked late, and a second late return in the same month locks the student’s account for one week. The room does not charge a fee. It does require that measuring tools come back in their cases. Last Tuesday the log showed 42 loans and 3 late returns. Two of those late returns were micrometers left in a lab drawer. The third was a tap wrench brought back at noon.",
      prompt: "According to the passage, a second late return in the same month",
      choices: ["costs the student a fee", "locks the account for one week", "ends all loans for the semester", "is ignored if the tool is in its case"],
      answer: 1,
      hint: "Find the sentence that names the consequence of a second late return.",
      explain: "The passage says a second late return in the same month locks the student’s account for one week. It also says the room does not charge a fee.",
    },
    {
      area: "Inference",
      passage: "Elena kept the rejected transfer form on her bench for three days. She was not saving a souvenir. She copied each comment into a notebook, rewrote the reason she wanted the night section, and asked her advisor to look at the new paragraph before she sent the form again. The advisor changed one sentence. Elena sent the packet that afternoon, before the first office had mailed a formal letter.",
      prompt: "Which inference is best supported?",
      choices: ["Elena planned to ignore the comments", "Elena treated the rejection as a revision, not an ending", "The night section had already accepted her", "The advisor refused to read the form"],
      answer: 1,
      hint: "What does she do with the comments and the paragraph?",
      explain: "Copying the comments, rewriting the reason, and sending the form again show that she used the rejection to revise.",
    },
    {
      area: "Purpose and tone",
      passage: "To the facilities office: The 7:10 shuttle stopped in March, and the evening labs did not. I now walk twenty minutes along an unlit service road or pay for a ride I cannot repeat every week. Please restore the shuttle, or at least run a van from the lab door to the station after 9 p.m. Students should not have to choose between a dark road and a fare.",
      prompt: "The author’s main purpose is to",
      choices: ["describe how shuttles are maintained", "persuade the office to restore late service", "compare walking with driving a personal car", "thank the labs for staying open"],
      answer: 1,
      hint: "The request is in the sentence that begins with Please.",
      explain: "The dark road and the fare are reasons for a direct request: restore the shuttle or add a van.",
    },
    {
      area: "Purpose and tone",
      passage: "The new mural on the trades building is loud in the best way. Oranges argue with blues, and a gear the size of a door seems ready to roll off the brick. It will not please anyone hoping for a quiet beige wall. It will please anyone who walks out of a three-hour lab tired and wants the courtyard to wake them up.",
      prompt: "The tone of the passage is best described as",
      choices: ["bored and dismissive", "enthusiastic and playful", "fearful and warning", "formal and neutral"],
      answer: 1,
      hint: "Phrases such as “loud in the best way” and “wake them up” show the writer’s attitude.",
      explain: "The writer enjoys the bright mural and says so with energy. That tone is enthusiastic and playful.",
    },
    {
      area: "Vocabulary",
      passage: "The crew could not stop the creek from rising, so they worked to mitigate the damage. They stacked sandbags at the lab doors, moved the drawings off the floor, and opened the gym for anyone who needed a dry cot.",
      prompt: "In the passage, “mitigate” most nearly means",
      choices: ["measure exactly", "make less severe", "ignore on purpose", "celebrate in public"],
      answer: 1,
      hint: "Look at the actions that follow the word.",
      explain: "Sandbags, raised drawings, and cots do not stop the flood. They reduce the harm. That is what mitigate means here.",
    },
    {
      area: "Vocabulary",
      passage: "The handbook says cleanup must be prompt. In the lab that means glass goes to the gray bin, wipes go to the red bin, and stools are pushed in before anyone leaves the bench. A sink full of beakers at the bell is not prompt.",
      prompt: "The passage defines “prompt” by",
      choices: ["quoting a dictionary", "giving the actions it requires", "listing fines for lateness", "comparing two handbooks"],
      answer: 1,
      hint: "The second sentence tells what the word means in that lab.",
      explain: "Instead of a dictionary, the passage shows prompt cleanup as specific actions with the bins and the stools.",
    },
    {
      area: "Paired passages",
      passage: "Text 1\nThe apprenticeship office argues that paid hours in a shop teach more than an extra classroom lab. Students who spend two days a week with a mechanic or an electrician see real tickets, real customers, and the cost of a mistake. The office points to last year’s cohort: those students finished the term with fewer failed practicals.\n\nText 2\nA faculty note answers that the same cohort also had smaller classes and more tutoring. The note does not deny that shop time helps. It says the office cannot claim the shop caused the better practicals until the class size and the tutoring are taken into account.",
      prompt: "How does Text 2 respond to Text 1?",
      choices: ["It denies that shop time has any value", "It asks Text 1 to separate the shop from other advantages", "It reports that the cohort failed more practicals", "It proposes ending tutoring"],
      answer: 1,
      hint: "Text 2 accepts that shop time helps, then names what else changed.",
      explain: "Text 2 says the office cannot claim the shop caused the result until class size and tutoring are considered. It wants those other advantages separated from the shop.",
    },
    {
      area: "Paired passages",
      passage: "Text 1\nThe river path behind the technical college was a dumping spot for years. A Saturday crew pulled out bottles, planted a strip of native grass, and posted a sign asking walkers to stay on the gravel. By August, herons were feeding at the bend again.\n\nText 2\nA follow-up in the student paper agrees the bend looks better and adds a caution. The gravel still floods after a hard rain, and the paper found two bags of trash the sign did not prevent. The writer calls the Saturday work a start, not a finished restoration.",
      prompt: "Both texts support which conclusion?",
      choices: ["The cleanup removed every problem at the bend", "The Saturday work changed the bend, and problems remain", "Herons left because of the gravel path", "The student paper opposed the cleanup"],
      answer: 1,
      hint: "Text 1 shows a change. Text 2 says the work is a start.",
      explain: "Text 1 describes bottles removed and herons returning. Text 2 agrees it looks better and still names flooding and trash. Together they say the work changed the bend and did not finish the job.",
    },
    {
      area: "Paired passages",
      passage: "Text 1\nStudents who wrote a question in the margin of each page remembered more of a chapter the next day than students who only highlighted, according to a small study in the learning center. The study guide cites that result and tells readers to write the question before they close the book.\n\nText 2\nA tutor who read the guide likes the habit and narrows it. She says a vague question such as “What?” does not help. She asks students to write a question that could be answered from that page alone, then to answer it from memory the next morning.",
      prompt: "The tutor in Text 2 mainly",
      choices: ["rejects the study the guide cites", "adds a standard for the kind of question students should write", "claims highlighting is faster and just as useful", "reports a larger study with the opposite result"],
      answer: 1,
      hint: "She likes the habit, then says what kind of question works.",
      explain: "Text 2 does not throw out the guide. It says the question should be answerable from that page and checked from memory. That is a standard added to the habit.",
    },
  ];

  [
    { topic: "Ratios", prompt: "A shop drawing uses the scale 2 cm : 5 m. How many meters do 8 cm stand for?", choices: ["10", "16", "20", "40"], answer: 2, hint: "8 cm is 4 times 2 cm, so scale the meters the same way.", explain: "2/5 = 8/x, so x = 8 × 5 / 2 = 20 meters." },
    { topic: "Ratios", prompt: "The ratio of apprentices to mentors is 5 : 2. If there are 15 apprentices, how many mentors are there?", choices: ["6", "8", "10", "12"], answer: 0, hint: "15 is 5 × 3.", explain: "5/2 = 15/x, so x = 15 × 2 / 5 = 6." },
    { topic: "Ratios", prompt: "Paint is mixed 3 parts blue to 1 part white. How much white is needed with 12 cups of blue?", choices: ["3 cups", "4 cups", "9 cups", "36 cups"], answer: 1, hint: "White is one third of the blue.", explain: "3/1 = 12/x, so x = 4 cups." },
    { topic: "Ratios", prompt: "A machine makes 8 parts in 20 minutes. At that rate, how many parts does it make in 60 minutes?", choices: ["16", "24", "32", "48"], answer: 1, hint: "60 minutes is 3 times 20 minutes.", explain: "8 × 3 = 24 parts." },
    { topic: "Measurement", prompt: "A board is 9 feet 6 inches long. How many inches is that?", choices: ["96", "106", "114", "126"], answer: 2, hint: "Each foot is 12 inches.", explain: "9 × 12 = 108, and 108 + 6 = 114 inches." },
    { topic: "Measurement", prompt: "A job starts at 7:40 a.m. and ends at 11:10 a.m. How long is the job?", choices: ["3 hours 20 minutes", "3 hours 30 minutes", "4 hours 30 minutes", "3 hours 70 minutes"], answer: 1, hint: "Count from 7:40 to 11:40, then subtract 30 minutes.", explain: "From 7:40 to 11:40 is 4 hours. Ending at 11:10 is 30 minutes less, so 3 hours 30 minutes." },
    { topic: "Measurement", prompt: "A tank holds 12.5 liters. It is filled with 7.75 liters. How much space is left?", choices: ["4.25 L", "4.75 L", "5.25 L", "5.75 L"], answer: 1, hint: "Subtract the filled amount from the capacity.", explain: "12.50 − 7.75 = 4.75 liters." },
    { topic: "Measurement", prompt: "Wire is sold in a 50-meter spool. A student uses 6.4 m, then 8.8 m. How much wire is left?", choices: ["15.2 m", "34.8 m", "35.2 m", "44.8 m"], answer: 1, hint: "Add the two cuts, then subtract from 50.", explain: "6.4 + 8.8 = 15.2, and 50 − 15.2 = 34.8 meters." },
    { topic: "Big Multiply", prompt: "What is 48 × 36?", choices: ["1,628", "1,728", "1,828", "1,932"], answer: 1, hint: "48 × 30 = 1,440 and 48 × 6 = 288.", explain: "1,440 + 288 = 1,728." },
    { topic: "Big Division", prompt: "What is 1,035 ÷ 15?", choices: ["67", "69", "79", "83"], answer: 1, hint: "15 × 70 = 1,050, which is a little high.", explain: "15 × 69 = 1,035, so the quotient is 69." },
    { topic: "Big Division", prompt: "A stack of 864 washers is packed into boxes of 24. How many boxes are filled?", choices: ["32", "36", "38", "42"], answer: 1, hint: "Divide 864 by 24.", explain: "864 ÷ 24 = 36 boxes." },
    { topic: "Big Multiply", prompt: "What is 125 × 16?", choices: ["1,750", "1,875", "2,000", "2,125"], answer: 2, hint: "125 × 8 = 1,000, and 16 is twice 8.", explain: "125 × 16 = 2,000." },
    { topic: "Arithmetic", prompt: "A class needs 3 notebooks for each of 18 students, plus 6 extras. How many notebooks is that?", choices: ["48", "54", "60", "72"], answer: 2, hint: "Multiply first, then add the extras.", explain: "3 × 18 = 54, and 54 + 6 = 60." },
    { topic: "Arithmetic", prompt: "What is 8 + 6 × 5 − 4?", choices: ["66", "34", "70", "50"], answer: 1, hint: "Multiply before you add or subtract.", explain: "6 × 5 = 30, then 8 + 30 − 4 = 34." },
    { topic: "Number Sense", prompt: "Round 4,650 to the nearest hundred.", choices: ["4,600", "4,700", "4,000", "5,000"], answer: 1, hint: "Look at the tens digit.", explain: "The tens digit is 5, so 4,650 rounds up to 4,700." },
    { topic: "Number Sense", prompt: "Which value is greatest?", choices: ["0.6", "5/8", "62%", "2/3"], answer: 3, hint: "Write each as a decimal or a percent.", explain: "0.6 = 60%, 5/8 = 62.5%, 62% = 62%, and 2/3 ≈ 66.7%. So 2/3 is greatest." },
    { topic: "Number Sense", prompt: "Which list is in order from least to greatest?", choices: ["0.4, 3/10, 45%", "3/10, 0.4, 45%", "45%, 0.4, 3/10", "0.4, 45%, 3/10"], answer: 1, hint: "3/10 is 0.3 and 45% is 0.45.", explain: "3/10 = 0.30, 0.4 = 0.40, and 45% = 0.45. That order is least to greatest." },
    { topic: "Number Sense", prompt: "Which number is equivalent to 3/4?", choices: ["0.34", "0.75", "0.43", "7.5"], answer: 1, hint: "Divide 3 by 4.", explain: "3 ÷ 4 = 0.75." },
    { topic: "Number Sense", prompt: "Estimate 49 × 21 by rounding each factor to the nearest ten.", choices: ["800", "1,000", "1,200", "1,500"], answer: 1, hint: "49 is near 50 and 21 is near 20.", explain: "50 × 20 = 1,000." },
    { topic: "Number Sense", prompt: "Which statement is true?", choices: ["7/10 < 0.68", "0.9 = 9/100", "4/5 > 0.75", "0.25 > 2/5"], answer: 2, hint: "4/5 is 0.8.", explain: "4/5 = 0.80, which is greater than 0.75. The others are false: 7/10 = 0.70, 0.9 = 90/100, and 0.25 is less than 2/5." }
  ].forEach(function (q) { arithmetic.push(q); });

  function topicOf(q, subject) {
    if (q.topic) return q.topic;
    if (subject === "reading") return "Reading";
    if (q.area === "Fractions") return "Fractions";
    if (q.area === "Percent") return "Percents";
    if (q.area === "Decimals") return "Decimals";
    if (q.area === "Comparisons") return "Number Sense";
    if (q.area === "Whole numbers") {
      const p = q.prompt || "";
      if (/÷|remainder|divided/i.test(p)) return "Big Division";
      if (/×/.test(p) && /\d{2,}\s*×\s*\d{2,}/.test(p)) return "Big Multiply";
      return "Arithmetic";
    }
    const text = (q.prompt || "") + " " + (q.explain || "");
    if (/\d+\/\d+/.test(q.prompt || "")) return "Fractions";
    if (/%|percent/i.test(q.prompt || "")) return "Percents";
    if (/\d+\.\d+/.test(q.prompt || "")) return "Decimals";
    if (/ratio|scale|parts/i.test(text)) return "Ratios";
    if (/meter|feet|inch|hour|tank|wire|spool/i.test(text)) return "Measurement";
    if (/round|estimate|equivalent|least|greatest/i.test(text)) return "Number Sense";
    return "Arithmetic";
  }

  const TOPIC_TIP = {
    Fractions: "No calculator needed: give both fractions the same denominator, or turn mixed numbers into improper fractions, before you add, subtract, or compare.",
    Decimals: "No calculator needed: line up the decimal points and pad the shorter number with zeros so every place lines up before you compute.",
    Percents: "No calculator needed: percent means out of 100. Move the decimal two places, or find 10% and build from there.",
    Ratios: "No calculator needed: keep the two parts in the same order, then scale both by the same factor.",
    Arithmetic: "No calculator needed: parentheses first, then multiplication and division, then addition and subtraction.",
    "Big Multiply": "No calculator needed: split one factor into tens and ones, multiply each piece, then add the partial products.",
    "Big Division": "No calculator needed: estimate how many times the divisor fits, multiply, subtract, and bring down the next digit.",
    Measurement: "No calculator needed: convert to one unit first — 12 inches in a foot, 60 minutes in an hour — then add or subtract.",
    "Number Sense": "No calculator needed: rewrite every value as a decimal or a percent so you compare the same kind of number.",
    Reading: "No calculator needed: a main idea covers the whole passage, a detail is stated, and an inference is supported but not printed outright."
  };
  const TOPIC_STEP = {
    Fractions: "Set up a common denominator and rewrite each fraction. Pause there, before you combine them or look at the choices.",
    Decimals: "Stack the numbers on the decimal point and fill empty places with zeros. Then do the operation one column at a time.",
    Percents: "Write the percent as a decimal or as a fraction of the whole. Find that part, and only then add or subtract if the question asks for a new total.",
    Ratios: "Write the known pair as a fraction equal to the unknown pair. Scale the known part until it matches the number in the question.",
    Arithmetic: "Mark the operation that happens first. Compute that piece, then finish the remaining addition or subtraction.",
    "Big Multiply": "Break the larger factor into tens and ones. Multiply the other factor by each piece and line the products up to add.",
    "Big Division": "Ask how many times the divisor fits into the first digits. Multiply, subtract, and carry the remainder to the next digit.",
    Measurement: "Turn every part into the smaller unit named in the choices, then combine. Convert back only if the question asks for mixed units.",
    "Number Sense": "Turn each choice into a decimal to the hundredths. Then order or match them. Do not pick until every value is in the same form.",
    Reading: "Underline the sentence that does the job the question names. Check each choice against that sentence before you commit."
  };

  function leaksAnswer(text, q) {
    const ans = String(q.choices[q.answer] || "");
    if (ans.length < 2) return false;
    return String(text || "").indexOf(ans) >= 0;
  }

  function asNumber(text) {
    const cleaned = String(text).replace(/,/g, "").replace(/\$/g, "");
    const match = cleaned.match(/-?\d+(?:\.\d+)?/);
    if (!match) return null;
    const value = Number(match[0]);
    return Number.isFinite(value) ? value : null;
  }

  function whyWrong(q, index) {
    const correct = asNumber(q.choices[q.answer]);
    const wrong = asNumber(q.choices[index]);
    if (correct != null && wrong != null && correct !== wrong) {
      if (wrong > correct) return "It lands higher than the result of the steps above. That usually means an extra piece was kept, or the operation ran the wrong direction.";
      return "It lands lower than the result of the steps above. That usually means a place was dropped, or the work stopped one step early.";
    }
    if (q.subject === "reading") return "The passage does not support this reading. Match the choice to the sentence the question is actually asking about.";
    return "It does not survive the method above. Compare the choice with the worked result, not with a nearby look-alike.";
  }

  function helpFor(q) {
    const tip = TOPIC_TIP[q.topic] || TOPIC_TIP.Arithmetic;
    const written = q.hint && !leaksAnswer(q.hint, q) ? q.hint : "";
    const step = written || TOPIC_STEP[q.topic] || TOPIC_STEP.Arithmetic;
    const bits = [];
    bits.push("Let's slow this " + q.topic + " question down. I'll show a way through it, then why each other choice misses.");
    bits.push(tip);
    if (q.passage) bits.push("Here is the passage to lean on:\n" + q.passage);
    bits.push("The question asks: " + q.prompt);
    bits.push("Next move, without jumping to a choice: " + step);
    bits.push("Worked out: " + q.explain);
    q.choices.forEach(function (choice, i) {
      if (i === q.answer) return;
      bits.push("“" + choice + "” is not it. " + whyWrong(q, i));
    });
    bits.push("That leaves " + q.choices[q.answer] + ". Same method next time: " + tip);
    return { tip: tip, step: step, walk: bits.join("\n\n") };
  }

  function pack(list, subject) {
    return list.map(function (q, i) {
      const packed = {
        id: subject[0] + (i + 1),
        subject: subject,
        topic: topicOf(q, subject),
        area: q.area || "",
        passage: q.passage || "",
        prompt: q.prompt,
        choices: q.choices,
        answer: q.answer,
        hint: q.hint,
        explain: q.explain,
      };
      const help = helpFor(packed);
      packed.hint1 = help.tip;
      packed.hint2 = help.step;
      packed.walk = help.walk;
      return packed;
    });
  }

  SA.QUESTIONS = {
    arithmetic: pack(arithmetic, "arithmetic"),
    reading: pack(reading, "reading"),
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
