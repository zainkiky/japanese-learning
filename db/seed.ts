import { db } from './index';
import readline from "readline";
import { 
  vocabulary, 
  kanji, 
  vocabularyProgress, 
  kanjiProgress,
  studySessions,
  user
} from './schema';
import { eq } from 'drizzle-orm';

async function seed(demoUserId: string) {
  console.log('🌱 Starting database seed for user:', demoUserId);

  try {
    // Validate that the user exists in the database
    const userExists = await db.select().from(user).where(eq(user.id, demoUserId)).limit(1);
    if (userExists.length === 0) {
      throw new Error(`User with ID ${demoUserId} does not exist in the database.`);
    }

    // 3. Seed vocabulary data (kotoba)
    console.log('📚 Seeding vocabulary data...');
    const vocabularyData = [
      // Transportation & Places
      { kanji: '駐車', hiragana: 'ちゅうしゃ', meaning: 'parkir' },
      { kanji: '駐車場', hiragana: 'ちゅうしゃじょう', meaning: 'tempat parkir' },
      { kanji: '電車', hiragana: 'でんしゃ', meaning: 'kereta listrik' },
      { kanji: '地下鉄', hiragana: 'ちかてつ', meaning: 'kereta bawah tanah' },
      { kanji: '空港', hiragana: 'くうこう', meaning: 'bandara' },
      { kanji: '駅', hiragana: 'えき', meaning: 'stasiun' },
      { kanji: '病院', hiragana: 'びょういん', meaning: 'rumah sakit' },
      { kanji: '学校', hiragana: 'がっこう', meaning: 'sekolah' },
      { kanji: '図書館', hiragana: 'としょかん', meaning: 'perpustakaan' },
      { kanji: '銀行', hiragana: 'ぎんこう', meaning: 'bank' },

      // Daily Activities
      { kanji: '勉強', hiragana: 'べんきょう', meaning: 'belajar' },
      { kanji: '仕事', hiragana: 'しごと', meaning: 'pekerjaan' },
      { kanji: '買い物', hiragana: 'かいもの', meaning: 'berbelanja' },
      { kanji: '料理', hiragana: 'りょうり', meaning: 'memasak' },
      { kanji: '掃除', hiragana: 'そうじ', meaning: 'membersihkan' },
      { kanji: '洗濯', hiragana: 'せんたく', meaning: 'mencuci (baju)' },
      { kanji: '散歩', hiragana: 'さんぽ', meaning: 'jalan-jalan' },
      { kanji: '運動', hiragana: 'うんどう', meaning: 'olahraga' },

      // Food & Drink
      { kanji: '朝食', hiragana: 'ちょうしょく', meaning: 'sarapan' },
      { kanji: '昼食', hiragana: 'ちゅうしょく', meaning: 'makan siang' },
      { kanji: '夕食', hiragana: 'ゆうしょく', meaning: 'makan malam' },
      { kanji: '飲み物', hiragana: 'のみもの', meaning: 'minuman' },
      { kanji: '野菜', hiragana: 'やさい', meaning: 'sayuran' },
      { kanji: '果物', hiragana: 'くだもの', meaning: 'buah-buahan' },
      { kanji: '魚', hiragana: 'さかな', meaning: 'ikan' },
      { kanji: '肉', hiragana: 'にく', meaning: 'daging' },

      // Time & Weather
      { kanji: '今日', hiragana: 'きょう', meaning: 'hari ini' },
      { kanji: '明日', hiragana: 'あした', meaning: 'besok' },
      { kanji: '昨日', hiragana: 'きのう', meaning: 'kemarin' },
      { kanji: '天気', hiragana: 'てんき', meaning: 'cuaca' },
      { kanji: '晴れ', hiragana: 'はれ', meaning: 'cerah' },
      { kanji: '雨', hiragana: 'あめ', meaning: 'hujan' },
      { kanji: '雪', hiragana: 'ゆき', meaning: 'salju' },
      { kanji: '風', hiragana: 'かぜ', meaning: 'angin' },

      // Colors
      { kanji: '赤', hiragana: 'あか', meaning: 'merah' },
      { kanji: '青', hiragana: 'あお', meaning: 'biru' },
      { kanji: '黄色', hiragana: 'きいろ', meaning: 'kuning' },
      { kanji: '緑', hiragana: 'みどり', meaning: 'hijau' },
      { kanji: '黒', hiragana: 'くろ', meaning: 'hitam' },
      { kanji: '白', hiragana: 'しろ', meaning: 'putih' },
    ];

    const insertedVocabulary = await db.insert(vocabulary).values(
      vocabularyData.map(item => ({
        ...item,
        userId: demoUserId,
        createdAt: new Date(),
        updatedAt: new Date(),
      }))
    ).returning();

    // 3. Seed kanji data (individual characters)
    console.log('🈚 Seeding kanji data...');
    const kanjiData = [
      // Basic kanji from N5 level
      { character: '人', reading: 'ひと、じん', meaning: 'orang, manusia' },
      { character: '日', reading: 'ひ、にち', meaning: 'hari, matahari' },
      { character: '本', reading: 'ほん、もと', meaning: 'buku, asal' },
      { character: '大', reading: 'だい、おお', meaning: 'besar' },
      { character: '小', reading: 'しょう、ちい', meaning: 'kecil' },
      { character: '中', reading: 'なか、ちゅう', meaning: 'dalam, tengah' },
      { character: '上', reading: 'うえ、じょう', meaning: 'atas' },
      { character: '下', reading: 'した、か', meaning: 'bawah' },
      { character: '左', reading: 'ひだり、さ', meaning: 'kiri' },
      { character: '右', reading: 'みぎ、ゆう', meaning: 'kanan' },
      { character: '前', reading: 'まえ、ぜん', meaning: 'depan, sebelum' },
      { character: '後', reading: 'うしろ、ご', meaning: 'belakang, setelah' },
      { character: '山', reading: 'やま、さん', meaning: 'gunung' },
      { character: '川', reading: 'かわ、せん', meaning: 'sungai' },
      { character: '田', reading: 'た、でん', meaning: 'sawah' },
      { character: '火', reading: 'ひ、か', meaning: 'api' },
      { character: '水', reading: 'みず、すい', meaning: 'air' },
      { character: '木', reading: 'き、もく', meaning: 'pohon, kayu' },
      { character: '金', reading: 'かね、きん', meaning: 'uang, emas' },
      { character: '土', reading: 'つち、ど', meaning: 'tanah' },
      { character: '車', reading: 'くるま、しゃ', meaning: 'mobil, kendaraan' },
      { character: '駅', reading: 'えき', meaning: 'stasiun' },
      { character: '学', reading: 'がく、まな', meaning: 'belajar' },
      { character: '校', reading: 'こう', meaning: 'sekolah' },
      { character: '食', reading: 'た、しょく', meaning: 'makan' },
      { character: '飲', reading: 'の、いん', meaning: 'minum' },
    ];

    const insertedKanji = await db.insert(kanji).values(
      kanjiData.map(item => ({
        ...item,
        userId: demoUserId,
        createdAt: new Date(),
        updatedAt: new Date(),
      }))
    ).returning();

    // 5. Seed some progress data (simulate some learning history)
    console.log('📊 Creating sample progress data...');
    
    // Create vocabulary progress for first 10 vocabulary items
    const vocabProgressData = insertedVocabulary.slice(0, 10).map((vocab: { id: number }) => {
      const now = new Date();
      const daysAgo = Math.floor(Math.random() * 7) + 1; // 1-7 days ago
      const lastReviewed = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
      const correctCount = Math.floor(Math.random() * 5) + 1; // 1-5 correct
      const incorrectCount = Math.floor(Math.random() * 3); // 0-2 incorrect
      
      return {
        userId: demoUserId,
        vocabularyId: vocab.id,
        correctCount,
        incorrectCount,
        lastReviewed,
        easeFactor: 250 + (correctCount - incorrectCount) * 10, // adjust based on performance
        interval: Math.max(1, correctCount - incorrectCount), // simple interval calculation
        nextReview: new Date(now.getTime() + (correctCount - incorrectCount + 1) * 24 * 60 * 60 * 1000),
        isLearned: correctCount >= 3 && incorrectCount <= 1,
        createdAt: lastReviewed,
        updatedAt: new Date(),
      };
    });

    await db.insert(vocabularyProgress).values(vocabProgressData);

    // Create kanji progress for first 8 kanji items
    const kanjiProgressData = insertedKanji.slice(0, 8).map((kanjiItem: { id: number }) => {
      const now = new Date();
      const daysAgo = Math.floor(Math.random() * 5) + 1; // 1-5 days ago
      const lastReviewed = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
      const correctCount = Math.floor(Math.random() * 4) + 1; // 1-4 correct
      const incorrectCount = Math.floor(Math.random() * 2); // 0-1 incorrect
      
      return {
        userId: demoUserId,
        kanjiId: kanjiItem.id,
        correctCount,
        incorrectCount,
        lastReviewed,
        easeFactor: 250 + (correctCount - incorrectCount) * 15,
        interval: Math.max(1, correctCount - incorrectCount),
        nextReview: new Date(now.getTime() + (correctCount - incorrectCount + 1) * 24 * 60 * 60 * 1000),
        isLearned: correctCount >= 3 && incorrectCount === 0,
        createdAt: lastReviewed,
        updatedAt: new Date(),
      };
    });

    await db.insert(kanjiProgress).values(kanjiProgressData);

    // 5. Seed study sessions (simulate past learning sessions)
    console.log('📖 Creating sample study sessions...');
    const studySessionsData = [
      {
        userId: demoUserId,
        sessionType: 'vocabulary',
        totalCards: 15,
        correctAnswers: 12,
        incorrectAnswers: 3,
        duration: 480, // 8 minutes
        startedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
        completedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000 + 480 * 1000),
      },
      {
        userId: demoUserId,
        sessionType: 'kanji',
        totalCards: 10,
        correctAnswers: 7,
        incorrectAnswers: 3,
        duration: 360, // 6 minutes
        startedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
        completedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000 + 360 * 1000),
      },
      {
        userId: demoUserId,
        sessionType: 'vocabulary',
        totalCards: 20,
        correctAnswers: 16,
        incorrectAnswers: 4,
        duration: 600, // 10 minutes
        startedAt: new Date(Date.now() - 12 * 60 * 60 * 1000), // 12 hours ago
        completedAt: new Date(Date.now() - 12 * 60 * 60 * 1000 + 600 * 1000),
      },
      {
        userId: demoUserId,
        sessionType: 'kanji',
        totalCards: 8,
        correctAnswers: 6,
        incorrectAnswers: 2,
        duration: 300, // 5 minutes
        startedAt: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
        completedAt: new Date(Date.now() - 6 * 60 * 60 * 1000 + 300 * 1000),
      },
      {
        userId: demoUserId,
        sessionType: 'vocabulary',
        totalCards: 12,
        correctAnswers: 10,
        incorrectAnswers: 2,
        duration: 420, // 7 minutes
        startedAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
        completedAt: new Date(Date.now() - 2 * 60 * 60 * 1000 + 420 * 1000),
      }
    ];

    await db.insert(studySessions).values(studySessionsData);

    console.log('✅ Seed completed successfully!');
    console.log(`📊 Summary:
- 📚 Vocabulary entries: ${insertedVocabulary.length}
- 🈚 Kanji entries: ${insertedKanji.length}
- 📈 Vocabulary progress records: ${vocabProgressData.length}
- 📈 Kanji progress records: ${kanjiProgressData.length}
- 📖 Study sessions: ${studySessionsData.length}

🚀 Seeded data for user ID: ${demoUserId}
    `);

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  }
}

// Run seed if this file is executed directly
if (require.main === module) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  rl.question("👉 Please input userId: ", (userId) => {
    rl.close();
    if (!userId) {
    console.error('❌ Error: Please provide a user ID as a command line argument');
    console.log('Usage: npm run db:seed <user-id>');
    process.exit(1);
  }

  seed(userId)
    .then(() => {
      console.log('🎉 Database seeded successfully!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Failed to seed database:', error);
      process.exit(1);
    });
  });
}

export { seed };